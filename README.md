# CryptoStream

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![React](https://img.shields.io/badge/React-19-61dafb.svg)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue.svg)

**CryptoStream** is a high-performance, modular, client-side cryptographic pipeline tool. Inspired by the legendary CyberChef, it provides a modern, drag-and-drop interface for chaining complex data manipulation operations directly in your browser.

> 🔒 **Security Note**: All operations are executed entirely within your browser using Web Workers. No data is ever sent to a server.

## ✨ Features

- **Client-Side Privacy**: Built with a "Privacy First" architecture. Input data never leaves your device.
- **High Performance**: Utilizes **Web Workers** to offload heavy cryptographic computations (like Bcrypt or large AES encryptions) off the main thread, ensuring the UI never freezes.
- **Modular Pipeline**: Drag-and-drop architecture allows you to chain operations (e.g., `From Hex` -> `AES Decrypt` -> `Gunzip` -> `To JSON`).
- **Modern UI**: Built with React 19, Tailwind CSS, and Zustand for a seamless, responsive dark-mode experience.
- **Dynamic Module Loading**: Heavy libraries are lazy-loaded only when specific operations are used, keeping the initial bundle size tiny.

## 🛠 Supported Operations

**Encryption / Decryption**
- AES (GCM, CBC, ECB, CTR)
- DES / Triple DES
- ChaCha20-Poly1305
- Rabbit, RC4, Blowfish
- SM4 (Chinese National Standard)

**Hashing & HMAC**
- SHA-2 (256, 512), SHA-3, Keccak
- MD5, RIPEMD-160
- Bcrypt (Hash & Verify)
- HMAC (SHA-256, SHA-512)
- SM3

**Encoding / Decoding**
- Base64, Hex
- URL Encode/Decode
- JWT Decoding

**Compression**
- Gzip, Zlib (Deflate)

**Utility**
- XOR, Reverse

## 🚀 Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/cryptostream.git
   cd cryptostream
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Run the development server**
   ```bash
   npm run dev
   ```

4. Open your browser to the local URL (usually `http://localhost:5173`).

## 🏗 Architecture

- **`store/`**: Zustand state management for handling the recipe pipeline and IO.
- **`worker/`**: Contains the `workerFactory` which dynamically constructs a Web Worker blob. This is where the actual heavy lifting happens.
- **`core/`**: Definitions of available operations and their parameters.
- **`components/`**: React UI components (RecipeBuilder, OperationLibrary, etc.).

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the project
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.

---

*Disclaimer: While this tool uses standard cryptographic libraries, it is intended for educational and utility purposes. Always verify sensitive operations in a controlled environment.*
