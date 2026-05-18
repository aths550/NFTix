# NFTix – NFT Event Ticket Booking Platform

NFTix is a secure, decentralized event ticket booking platform built on **Ethereum (Sepolia Testnet)**. The application prevents ticketing fraud, duplicate ticket entries, screenshots counterfeiting, and black-market scalping by combining ERC-721 smart contracts, IPFS storage (Pinata API), and cryptographic backend signatures.

---

## 🚀 Key Features

### 1. Cryptographic QR Verification Gate
Each ticket pass features a dynamic QR carrying secure cryptographic signatures compiled by our backend using a Solidity-compatible packed schema. Viewport scanning recovers the signer wallet, verifying ticket authenticity in milliseconds, blocking duplicate scans and screenshot counterfeits.

### 2. Smart Anti-Scalping Price Cap
Organizers set a **Maximum Resale Markup Percentage** (e.g. 120%) directly in the event smart contract. Tickets listed on our secondary market cannot exceed this ceiling, eradicating predatory price gouging.

### 3. Automatic Soulbound Attendance Badges
Scanning an attendee's ticket at the door triggers a contract checkpoint flagging the ticket as `USED` on-chain (preventing double entry) and automatically mints an un-transferable **Soulbound NFT Attendance Badge** directly to their wallet as a digital souvenir memory!

### 4. Interactive Tiers (GA vs VIP)
Supports distinct General Admission (GA) and VIP ticket categories with custom prices, independent supply limits, and unique gold-glowing visual assets.

### 5. Multi-Channel Dashboards
*   **User Dashboard**: View active ticket passes, list tickets for secondary resale, trigger secure P2P transfers (if enabled), and showcase earned Attendance Badges.
*   **Organizer Dashboard**: Set event parameters, slide markup caps, upload banner images to IPFS, withdrawal accumulated primary ticket sales & royalties from the contract, and track live scan metrics.

---

## 🛠️ Technology Stack

*   **Blockchain**: Solidity (v0.8.24), Hardhat, Ethers.js, OpenZeppelin, Sepolia Testnet
*   **Frontend**: Next.js 14 (App Router), React, Tailwind CSS, Framer Motion, Lucide Icons, Html5-Qrcode
*   **Backend**: Node.js, Express, Axios, Multer
*   **Storage**: IPFS, Pinata API

---

## 📁 Repository Structure

```
NFTix/
├── contracts/
│   └── NFTix.sol                  # Core ERC-721 Ticket Contract
├── scripts/
│   └── deploy.js                   # Compilation & Multi-Dir Deployment Script
├── hardhat.config.js               # Hardhat EVM (Cancun + viaIR) Configs
├── package.json                    # Root package file
│
├── backend/
│   ├── config/
│   │   ├── pinata.js               # Pinata Client & Sandbox Fallback
│   │   └── contractAddress.json    # Deployed contract target (Auto-updated)
│   ├── routes/
│   │   ├── events.js               # Express Event API routes
│   │   └── tickets.js              # Cryptographic QR Signature router
│   ├── server.js                   # Node Express Server
│   └── package.json                # Backend packages
│
└── frontend/
    ├── app/
    │   ├── layout.js               # Web3 App context layout
    │   ├── page.js                 # Futuristic Cyberpunk Hero landing
    │   ├── events/                 # Primary Ticket Booking Portal
    │   ├── marketplace/            # Secondary Resale Market
    │   ├── dashboard/              # User / Organizer Portals
    │   └── scanner/                # Real-time QR Viewport Check-In
    ├── components/
    │   └── Navbar.js               # MetaMask Connector & Auto Sepolia Switcher
    └── package.json                # Frontend packages
```

---

## 🔧 Installation & Local Setup

### Prerequisite Checklist
*   Node.js (v18.x or newer)
*   npm
*   MetaMask Browser Extension

### Step 1: Clone and Set Up Workspace
Install root libraries (Hardhat & OpenZeppelin):
```bash
# Install hardhat contract workspace dependencies
npm install
```

Install Express backend libraries:
```bash
cd backend
npm install
cd ..
```

