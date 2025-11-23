# NFT Marketplace Frontend

Next.js 14 frontend for the NFT Marketplace with RainbowKit wallet integration, TypeScript, and TailwindCSS.

## 🚀 Quick Start

### Prerequisites
- Node.js >= 18.0.0
- npm or yarn
- MetaMask browser extension
- Deployed smart contracts (backend)

### Installation

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Create environment file
cp .env.example .env.local

# Edit .env.local with your values
```

### Environment Variables

Create `.env.local`:

```env
# WalletConnect Project ID (get from https://cloud.walletconnect.com/)
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=your_project_id_here

# Contract Addresses - Sepolia
NEXT_PUBLIC_NFT_COLLECTION_ADDRESS_SEPOLIA=0x...
NEXT_PUBLIC_MARKETPLACE_ADDRESS_SEPOLIA=0x...
NEXT_PUBLIC_AUCTION_ADDRESS_SEPOLIA=0x...

# Contract Addresses - Polygon Mumbai
NEXT_PUBLIC_NFT_COLLECTION_ADDRESS_MUMBAI=0x...
NEXT_PUBLIC_MARKETPLACE_ADDRESS_MUMBAI=0x...
NEXT_PUBLIC_AUCTION_ADDRESS_MUMBAI=0x...
```

### Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## 📁 Project Structure

```
frontend/
├── src/
│   ├── app/
│   │   ├── layout.tsx          # Root layout with providers
│   │   ├── page.tsx             # Home page ✅
│   │   ├── providers.tsx        # Web3 providers ✅
│   │   ├── globals.css          # Global styles ✅
│   │   ├── mint/
│   │   │   └── page.tsx         # Mint NFT page (TODO)
│   │   ├── marketplace/
│   │   │   └── page.tsx         # Marketplace listings (TODO)
│   │   ├── auctions/
│   │   │   └── page.tsx         # Auctions page (TODO)
│   │   ├── nft/
│   │   │   └── [id]/page.tsx    # NFT detail page (TODO)
│   │   └── my-nfts/
│   │       └── page.tsx         # User's NFT collection (TODO)
│   ├── components/
│   │   ├── NFTCard.tsx          # NFT display component (TODO)
│   │   ├── ListingCard.tsx      # Marketplace listing (TODO)
│   │   ├── AuctionCard.tsx      # Auction display (TODO)
│   │   └── Header.tsx           # Navigation header (TODO)
│   ├── hooks/
│   │   ├── useNFTContract.ts    # NFT contract hook (TODO)
│   │   ├── useMarketplace.ts    # Marketplace hook (TODO)
│   │   └── useAuction.ts        # Auction hook (TODO)
│   ├── lib/
│   │   ├── wagmi.ts             # Wagmi configuration ✅
│   │   └── contracts.ts         # Contract ABIs & addresses ✅
│   └── utils/
│       ├── format.ts            # Formatting utilities (TODO)
│       └── ipfs.ts              # IPFS helpers (TODO)
├── public/
│   └── placeholder.png          # Placeholder images
├── package.json                 # Dependencies ✅
├── next.config.js               # Next.js config ✅
├── tailwind.config.js           # Tailwind config ✅
├── tsconfig.json                # TypeScript config ✅
└── README.md                    # This file ✅
```

## ✅ Completed Components

### 1. Core Configuration
- [x] Next.js 14 setup
- [x] TypeScript configuration
- [x] Tailwind CSS setup
- [x] RainbowKit & Wagmi integration
- [x] Contract ABIs and addresses
- [x] Global styling
- [x] Home page with navigation

### 2. Web3 Integration
- [x] Wallet connection (RainbowKit)
- [x] Multi-chain support (Sepolia, Mumbai, Hardhat)
- [x] Contract configuration
- [x] Toast notifications

## 🚧 To Be Implemented

### Pages to Create

#### 1. Mint NFT Page (`/mint`)
Create `src/app/mint/page.tsx`:

```typescript
'use client';

