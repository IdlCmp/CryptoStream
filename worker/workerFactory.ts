// This factory creates a Module Worker Blob that imports high-performance crypto libraries.

export const createWorker = () => {
  const workerCode = `
    // --- Dynamic Module Loader ---
    // We load libraries on demand to prevent the entire worker from crashing on startup 
    // if one CDN link is slow or fails.

    const IMPORTS = {
        nobleAes: 'https://esm.sh/@noble/ciphers@0.5.3/aes',
        nobleChacha: 'https://esm.sh/@noble/ciphers@0.5.3/chacha',
        nobleMd5: 'https://esm.sh/@noble/hashes@1.4.0/md5',
        nobleSha512: 'https://esm.sh/@noble/hashes@1.4.0/sha512',
        nobleSha3: 'https://esm.sh/@noble/hashes@1.4.0/sha3',
        nobleHmac: 'https://esm.sh/@noble/hashes@1.4.0/hmac',
        nobleSha256: 'https://esm.sh/@noble/hashes@1.4.0/sha256',
        nobleRipemd160: 'https://esm.sh/@noble/hashes@1.4.0/ripemd160',
        cryptoJs: 'https://esm.sh/crypto-js@4.2.0',
        smCrypto: 'https://esm.sh/sm-crypto@0.3.13',
        bcryptjs: 'https://esm.sh/bcryptjs@2.4.3',
        pako: 'https://esm.sh/pako@2.1.0'
    };

    const LIBS = {};

    const loadLib = async (key) => {
        if (LIBS[key]) return LIBS[key];
        try {
            const mod = await import(IMPORTS[key]);
            LIBS[key] = mod;
            return mod;
        } catch (e) {
            throw new Error(\`Failed to load \${key}: \${e.message}. Check network connection.\`);
        }
    };

    // --- Local Utilities ---
    const textToBytes = (text) => new TextEncoder().encode(text);
    const bytesToText = (bytes) => new TextDecoder().decode(bytes);
    
    // Robust Hex Parser (ignores whitespace)
    const hexToBytes = (hex) => {
        const cleanHex = hex.replace(/\\s/g, '').replace(/[^0-9A-Fa-f]/g, '');
        if (cleanHex.length % 2 !== 0) throw new Error('Invalid Hex String (Odd length)');
        const bytes = new Uint8Array(cleanHex.length / 2);
        for (let i = 0; i < cleanHex.length; i += 2) {
            bytes[i / 2] = parseInt(cleanHex.substr(i, 2), 16);
        }
        return bytes;
    };

    const bytesToHex = (bytes) => {
        return Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join('');
    };

    const b64ToBytes = (b64) => {
        try {
            const bin = atob(b64);
            const bytes = new Uint8Array(bin.length);
            for (let i=0; i<bin.length; i++) bytes[i] = bin.charCodeAt(i);
            return bytes;
        } catch (e) {
            throw new Error('Invalid Base64 string');
        }
    };

    const bytesToB64 = (bytes) => {
        let bin = '';
        for (let i=0; i<bytes.length; i++) bin += String.fromCharCode(bytes[i]);
        return btoa(bin);
    };

    const parseParamBytes = (val) => {
        if (!val) return new Uint8Array(0);
        if (typeof val !== 'string') return new Uint8Array(0);
        const isHex = /^[0-9a-fA-F]+$/.test(val) && (val.length % 2 === 0);
        if (isHex) {
            return hexToBytes(val);
        }
        return textToBytes(val);
    };

    // CryptoJS Helper: Uint8Array <-> WordArray
    // We need to load CryptoJS dynamically first, so this helper will be used inside run functions
    const createCryptoJSHelpers = (CJS) => {
        return {
            uint8ToWord: (u8) => {
                const words = [];
                for (let i = 0; i < u8.length; i++) {
                    words[i >>> 2] |= (u8[i] & 0xff) << (24 - (i % 4) * 8);
                }
                return CJS.lib.WordArray.create(words, u8.length);
            },
            wordToUint8: (wordArray) => {
                const hex = CJS.enc.Hex.stringify(wordArray);
                return hexToBytes(hex);
            }
        };
    };

    // --- Padding Engine ---
    const Padding = {
        pkcs7: {
            pad: (data, blockSize) => {
                const padding = blockSize - (data.length % blockSize);
                const result = new Uint8Array(data.length + padding);
                result.set(data);
                result.fill(padding, data.length);
                return result;
            },
            unpad: (data) => {
                if (data.length === 0) return data;
                const padding = data[data.length - 1];
                if (padding === 0 || padding > data.length) throw new Error('Invalid PKCS#7 padding');
                return data.slice(0, data.length - padding);
            }
        },
        zero: {
            pad: (data, blockSize) => {
                const padding = blockSize - (data.length % blockSize);
                if (padding === blockSize) return data; 
                const result = new Uint8Array(data.length + padding);
                result.set(data);
                return result;
            },
            unpad: (data) => {
                let i = data.length - 1;
                while (i >= 0 && data[i] === 0) {
                    i--;
                }
                return data.slice(0, i + 1);
            }
        },
        iso10126: {
             pad: (data, blockSize) => {
                const padding = blockSize - (data.length % blockSize);
                const result = new Uint8Array(data.length + padding);
                result.set(data);
                for (let i = data.length; i < result.length - 1; i++) {
                    result[i] = Math.floor(Math.random() * 256);
                }
                result[result.length - 1] = padding;
                return result;
            },
            unpad: (data) => {
                 if (data.length === 0) return data;
                 const padding = data[data.length - 1];
                 if (padding > data.length) throw new Error('Invalid ISO10126 padding');
                 return data.slice(0, data.length - padding);
            }
        },
        none: {
            pad: (data, blockSize) => {
                if (data.length % blockSize !== 0) throw new Error(\`Input length (\${data.length}) is not a multiple of block size (\${blockSize}). Select a padding mode.\`);
                return data;
            },
            unpad: (data) => data
        }
    };

    // --- Operations Registry ---
    const OPERATIONS = {};
    const register = (op) => { OPERATIONS[op.id] = op; };

    // 1. Encoding (Sync, no deps)
    register({ id: 'to_base64', run: async (input) => textToBytes(bytesToB64(input)) });
    register({ id: 'from_base64', run: async (input) => b64ToBytes(bytesToText(input)) });
    register({
        id: 'to_hex',
        run: async (input, params) => {
            const hex = bytesToHex(input);
            let output = hex;
            if (params.delimiter === 'Space') output = hex.match(/.{1,2}/g)?.join(' ') || '';
            else if (params.delimiter === 'Colon') output = hex.match(/.{1,2}/g)?.join(':') || '';
            return textToBytes(output);
        }
    });
    register({ id: 'from_hex', run: async (input) => hexToBytes(bytesToText(input)) });
    register({ id: 'url_encode', run: async (input) => textToBytes(encodeURIComponent(bytesToText(input))) });
    register({ id: 'url_decode', run: async (input) => textToBytes(decodeURIComponent(bytesToText(input))) });

    // JWT Decode
    register({
        id: 'jwt_decode',
        run: async (input) => {
            const token = bytesToText(input).trim();
            const parts = token.split('.');
            if (parts.length !== 3) throw new Error("Invalid JWT: Expected 3 parts (Header.Payload.Signature)");
            
            let payload = parts[1];
            // Base64Url to Base64
            payload = payload.replace(/-/g, '+').replace(/_/g, '/');
            while (payload.length % 4) {
                payload += '=';
            }
            
            // Use existing b64ToBytes
            return b64ToBytes(payload);
        }
    });

    // 2. Hashing (Noble & Others)
    register({ id: 'md5', run: async (input) => (await loadLib('nobleMd5')).md5(input) });
    register({ id: 'sha256', run: async (input) => (await loadLib('nobleSha256')).sha256(input) });
    register({ id: 'sha512', run: async (input) => (await loadLib('nobleSha512')).sha512(input) });
    register({ id: 'sha3_256', run: async (input) => (await loadLib('nobleSha3')).sha3_256(input) });
    register({ id: 'sha3_512', run: async (input) => (await loadLib('nobleSha3')).sha3_512(input) });
    register({ id: 'keccak_256', run: async (input) => (await loadLib('nobleSha3')).keccak_256(input) });
    register({ id: 'ripemd160', run: async (input) => (await loadLib('nobleRipemd160')).ripemd160(input) });
    
    // Bcrypt
    register({ 
        id: 'bcrypt_hash', 
        run: async (input, params) => {
            const mod = await loadLib('bcryptjs');
            const bcrypt = mod.default || mod;
            // Ensure rounds is an integer. Input from UI might be string.
            const rounds = params.rounds ? parseInt(params.rounds) : 10;
            const text = bytesToText(input); // Bcrypt works on text
            const hash = await bcrypt.hash(text, rounds);
            return textToBytes(hash);
        } 
    });
    
    register({ 
        id: 'bcrypt_verify', 
        run: async (input, params) => {
            const mod = await loadLib('bcryptjs');
            const bcrypt = mod.default || mod;
            const text = bytesToText(input);
            const targetHash = params.hash;
            if (!targetHash) throw new Error("Target hash required for verification");
            const match = await bcrypt.compare(text, targetHash);
            return textToBytes(match ? "Match" : "No Match");
        } 
    });

    // SM3 (SM-Crypto)
    register({ id: 'sm3', run: async (input) => {
        const mod = await loadLib('smCrypto');
        const sm3 = mod.sm3 || mod.default?.sm3; // Handle various ESM/CJS export shapes
        if (!sm3) throw new Error("SM3 not found in library");
        return hexToBytes(sm3(bytesToHex(input)));
    }});
    
    // HMAC
    register({
        id: 'hmac_sha256',
        run: async (input, params) => {
            const { hmac } = await loadLib('nobleHmac');
            const { sha256 } = await loadLib('nobleSha256');
            const key = parseParamBytes(params.key);
            return hmac(sha256, key, input);
        }
    });
    register({
        id: 'hmac_sha512',
        run: async (input, params) => {
            const { hmac } = await loadLib('nobleHmac');
            const { sha512 } = await loadLib('nobleSha512');
            const key = parseParamBytes(params.key);
            return hmac(sha512, key, input);
        }
    });


    // 3. Symmetric Encryption (AES)
    const runAes = async (isEncrypt, input, params) => {
        const mode = params.mode || 'GCM';
        const keyBytes = parseParamBytes(params.key);
        const ivBytes = parseParamBytes(params.iv);
        
        // --- Web Crypto API for GCM ---
        if (mode === 'GCM') {
            if (!crypto || !crypto.subtle) throw new Error("Web Crypto API not supported in this environment");
            
            // Web Crypto is strict about key lengths (128, 192, 256 bits)
            if (![16, 24, 32].includes(keyBytes.length)) {
                throw new Error(\`Invalid AES Key Length: \${keyBytes.length} bytes. Expected 16, 24, or 32.\`);
            }

            // Prepare Algorithm Params
            const algo = {
                name: 'AES-GCM',
                iv: ivBytes
            };
            
            // Handle AAD (Additional Authenticated Data)
            const aadBytes = parseParamBytes(params.aad);
            if (aadBytes.length > 0) {
                algo.additionalData = aadBytes;
            }

            // Import Key
            const keyOp = isEncrypt ? ['encrypt'] : ['decrypt'];
            const key = await crypto.subtle.importKey(
                'raw', 
                keyBytes, 
                'AES-GCM', 
                false, 
                keyOp
            );

            try {
                if (isEncrypt) {
                    // Encrypt returns ciphertext with auth tag appended
                    const result = await crypto.subtle.encrypt(algo, key, input);
                    return new Uint8Array(result);
                } else {
                    // Decrypt expects ciphertext with auth tag appended
                    const result = await crypto.subtle.decrypt(algo, key, input);
                    return new Uint8Array(result);
                }
            } catch (e) {
                if (!isEncrypt) throw new Error('Decryption Failed: Auth Tag Mismatch or Wrong Key/IV/AAD');
                throw new Error(\`AES-GCM \${isEncrypt ? 'Encryption' : 'Decryption'} failed: \${e.message}\`);
            }
        }
        
        // --- Fallback to Noble/JS for other modes (CBC, ECB, CTR) ---
        const { gcm, cbc, ecb, ctr } = await loadLib('nobleAes');
        const paddingName = (params.padding || 'PKCS7').toLowerCase();
        
        let cipher;
        let requiresPadding = false;

        if (mode === 'CTR') {
            cipher = ctr(keyBytes, ivBytes);
        } else if (mode === 'CBC') {
            cipher = cbc(keyBytes, ivBytes);
            requiresPadding = true;
        } else if (mode === 'ECB') {
            cipher = ecb(keyBytes);
            requiresPadding = true;
        } else {
            throw new Error('Unsupported AES Mode');
        }

        const padder = Padding[paddingName] || Padding.pkcs7;

        if (isEncrypt) {
            let dataToProcess = input;
            if (requiresPadding) {
                dataToProcess = padder.pad(input, 16);
            }
            return cipher.encrypt(dataToProcess);
        } else {
            let decrypted = cipher.decrypt(input);
            if (requiresPadding) {
                try {
                    decrypted = padder.unpad(decrypted);
                } catch (e) {
                    throw new Error('Padding Error: ' + e.message);
                }
            }
            return decrypted;
        }
    };

    register({ id: 'aes_encrypt', run: async (input, params) => runAes(true, input, params) });
    register({ id: 'aes_decrypt', run: async (input, params) => runAes(false, input, params) });

    // 4. ChaCha20 (Noble)
    register({ id: 'chacha20_encrypt', run: async (input, params) => {
        const { chacha20poly1305 } = await loadLib('nobleChacha');
        return chacha20poly1305(parseParamBytes(params.key), parseParamBytes(params.nonce)).encrypt(input);
    }});
    register({ id: 'chacha20_decrypt', run: async (input, params) => {
        const { chacha20poly1305 } = await loadLib('nobleChacha');
        return chacha20poly1305(parseParamBytes(params.key), parseParamBytes(params.nonce)).decrypt(input);
    }});


    // 5. Legacy & Others (CryptoJS)
    const runCryptoJS = async (algoName, isEncrypt, input, params) => {
        const mod = await loadLib('cryptoJs');
        // Handle default export usually being the CryptoJS object
        const CJS = mod.default || mod;
        if (!CJS || !CJS.algo || !CJS.algo[algoName]) throw new Error(\`CryptoJS algo \${algoName} not found\`);

        const { uint8ToWord, wordToUint8 } = createCryptoJSHelpers(CJS);

        const key = uint8ToWord(parseParamBytes(params.key));
        const iv = uint8ToWord(parseParamBytes(params.iv));
        const modeName = (params.mode || 'CBC').toUpperCase();
        const padName = (params.padding || 'PKCS7').toUpperCase();

        const cfg = {
            mode: CJS.mode[modeName],
            padding: CJS.pad[padName],
            iv: iv
        };

        const inputWord = uint8ToWord(input);
        const algo = CJS.algo[algoName];

        if (isEncrypt) {
            const result = algo.createEncryptor(key, cfg).finalize(inputWord);
            return wordToUint8(result);
        } else {
            const result = algo.createDecryptor(key, cfg).finalize(inputWord);
            return wordToUint8(result);
        }
    };

    // DES
    register({ id: 'des_encrypt', run: async (i, p) => runCryptoJS('DES', true, i, p) });
    register({ id: 'des_decrypt', run: async (i, p) => runCryptoJS('DES', false, i, p) });
    
    // TripleDES
    register({ id: 'tripledes_encrypt', run: async (i, p) => runCryptoJS('TripleDES', true, i, p) });
    register({ id: 'tripledes_decrypt', run: async (i, p) => runCryptoJS('TripleDES', false, i, p) });

    // Rabbit
    register({ id: 'rabbit_encrypt', run: async (i, p) => runCryptoJS('Rabbit', true, i, p) });
    register({ id: 'rabbit_decrypt', run: async (i, p) => runCryptoJS('Rabbit', false, i, p) });
    
    // RC4
    register({ id: 'rc4_encrypt', run: async (i, p) => runCryptoJS('RC4', true, i, p) });
    register({ id: 'rc4_decrypt', run: async (i, p) => runCryptoJS('RC4', false, i, p) });

    // Blowfish
    register({ id: 'blowfish_encrypt', run: async (i, p) => runCryptoJS('Blowfish', true, i, p) });
    register({ id: 'blowfish_decrypt', run: async (i, p) => runCryptoJS('Blowfish', false, i, p) });

    // 6. National SM4
    register({ 
        id: 'sm4_encrypt', 
        run: async (input, params) => {
             const mod = await loadLib('smCrypto');
             const sm4 = mod.sm4 || mod.default?.sm4;
             if (!sm4) throw new Error("SM4 not found");

             const key = bytesToHex(parseParamBytes(params.key));
             const mode = (params.mode || 'cbc').toLowerCase();
             const options = { mode: mode, output: 'array' }; 
             if (mode === 'cbc') options.iv = bytesToHex(parseParamBytes(params.iv));
             
             // sm-crypto returns hex string by default unless output:'array' which might be number array
             // Let's force hex IO to be safe
             const res = sm4.encrypt(bytesToHex(input), key, { mode, iv: options.iv });
             return hexToBytes(res);
        }
    });

    register({ 
        id: 'sm4_decrypt', 
        run: async (input, params) => {
             const mod = await loadLib('smCrypto');
             const sm4 = mod.sm4 || mod.default?.sm4;
             if (!sm4) throw new Error("SM4 not found");

             const key = bytesToHex(parseParamBytes(params.key));
             const mode = (params.mode || 'cbc').toLowerCase();
             const iv = (mode === 'cbc') ? bytesToHex(parseParamBytes(params.iv)) : undefined;
             
             const dataHex = bytesToHex(input);
             const res = sm4.decrypt(dataHex, key, { mode, iv }); 
             return hexToBytes(res); 
        }
    });

    // 7. Utilities
    register({ id: 'reverse', run: async (input) => input.reverse() });
    register({
        id: 'xor',
        run: async (input, params) => {
            const key = parseParamBytes(params.key);
            if (key.length === 0) return input;
            const output = new Uint8Array(input.length);
            for (let i = 0; i < input.length; i++) {
                output[i] = input[i] ^ key[i % key.length];
            }
            return output;
        }
    });

    // 8. Compression (Pako)
    const runPako = async (method, input, options) => {
        const mod = await loadLib('pako');
        const pako = mod.default || mod;
        if (!pako[method]) throw new Error(\`Pako method \${method} not found\`);
        return pako[method](input, options);
    };

    register({ id: 'gzip_compress', run: async (input, params) => runPako('gzip', input, { level: params.level }) });
    register({ id: 'gzip_decompress', run: async (input) => runPako('ungzip', input) });
    register({ id: 'zlib_compress', run: async (input, params) => runPako('deflate', input, { level: params.level }) });
    register({ id: 'zlib_decompress', run: async (input) => runPako('inflate', input) });


    // --- Worker Execution Loop ---
    self.onmessage = async (e) => {
      const { input, recipe } = e.data;
      const startTime = performance.now();

      try {
        let currentData = input;

        for (const step of recipe) {
          if (step.disabled) continue;
          const op = OPERATIONS[step.opId];
          if (!op) throw new Error(\`Operation \${step.opId} not found\`);
          currentData = await op.run(currentData, step.params || {});
        }

        const endTime = performance.now();
        self.postMessage({
          type: 'SUCCESS',
          output: currentData,
          duration: endTime - startTime
        });
      } catch (err) {
        console.error(err);
        self.postMessage({
          type: 'ERROR',
          error: err.message || 'Unknown Pipeline Error'
        });
      }
    };
  `;

  // Create Module Worker
  const blob = new Blob([workerCode], { type: 'text/javascript' });
  return new Worker(URL.createObjectURL(blob), { type: 'module' });
};