Install Next.js frontend libraries:
```bash
cd frontend
npm install
cd ..
```

---

## ⛓️ Smart Contract Deployment

We will compile and deploy the Solidity code using Hardhat.

### 1. Local Testing Network
Compile the Solidity contracts:
```bash
npx hardhat compile
```

Launch a local Hardhat EVM Node (in a separate terminal window):
```bash
npx hardhat node
```

Deploy the contract locally (this automatically compiles and writes Address + ABI files directly to both `/frontend/utils` and `/backend/config` folders):
```bash
npx hardhat run scripts/deploy.js --network localhost
```

### 2. Ethereum Sepolia Testnet Deployment
Get a free Sepolia RPC URL from [Alchemy](https://www.alchemy.com) or [Infura](https://www.infura.io).

Create a `.env` file in the **root directory** (use `.env.example` as a template):
```env
PRIVATE_KEY="your_metamask_private_key_without_0x"
SEPOLIA_RPC_URL="https://eth-sepolia.g.alchemy.com/v2/your_alchemy_key"
ETHERSCAN_API_KEY="your_etherscan_api_key"
```

Acquire free Sepolia ETH from the faucets:
*   [Sepolia Faucet by Alchemy](https://sepoliafaucet.com/)
*   [Infura Sepolia Faucet](https://www.infura.io/faucet/sepolia)

Deploy the contract onto Sepolia:
```bash
npx hardhat run scripts/deploy.js --network sepolia
```

Verify your deployed contract on Etherscan:
```bash
npx hardhat verify --network sepolia <DEPLOYED_CONTRACT_ADDRESS>
```

---

## 💾 IPFS & Pinata Configuration

The Express backend connects to IPFS via the Pinata API. 

Create a `.env` file inside the `backend/` directory (use `backend/.env.example` as a template):
```env
PORT=5001
PINATA_API_KEY="your_api_key"
PINATA_SECRET_API_KEY="your_secret_key"
PINATA_JWT="your_jwt_bearer_token"
BACKEND_PRIVATE_KEY="any_valid_private_key_without_0x"
```

> **Note on Sandbox / Offline Mode:** If you do not have Pinata API keys, you can leave these values empty! Our `pinata.js` connector is engineered with an **automatic mock fallback system** that simulates IPFS hashes. This allows you to test the complete application instantly without any Pinata registration!

---

## ⚡ Running the Application Locally

Ensure your contracts are compiled and address configs are seeded.

### Start the Backend API Server:
```bash
cd backend
npm start
```
The Express engine will launch on `http://localhost:5001`.

### Start the Next.js Dev Server:
```bash
cd frontend
npm run dev
```
The Next.js Web3 UI will launch on `http://localhost:3000`.

Open your browser and navigate to `http://localhost:3000` to interact with the platform!

---

## 🦊 MetaMask Setup

1.  Open the MetaMask extension.
2.  Switch the active network to **Sepolia Test Network** (enable "Show test networks" in MetaMask settings if missing).
3.  If you are running the local Hardhat Node:
    *   Add a custom RPC network: RPC URL `http://127.0.0.1:8545`, Chain ID `1337`, symbol `ETH`.
    *   Import one of the default Hardhat private keys generated in the terminal node console to access test accounts loaded with 10,000 ETH!

---

## 🛡️ Security Implementations

*   **ReentrancyGuard**: Leveraged OpenZeppelin's `nonReentrant` modifiers on all marketplace actions (ticket purchases, secondary buys, withdrawals) preventing flash-loan reentrancy attacks.
*   **Pull Over Push Withdrawals**: Organizer funds are accumulated securely inside contract balances, requiring organizers to actively trigger withdrawals (`withdrawOrganizerFunds()`), preventing gas exhaustion exploits.
*   **Ethers recovered Signatures**: QR ticket verification recovers the signer utilizing Keccak256 packed Solidity hashing on the backend, making QR passes impossible to replicate or screenshot.
*   **Input Validation & CORS**: Express routing maps custom validate headers and secures queries.
