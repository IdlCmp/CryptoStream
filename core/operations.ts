import { Operation } from '../types';

const createOp = (partial: Partial<Operation> & { id: string; name: string; category: Operation['category'] }): Operation => ({
    description: '',
    params: [],
    run: async () => new Uint8Array(),
    ...partial
});

// --- Encoding ---
const toBase64 = createOp({ id: 'to_base64', name: 'To Base64', category: 'Encoding', description: 'Encode to Base64.' });
const fromBase64 = createOp({ id: 'from_base64', name: 'From Base64', category: 'Encoding', description: 'Decode from Base64.' });
const toHex = createOp({ 
    id: 'to_hex', 
    name: 'To Hex', 
    category: 'Encoding', 
    description: 'Convert to Hexadecimal.',
    params: [{ name: 'delimiter', label: 'Delimiter', type: 'select', options: ['None', 'Space', 'Colon'], defaultValue: 'None' }]
});
const fromHex = createOp({ id: 'from_hex', name: 'From Hex', category: 'Encoding', description: 'Convert from Hexadecimal.' });
const urlEncode = createOp({ id: 'url_encode', name: 'URL Encode', category: 'Encoding', description: 'Encode special characters for URLs.' });
const urlDecode = createOp({ id: 'url_decode', name: 'URL Decode', category: 'Encoding', description: 'Decode URL encoded characters.' });

const jwtDecode = createOp({ 
    id: 'jwt_decode', 
    name: 'JWT Decode', 
    category: 'Encoding', 
    description: 'Extract and decode the payload of a JSON Web Token (JWT).', 
});

// --- Hashing ---
const md5 = createOp({ id: 'md5', name: 'MD5', category: 'Hashing', description: 'MD5 Hash (Weak).' });
const sha256 = createOp({ id: 'sha256', name: 'SHA-256', category: 'Hashing', description: 'SHA-2 256-bit Hash.' });
const sha512 = createOp({ id: 'sha512', name: 'SHA-512', category: 'Hashing', description: 'SHA-2 512-bit Hash.' });
const sha3_256 = createOp({ id: 'sha3_256', name: 'SHA-3 (256)', category: 'Hashing', description: 'SHA-3 256-bit Hash.' });
const sha3_512 = createOp({ id: 'sha3_512', name: 'SHA-3 (512)', category: 'Hashing', description: 'SHA-3 512-bit Hash.' });
const keccak_256 = createOp({ id: 'keccak_256', name: 'Keccak-256', category: 'Hashing', description: 'Legacy Keccak-256 (Ethereum).' });
const ripemd160 = createOp({ id: 'ripemd160', name: 'RIPEMD-160', category: 'Hashing', description: 'RIPEMD-160 Hash.' });
const sm3 = createOp({ id: 'sm3', name: 'SM3', category: 'National', description: 'Chinese National Standard SM3 Hash.' });
const hmac256 = createOp({ id: 'hmac_sha256', name: 'HMAC-SHA256', category: 'Hashing', description: 'Keyed-Hash Message Authentication Code using SHA-256.', params: [{ name: 'key', label: 'Secret Key', type: 'string', defaultValue: '' }] });
const hmac512 = createOp({ id: 'hmac_sha512', name: 'HMAC-SHA512', category: 'Hashing', description: 'HMAC using SHA-512.', params: [{ name: 'key', label: 'Secret Key', type: 'string', defaultValue: '' }] });

const bcryptHash = createOp({ 
    id: 'bcrypt_hash', 
    name: 'Bcrypt Hash', 
    category: 'Hashing', 
    description: 'Generate a Bcrypt password hash (Slow/Secure).', 
    params: [{ name: 'rounds', label: 'Rounds', type: 'number', defaultValue: 10 }] 
});
const bcryptVerify = createOp({ 
    id: 'bcrypt_verify', 
    name: 'Bcrypt Verify', 
    category: 'Hashing', 
    description: 'Check if input password matches a Bcrypt hash.', 
    params: [{ name: 'hash', label: 'Hash to check', type: 'string', defaultValue: '' }] 
});


// --- Encryption Utils ---
const paddingOptions = ['PKCS7', 'Zero', 'ISO10126', 'None'];

// AES
const aesParams = [
    { name: 'key', label: 'Key (Hex/Text)', type: 'string', defaultValue: '' },
    { name: 'iv', label: 'IV (Hex/Text)', type: 'string', defaultValue: '' },
    { name: 'aad', label: 'AAD (GCM)', type: 'string', defaultValue: '' },
    { name: 'mode', label: 'Mode', type: 'select', options: ['GCM', 'CBC', 'ECB', 'CTR'], defaultValue: 'GCM' },
    { name: 'padding', label: 'Padding (CBC/ECB)', type: 'select', options: paddingOptions, defaultValue: 'PKCS7' }
] as const;

