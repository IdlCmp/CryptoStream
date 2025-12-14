export const textToBytes = (text: string): Uint8Array => {
  return new TextEncoder().encode(text);
};

export const bytesToText = (bytes: Uint8Array): string => {
  return new TextDecoder().decode(bytes);
};

export const hexToBytes = (hex: string): Uint8Array => {
  // Remove all whitespace
  const cleanHex = hex.replace(/\s/g, '').replace(/[^0-9A-Fa-f]/g, '');
  if (cleanHex.length % 2 !== 0) {
     // For UI resilience, we could just ignore the last nibble or throw
     throw new Error('Invalid Hex String (Odd length)');
  }
  const bytes = new Uint8Array(cleanHex.length / 2);
  for (let i = 0; i < cleanHex.length; i += 2) {
    bytes[i / 2] = parseInt(cleanHex.substr(i, 2), 16);
  }
  return bytes;
};

export const bytesToHex = (bytes: Uint8Array): string => {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
};

export const b64ToBytes = (b64: string): Uint8Array => {
  try {
      const binaryString = atob(b64);
      const len = binaryString.length;
      const bytes = new Uint8Array(len);
      for (let i = 0; i < len; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }
      return bytes;
  } catch (e) {
      throw new Error("Invalid Base64 Input");
  }
};

export const bytesToB64 = (bytes: Uint8Array): string => {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
};