import { useState } from 'react';
import { useAccount, useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { parseEther } from 'viem';
import { NFT_COLLECTION_ABI, CONTRACTS } from '@/lib/contracts';
import toast from 'react-hot-toast';

export default function MintPage() {
  const { address, chain } = useAccount();
  const [tokenURI, setTokenURI] = useState('');
  const [royaltyFee, setRoyaltyFee] = useState('250'); // 2.5%

  const { writeContract, data: hash } = useWriteContract();

  const { isLoading: isConfirming } = useWaitForTransactionReceipt({
    hash,
  });

  const handleMint = async () => {
    if (!address || !chain) {
      toast.error('Please connect your wallet');
      return;
    }

    try {
      const contractAddress = CONTRACTS[chain.name.toLowerCase()]?.NFTCollection;

      writeContract({
        address: contractAddress as `0x${string}`,
        abi: NFT_COLLECTION_ABI,
        functionName: 'mintNFT',
        args: [address, tokenURI, address, BigInt(royaltyFee)],
        value: parseEther('0.01'),
      });

      toast.success('Minting NFT...');
    } catch (error) {
      toast.error('Failed to mint NFT');
      console.error(error);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold mb-8">Mint Your NFT</h1>

      <div className="max-w-2xl card">
        <div className="mb-6">
          <label className="label">Token URI (IPFS URL)</label>
          <input
            type="text"
            className="input"
            placeholder="ipfs://QmYourHash/metadata.json"
            value={tokenURI}
            onChange={(e) => setTokenURI(e.target.value)}
          />
        </div>

        <div className="mb-6">
          <label className="label">Royalty Fee (basis points, 250 = 2.5%)</label>
          <input
            type="number"
            className="input"
            value={royaltyFee}
            onChange={(e) => setRoyaltyFee(e.target.value)}
          />
        </div>

        <button
          onClick={handleMint}
          disabled={!tokenURI || isConfirming}
          className="btn-primary w-full"
        >
          {isConfirming ? 'Minting...' : 'Mint NFT (0.01 ETH)'}
        </button>
      </div>
    </div>
  );
}
```

#### 2. Marketplace Page (`/marketplace`)
Create `src/app/marketplace/page.tsx`:

```typescript
'use client';

import { useState, useEffect } from 'react';
import { useAccount, useReadContract } from 'wagmi';
import { MARKETPLACE_ABI, CONTRACTS } from '@/lib/contracts';
// Import ListingCard component

export default function MarketplacePage() {
  const { chain } = useAccount();
  const [listings, setListings] = useState([]);

  // Fetch active listings
  // Display in grid
  // Allow buying NFTs

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold mb-8">Marketplace</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {/* Map through listings */}
        {/* <ListingCard key={listing.id} listing={listing} /> */}
      </div>
    </div>
  );
}
```

#### 3. Auctions Page (`/auctions`)
Similar structure to marketplace, but for auctions

#### 4. NFT Detail Page (`/nft/[id]`)
Show NFT details, make offers, list for sale, create auction

### Components to Create

#### NFTCard Component
`src/components/NFTCard.tsx`:

```typescript
import Image from 'next/image';
import Link from 'next/link';

interface NFTCardProps {
  tokenId: string;
  tokenURI: string;
  owner: string;
  price?: string;
}

export function NFTCard({ tokenId, tokenURI, owner, price }: NFTCardProps) {
  return (
    <Link href={`/nft/${tokenId}`} className="card hover:border-primary-500 transition-all">
      <div className="aspect-square bg-gray-800 rounded-lg mb-4 overflow-hidden">
        {/* Fetch and display image from tokenURI */}
        <Image
          src="/placeholder.png"
          alt={`NFT #${tokenId}`}
          width={300}
          height={300}
          className="w-full h-full object-cover"
        />
      </div>

      <h3 className="font-semibold mb-2">NFT #{tokenId}</h3>

      {price && (
        <div className="flex items-center justify-between">
          <span className="text-gray-400 text-sm">Price</span>
          <span className="font-bold">{price} ETH</span>
        </div>
      )}

      <div className="text-xs text-gray-500 mt-2 truncate">
        Owner: {owner}
      </div>
    </Link>
  );
}
```

### Custom Hooks

#### useNFTContract Hook
`src/hooks/useNFTContract.ts`:

```typescript
import { useAccount, useReadContract, useWriteContract } from 'wagmi';
import { NFT_COLLECTION_ABI, CONTRACTS } from '@/lib/contracts';

export function useNFTContract() {
  const { chain } = useAccount();

  const contractAddress = chain
    ? CONTRACTS[chain.name.toLowerCase()]?.NFTCollection
    : undefined;

  const { data: totalSupply } = useReadContract({
    address: contractAddress as `0x${string}`,
    abi: NFT_COLLECTION_ABI,
    functionName: 'totalSupply',
  });

  const { data: maxSupply } = useReadContract({
    address: contractAddress as `0x${string}`,
    abi: NFT_COLLECTION_ABI,
    functionName: 'maxSupply',
  });

  const { writeContract: mint } = useWriteContract();

  return {
    totalSupply,
    maxSupply,
    mint,
    contractAddress,
  };
}
```

### Utility Functions

#### IPFS Utilities
`src/utils/ipfs.ts`:

```typescript
export async function uploadToIPFS(file: File): Promise<string> {
  // Implement IPFS upload using Pinata or NFT.Storage
  // Return ipfs:// URL
}

export async function fetchFromIPFS(uri: string): Promise<any> {
  // Convert ipfs:// to https://
  // Fetch and return JSON metadata
  const httpUrl = uri.replace('ipfs://', 'https://ipfs.io/ipfs/');
  const response = await fetch(httpUrl);
  return response.json();
}
```

#### Format Utilities
`src/utils/format.ts`:

```typescript
import { formatEther } from 'viem';

export function formatAddress(address: string): string {
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

export function formatPrice(wei: bigint): string {
  return formatEther(wei);
}

export function formatTimeRemaining(endTime: number): string {
  const now = Math.floor(Date.now() / 1000);
  const remaining = endTime - now;

  if (remaining <= 0) return 'Ended';

  const hours = Math.floor(remaining / 3600);
  const minutes = Math.floor((remaining % 3600) / 60);

  return `${hours}h ${minutes}m`;
}
```

## 🎨 Design System

### Colors
- Primary: Blue gradient (`text-primary-500`)
- Background: Dark (`bg-gray-950`, `bg-gray-900`)
- Cards: `bg-gray-900` with `border-gray-800`
- Text: `text-gray-100` (main), `text-gray-400` (secondary)

### Components
- **Buttons**: `.btn-primary`, `.btn-secondary`
- **Cards**: `.card`
- **Inputs**: `.input`
- **Labels**: `.label`

## 📦 Building for Production

```bash
# Build the app
npm run build

# Start production server
npm start

# Or deploy to Vercel
npx vercel
```

## 🔗 Integration with Smart Contracts

### After Deploying Contracts

1. Update `.env.local` with deployed contract addresses
2. Verify the ABIs in `src/lib/contracts.ts` match your deployed contracts
3. Test all functionality on testnet before mainnet

### Testing Checklist

- [ ] Connect wallet (MetaMask)
- [ ] Mint NFT
- [ ] Approve marketplace
- [ ] Create listing
- [ ] Buy NFT
- [ ] Make offer
- [ ] Accept offer
- [ ] Create English auction
- [ ] Place bid
- [ ] Create Dutch auction
- [ ] Buy from Dutch auction

## 🚀 Deployment

### Vercel (Recommended)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Set environment variables in Vercel dashboard
```

### Manual Deployment

```bash
npm run build
npm start
```

## 📚 Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [RainbowKit Docs](https://www.rainbowkit.com/docs/introduction)
- [Wagmi Documentation](https://wagmi.sh/)
- [TailwindCSS Docs](https://tailwindcss.com/docs)
- [Ethers.js v6 Docs](https://docs.ethers.org/v6/)

## 🎯 Next Steps

1. **Implement remaining pages**: Mint, Marketplace, Auctions, My NFTs, NFT Detail
2. **Create reusable components**: NFTCard, ListingCard, AuctionCard
3. **Add custom hooks**: useNFTContract, useMarketplace, useAuction
4. **Implement IPFS integration**: For uploading and fetching metadata
5. **Add loading states**: Skeleton screens while fetching data
6. **Error handling**: User-friendly error messages
7. **Responsive design**: Mobile-first approach
8. **Testing**: Test on testnets thoroughly

## 💡 Tips

- Use React Query (TanStack Query) for caching blockchain data
- Implement optimistic updates for better UX
- Add loading skeletons for better perceived performance
- Use toast notifications for transaction updates
- Implement proper error boundaries
- Add analytics (optional)

---

**Built by Paritosh Dwivedi** | [GitHub](https://github.com/pdwi2020) | [LinkedIn](https://linkedin.com/in/paritosh-dwivedi-792120308)
