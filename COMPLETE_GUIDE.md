# NFT Marketplace - Complete Project Guide

This guide walks you through setting up, deploying, and running the complete NFT Marketplace from smart contracts to frontend.

## 📋 Table of Contents

1. [Prerequisites](#prerequisites)
2. [Smart Contract Setup](#smart-contract-setup)
3. [Local Development](#local-development)
4. [Testnet Deployment](#testnet-deployment)
5. [Frontend Setup](#frontend-setup)
6. [Testing the Full Stack](#testing-the-full-stack)
7. [Production Deployment](#production-deployment)
8. [Troubleshooting](#troubleshooting)

---

## Prerequisites

### Required Tools

```bash
# Check Node.js version (need >= 18.0.0)
node --version

# Check npm version
npm --version

# Install Git (if not already installed)
git --version
```

### Accounts & Keys You'll Need

1. **MetaMask Wallet**
   - Install: https://metamask.io/download/
   - Create account and save seed phrase securely
   - Get testnet ETH from faucets

2. **Alchemy Account** (Free)
   - Sign up: https://www.alchemy.com/
   - Create app for Sepolia & Polygon Mumbai
   - Copy API keys

3. **Etherscan API Key** (Free)
   - Sign up: https://etherscan.io/register
   - Get API key from dashboard

4. **WalletConnect Project ID** (Free)
   - Sign up: https://cloud.walletconnect.com/
   - Create project
   - Copy Project ID

### Get Testnet Funds

**Sepolia ETH:**
- https://sepoliafaucet.com/
- https://www.alchemy.com/faucets/ethereum-sepolia

**Polygon Mumbai MATIC:**
- https://faucet.polygon.technology/
- https://mumbaifaucet.com/

---

## Smart Contract Setup

### Step 1: Install Dependencies

```bash
# Navigate to project root
cd 01-nft-marketplace

# Install all dependencies
npm install

# Verify Hardhat installation
npx hardhat --version
```

### Step 2: Configure Environment

```bash
# Copy environment template
cp .env.example .env

# Edit .env with your keys
nano .env  # or use your preferred editor
```

Add your keys to `.env`:

```env
PRIVATE_KEY=your_metamask_private_key_here
ALCHEMY_API_KEY=your_alchemy_api_key
ETHERSCAN_API_KEY=your_etherscan_api_key
POLYGONSCAN_API_KEY=your_polygonscan_api_key
```

**⚠️ IMPORTANT:**
- Use a testnet-only wallet for PRIVATE_KEY
- Never commit .env to Git
- Never use mainnet private keys during development

### Step 3: Compile Contracts

```bash
# Compile smart contracts
npm run compile

# Expected output:
# ✓ Compiled 3 Solidity files successfully
```

### Step 4: Run Tests

```bash
# Run all tests
npm test

# Expected output:
# ✓ Should deploy with correct parameters
# ✓ Should mint an NFT
# ✓ Should create a listing
# ... (20+ passing tests)

# Run with gas reporting
REPORT_GAS=true npm test

# Run coverage report
npm run test:coverage
```

---

## Local Development

### Option A: Using Hardhat Network

```bash
# Terminal 1: Start Hardhat node
npx hardhat node

# Terminal 2: Deploy to local network
npm run deploy:localhost

# Save the deployed addresses
```

### Option B: Using Hardhat Console

```bash
# Start Hardhat console
npx hardhat console --network localhost

# Inside console:
const NFTCollection = await ethers.getContractFactory("NFTCollection");
const nft = await NFTCollection.deploy("Test NFT", "TNFT", "ipfs://QmTest", 1000, ethers.parseEther("0.01"));
await nft.waitForDeployment();
console.log("NFTCollection deployed to:", await nft.getAddress());
```

---

## Testnet Deployment

### Step 1: Deploy to Sepolia

```bash
# Deploy all contracts
npm run deploy:sepolia

# Expected output:
# ✅ NFTCollection deployed to: 0x...
# ✅ NFTMarketplace deployed to: 0x...
# ✅ AuctionHouse deployed to: 0x...
# Deployment info saved to deployments-sepolia.json
```

### Step 2: Verify Contracts

```bash
# After deployment, verify on Etherscan
npx hardhat verify --network sepolia <NFT_COLLECTION_ADDRESS> "Paritosh NFT Collection" "PNFT" "ipfs://QmExample/collection.json" 10000 10000000000000000

npx hardhat verify --network sepolia <MARKETPLACE_ADDRESS> <YOUR_ADDRESS>

npx hardhat verify --network sepolia <AUCTION_ADDRESS> <YOUR_ADDRESS>
```

### Step 3: Deploy to Polygon Mumbai

```bash
# Deploy to Mumbai
npm run deploy:polygon

# Verify on Polygonscan
npm run verify:polygon
```

### Step 4: Save Deployment Info

After deployment, save the contract addresses:

```json
// deployments-sepolia.json
{
  "network": "sepolia",
  "deployer": "0xYourAddress",
  "contracts": {
    "NFTCollection": "0xNFTAddress",
    "NFTMarketplace": "0xMarketplaceAddress",
    "AuctionHouse": "0xAuctionAddress"
  }
}
```

---

## Frontend Setup

### Step 1: Navigate to Frontend

```bash
cd frontend
```

### Step 2: Install Dependencies

```bash
npm install
```

### Step 3: Configure Environment

```bash
# Create environment file
cp .env.example .env.local

# Edit with your values
```

`.env.local`:

```env
# WalletConnect
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=your_walletconnect_project_id

# Sepolia Contract Addresses (from deployment)
NEXT_PUBLIC_NFT_COLLECTION_ADDRESS_SEPOLIA=0x...
NEXT_PUBLIC_MARKETPLACE_ADDRESS_SEPOLIA=0x...
NEXT_PUBLIC_AUCTION_ADDRESS_SEPOLIA=0x...

# Polygon Mumbai Contract Addresses
NEXT_PUBLIC_NFT_COLLECTION_ADDRESS_MUMBAI=0x...
NEXT_PUBLIC_MARKETPLACE_ADDRESS_MUMBAI=0x...
NEXT_PUBLIC_AUCTION_ADDRESS_MUMBAI=0x...
```

### Step 4: Run Development Server

```bash
npm run dev
```

Open http://localhost:3000

---

## Testing the Full Stack

### Test 1: Connect Wallet

1. Open app in browser
2. Click "Connect Wallet"
3. Select MetaMask
4. Approve connection
5. Switch to Sepolia network

### Test 2: Mint NFT

1. Go to `/mint` page
2. Enter IPFS URI: `ipfs://QmTest/metadata.json`
3. Set royalty fee: `250` (2.5%)
4. Click "Mint NFT"
5. Confirm transaction in MetaMask
6. Wait for confirmation
7. See success message

### Test 3: Create Listing

1. Go to "My NFTs"
2. Click on minted NFT
3. Click "List for Sale"
4. Enter price: `0.1 ETH`
5. Approve marketplace (if first time)
6. Create listing
7. Confirm transaction

### Test 4: Buy NFT

1. Switch to different account in MetaMask
2. Go to "Marketplace"
3. Find listed NFT
4. Click "Buy Now"
5. Confirm transaction
6. NFT ownership transfers

### Test 5: Create Auction

1. Go to "My NFTs"
2. Select an NFT
3. Click "Create Auction"
4. Choose "English Auction"
5. Set start price, reserve, duration
6. Approve and create
7. Confirm transaction

### Test 6: Place Bid

1. Switch accounts
2. Go to "Auctions"
3. Find active auction
4. Click "Place Bid"
5. Enter bid amount
6. Confirm transaction

---

## Production Deployment

### Smart Contracts to Mainnet

**⚠️ CRITICAL WARNINGS:**
- Audit contracts before mainnet deployment
- Use fresh wallet with limited funds
- Test thoroughly on testnets first
- Consider bug bounty program

```bash
# Deploy to Ethereum Mainnet (when ready)
npm run deploy:mainnet

# Deploy to Polygon Mainnet
npm run deploy:polygon-mainnet
```

### Frontend to Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Navigate to frontend
cd frontend

# Deploy to Vercel
vercel

# Set environment variables in Vercel dashboard
# Add all NEXT_PUBLIC_* variables

# Deploy to production
vercel --prod
```

### Post-Deployment Checklist

- [ ] Verify all contracts on block explorers
- [ ] Test all functionality on mainnet
- [ ] Update frontend with mainnet addresses
- [ ] Enable monitoring and alerts
- [ ] Set up analytics
- [ ] Create documentation
- [ ] Announce launch

---

## Troubleshooting

### Common Issues

#### 1. "Insufficient funds" Error

**Problem:** Not enough testnet ETH/MATIC

**Solution:**
```bash
# Get more testnet funds from faucets
# Sepolia: https://sepoliafaucet.com/
# Mumbai: https://faucet.polygon.technology/
```

#### 2. "Nonce too high" Error

**Problem:** Transaction nonce mismatch

**Solution:**
```bash
# Reset MetaMask account
# Settings > Advanced > Reset Account
```

#### 3. Contract Verification Fails

**Problem:** Constructor arguments mismatch

**Solution:**
```bash
# Check deployment script
# Ensure constructor args match exactly
# Use --constructor-args flag with correct encoding
```

#### 4. Frontend "Contract not deployed" Error

**Problem:** Wrong network or address

**Solution:**
- Check .env.local has correct addresses
- Verify you're on correct network in MetaMask
- Refresh page after switching networks

#### 5. "User rejected transaction"

**Problem:** User cancelled in MetaMask

**Solution:**
- Try again
- Check gas fees are reasonable
- Ensure sufficient balance

#### 6. IPFS Image Not Loading

**Problem:** IPFS gateway issues

**Solution:**
```typescript
// Try multiple gateways
const ipfsGateways = [
  'https://ipfs.io/ipfs/',
  'https://gateway.pinata.cloud/ipfs/',
  'https://cloudflare-ipfs.com/ipfs/',
];
```

### Getting Help

- **Smart Contract Issues:** Check Hardhat docs or Ethereum Stack Exchange
- **Frontend Issues:** Check Next.js docs or RainbowKit docs
- **Web3 Issues:** Check Wagmi docs or ethers.js docs

---

## Performance Optimization

### Smart Contracts

- ✅ Use `unchecked` for safe arithmetic
- ✅ Pack storage variables
- ✅ Use custom errors instead of strings
- ✅ Minimize external calls
- ✅ Use events for off-chain data

### Frontend

- ✅ Implement React Query caching
- ✅ Use optimistic updates
- ✅ Lazy load images
- ✅ Code splitting
- ✅ Implement pagination

---

## Security Best Practices

### Smart Contracts

- ✅ Use OpenZeppelin libraries
- ✅ Implement ReentrancyGuard
- ✅ Follow Checks-Effects-Interactions pattern
- ✅ Add access controls
- ✅ Validate all inputs
- ✅ Use SafeERC20 for token transfers

### Frontend

- ✅ Never expose private keys
- ✅ Validate user inputs
- ✅ Use environment variables
- ✅ Implement rate limiting
- ✅ Add CSRF protection
- ✅ Sanitize data from blockchain

---

## Next Steps

1. **Complete Frontend Implementation**
   - Implement all pages (Mint, Marketplace, Auctions)
   - Create reusable components
   - Add custom hooks
   - Implement IPFS integration

2. **Add Advanced Features**
   - Collection pages
   - User profiles
   - Activity feed
   - Search and filters
   - Favorites/watchlist

3. **Testing**
   - Write frontend tests
   - E2E testing with Cypress
   - Load testing
   - Security audit

4. **Launch Preparation**
   - Create marketing materials
   - Write user documentation
   - Set up support channels
   - Plan launch strategy

---

## Resources

### Documentation
- [Solidity Docs](https://docs.soliditylang.org/)
- [Hardhat Docs](https://hardhat.org/docs)
- [OpenZeppelin Docs](https://docs.openzeppelin.com/)
- [Next.js Docs](https://nextjs.org/docs)
- [RainbowKit Docs](https://www.rainbowkit.com/)
- [Wagmi Docs](https://wagmi.sh/)

### Tools
- [Remix IDE](https://remix.ethereum.org/)
- [Etherscan](https://etherscan.io/)
- [Tenderly](https://tenderly.co/)
- [Pinata](https://www.pinata.cloud/)
- [NFT.Storage](https://nft.storage/)

### Community
- [Ethereum Stack Exchange](https://ethereum.stackexchange.com/)
- [Hardhat Discord](https://hardhat.org/discord)
- [r/ethdev](https://www.reddit.com/r/ethdev/)

---

**Congratulations! You now have a complete NFT Marketplace project ready for deployment!** 🎉

---

**Project by Paritosh Dwivedi**
- GitHub: [@pdwi2020](https://github.com/pdwi2020)
- LinkedIn: [paritosh-dwivedi-792120308](https://www.linkedin.com/in/paritosh-dwivedi-792120308/)
- Email: paritoshdwi2019@gmail.com