const aesEncrypt = createOp({ id: 'aes_encrypt', name: 'AES Encrypt', category: 'Encryption', description: 'Advanced Encryption Standard.', params: [...aesParams] });
const aesDecrypt = createOp({ id: 'aes_decrypt', name: 'AES Decrypt', category: 'Encryption', description: 'Decrypts data using AES.', params: [...aesParams] });

// DES / TripleDES
const desParams = [
    { name: 'key', label: 'Key (Hex/Text)', type: 'string', defaultValue: '' },
    { name: 'iv', label: 'IV (Hex/Text)', type: 'string', defaultValue: '' },
    { name: 'mode', label: 'Mode', type: 'select', options: ['CBC', 'ECB', 'CFB', 'CTR'], defaultValue: 'CBC' },
    { name: 'padding', label: 'Padding', type: 'select', options: paddingOptions, defaultValue: 'PKCS7' }
] as const;

const desEncrypt = createOp({ id: 'des_encrypt', name: 'DES Encrypt', category: 'Encryption', description: 'Data Encryption Standard (Legacy).', params: [...desParams] });
const desDecrypt = createOp({ id: 'des_decrypt', name: 'DES Decrypt', category: 'Encryption', description: 'Decrypts DES.', params: [...desParams] });

const tdesEncrypt = createOp({ id: 'tripledes_encrypt', name: 'Triple DES Encrypt', category: 'Encryption', description: 'Triple Data Encryption Standard.', params: [...desParams] });
const tdesDecrypt = createOp({ id: 'tripledes_decrypt', name: 'Triple DES Decrypt', category: 'Encryption', description: 'Decrypts Triple DES.', params: [...desParams] });

// Blowfish
const blowfishParams = [
    { name: 'key', label: 'Key (Hex/Text)', type: 'string', defaultValue: '' },
    { name: 'iv', label: 'IV (Hex/Text)', type: 'string', defaultValue: '' },
    { name: 'mode', label: 'Mode', type: 'select', options: ['CBC', 'ECB', 'CFB', 'CTR'], defaultValue: 'CBC' },
    { name: 'padding', label: 'Padding', type: 'select', options: paddingOptions, defaultValue: 'PKCS7' }
] as const;
const blowfishEncrypt = createOp({ id: 'blowfish_encrypt', name: 'Blowfish Encrypt', category: 'Encryption', description: 'Blowfish Cipher (Legacy).', params: [...blowfishParams] });
const blowfishDecrypt = createOp({ id: 'blowfish_decrypt', name: 'Blowfish Decrypt', category: 'Encryption', description: 'Decrypts Blowfish.', params: [...blowfishParams] });


// Stream Ciphers
const rc4Params = [
    { name: 'key', label: 'Key', type: 'string', defaultValue: '' }
] as const;
const rc4Encrypt = createOp({ id: 'rc4_encrypt', name: 'RC4 Encrypt', category: 'Encryption', description: 'Rivest Cipher 4 (Legacy Stream Cipher).', params: [...rc4Params] });
const rc4Decrypt = createOp({ id: 'rc4_decrypt', name: 'RC4 Decrypt', category: 'Encryption', description: 'Decrypts RC4.', params: [...rc4Params] });

const rabbitEncrypt = createOp({ id: 'rabbit_encrypt', name: 'Rabbit Encrypt', category: 'Encryption', description: 'Rabbit Stream Cipher.', params: [{name: 'key', label:'Key', type:'string'}] });
const rabbitDecrypt = createOp({ id: 'rabbit_decrypt', name: 'Rabbit Decrypt', category: 'Encryption', description: 'Decrypts Rabbit.', params: [{name: 'key', label:'Key', type:'string'}] });


// ChaCha20
const chachaParams = [
    { name: 'key', label: 'Key (32 bytes)', type: 'string', defaultValue: '' },
    { name: 'nonce', label: 'Nonce (12/24 bytes)', type: 'string', defaultValue: '' }
] as const;

const chachaEncrypt = createOp({ id: 'chacha20_encrypt', name: 'ChaCha20-Poly1305 Encrypt', category: 'Encryption', description: 'Modern stream cipher with Poly1305 MAC.', params: [...chachaParams] });
const chachaDecrypt = createOp({ id: 'chacha20_decrypt', name: 'ChaCha20-Poly1305 Decrypt', category: 'Encryption', description: 'Modern stream cipher decryption.', params: [...chachaParams] });

// SM4
const sm4Params = [
    { name: 'key', label: 'Key (Hex)', type: 'string', defaultValue: '' },
    { name: 'iv', label: 'IV (Hex)', type: 'string', defaultValue: '' },
    { name: 'mode', label: 'Mode', type: 'select', options: ['CBC', 'ECB'], defaultValue: 'CBC' }
] as const;
const sm4Encrypt = createOp({ id: 'sm4_encrypt', name: 'SM4 Encrypt', category: 'National', description: 'Chinese National Standard Symmetric Encryption.', params: [...sm4Params] });
const sm4Decrypt = createOp({ id: 'sm4_decrypt', name: 'SM4 Decrypt', category: 'National', description: 'Decrypts SM4.', params: [...sm4Params] });


// --- Utility ---
const reverse = createOp({ id: 'reverse', name: 'Reverse', category: 'Utility', description: 'Reverse byte order.' });
const xor = createOp({ 
    id: 'xor', 
    name: 'XOR', 
    category: 'Utility', 
    description: 'Bitwise XOR.',
    params: [{ name: 'key', label: 'Key (Hex/Text)', type: 'string', defaultValue: 'aa' }]
});

// --- Compression ---
const gzipCompress = createOp({
    id: 'gzip_compress',
    name: 'Gzip Compress',
    category: 'Utility',
    description: 'Compress data using Gzip.',
    params: [{ name: 'level', label: 'Compression Level (1-9)', type: 'number', defaultValue: 6 }]
});
const gzipDecompress = createOp({
    id: 'gzip_decompress',
    name: 'Gzip Decompress',
    category: 'Utility',
    description: 'Decompress Gzip encoded data.',
});
const zlibCompress = createOp({
    id: 'zlib_compress',
    name: 'Zlib Compress',
    category: 'Utility',
    description: 'Compress data using Zlib (Deflate).',
    params: [{ name: 'level', label: 'Compression Level (1-9)', type: 'number', defaultValue: 6 }]
});
const zlibDecompress = createOp({
    id: 'zlib_decompress',
    name: 'Zlib Decompress',
    category: 'Utility',
    description: 'Decompress Zlib encoded data.',
});

export const OPERATIONS: Record<string, Operation> = {
    [toBase64.id]: toBase64,
    [fromBase64.id]: fromBase64,
    [toHex.id]: toHex,
    [fromHex.id]: fromHex,
    [urlEncode.id]: urlEncode,
    [urlDecode.id]: urlDecode,
    [jwtDecode.id]: jwtDecode,
    [md5.id]: md5,
    [sha256.id]: sha256,
    [sha512.id]: sha512,
    [sha3_256.id]: sha3_256,
    [sha3_512.id]: sha3_512,
    [keccak_256.id]: keccak_256,
    [ripemd160.id]: ripemd160,
    [hmac256.id]: hmac256,
    [hmac512.id]: hmac512,
    [bcryptHash.id]: bcryptHash,
    [bcryptVerify.id]: bcryptVerify,
    [sm3.id]: sm3,
    [aesEncrypt.id]: aesEncrypt,
    [aesDecrypt.id]: aesDecrypt,
    [desEncrypt.id]: desEncrypt,
    [desDecrypt.id]: desDecrypt,
    [tdesEncrypt.id]: tdesEncrypt,
    [tdesDecrypt.id]: tdesDecrypt,
    [blowfishEncrypt.id]: blowfishEncrypt,
    [blowfishDecrypt.id]: blowfishDecrypt,
    [rc4Encrypt.id]: rc4Encrypt,
    [rc4Decrypt.id]: rc4Decrypt,
    [rabbitEncrypt.id]: rabbitEncrypt,
    [rabbitDecrypt.id]: rabbitDecrypt,
    [chachaEncrypt.id]: chachaEncrypt,
    [chachaDecrypt.id]: chachaDecrypt,
    [sm4Encrypt.id]: sm4Encrypt,
    [sm4Decrypt.id]: sm4Decrypt,
    [reverse.id]: reverse,
    [xor.id]: xor,
    [gzipCompress.id]: gzipCompress,
    [gzipDecompress.id]: gzipDecompress,
    [zlibCompress.id]: zlibCompress,
    [zlibDecompress.id]: zlibDecompress,
};

export const OPERATION_LIST = Object.values(OPERATIONS);