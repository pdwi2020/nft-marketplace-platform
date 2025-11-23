'use client';

import { useState, useEffect } from 'react';
import { useAccount } from 'wagmi';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { useNFTContract } from '@/hooks/useNFTContract';
import { formatPrice } from '@/utils/format';
import { isValidIPFSUri } from '@/utils/ipfs';
import toast from 'react-hot-toast';
import Link from 'next/link';

export default function MintPage() {
  const { address, isConnected } = useAccount();
  const {
    totalSupply,
    maxSupply,
    mintPrice,
    mintNFT,
    isPending,
    isConfirming,
    isSuccess,
  } = useNFTContract();

  const [tokenURI, setTokenURI] = useState('');
  const [royaltyFee, setRoyaltyFee] = useState('250'); // 2.5%
  const [mintCount, setMintCount] = useState(1);

  // Reset form after successful mint
  useEffect(() => {
    if (isSuccess) {
      toast.success('NFT minted successfully!');
      setTokenURI('');
      setRoyaltyFee('250');
    }
  }, [isSuccess]);

  const handleMint = async () => {
    if (!isConnected) {
      toast.error('Please connect your wallet');
      return;
    }

    if (!tokenURI) {
      toast.error('Please enter a token URI');
      return;
    }

    if (!isValidIPFSUri(tokenURI)) {
      toast.error('Please enter a valid IPFS URI');
      return;
    }

    const royalty = parseInt(royaltyFee);
    if (royalty < 0 || royalty > 1000) {
      toast.error('Royalty must be between 0% and 10%');
      return;
    }

    await mintNFT(tokenURI, royalty);
  };

  const progress = totalSupply && maxSupply
    ? (Number(totalSupply) / Number(maxSupply)) * 100
    : 0;

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="border-b border-gray-800 bg-gray-900/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="text-2xl font-bold text-primary-500">
              NFT Marketplace
            </Link>
            <nav className="hidden md:flex items-center space-x-6">
              <Link href="/mint" className="text-primary-500">
                Mint NFT
              </Link>
              <Link href="/marketplace" className="hover:text-primary-500 transition-colors">
                Marketplace
              </Link>
              <Link href="/auctions" className="hover:text-primary-500 transition-colors">
                Auctions
              </Link>
            </nav>
            <ConnectButton />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          {/* Page Header */}
          <div className="mb-12 text-center">
            <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-primary-400 to-purple-500 bg-clip-text text-transparent">
              Mint Your NFT
            </h1>
            <p className="text-gray-400 text-lg">
              Create your unique digital collectible with built-in royalties
            </p>
          </div>

          {/* Collection Stats */}
          {totalSupply !== undefined && maxSupply !== undefined && (
            <div className="card mb-8">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-lg font-semibold">Collection Progress</h3>
                  <p className="text-gray-400 text-sm">
                    {totalSupply.toString()} / {maxSupply.toString()} minted
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-primary-500">{progress.toFixed(1)}%</p>
                  <p className="text-gray-400 text-sm">Complete</p>
                </div>
              </div>
              <div className="w-full bg-gray-800 rounded-full h-3">
                <div
                  className="bg-gradient-to-r from-primary-500 to-purple-500 h-3 rounded-full transition-all duration-500"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}

          {/* Mint Form */}
          <div className="card">
            <h2 className="text-2xl font-bold mb-6">NFT Details</h2>

            {/* Token URI Input */}
            <div className="mb-6">
              <label className="label">
                Token URI (IPFS URL) *
              </label>
              <input
                type="text"
                className="input"
                placeholder="ipfs://QmYourHash/metadata.json"
                value={tokenURI}
                onChange={(e) => setTokenURI(e.target.value)}
                disabled={isPending || isConfirming}
              />
              <p className="text-sm text-gray-500 mt-2">
                Upload your NFT metadata to IPFS and paste the URI here. Must include name, description, and image.
              </p>
              {tokenURI && !isValidIPFSUri(tokenURI) && (
                <p className="text-sm text-red-500 mt-1">
                  Please enter a valid IPFS URI (starts with ipfs:// or Qm)
                </p>
              )}
            </div>

            {/* Royalty Fee Input */}
            <div className="mb-6">
              <label className="label">
                Creator Royalty (basis points)
              </label>
              <div className="flex items-center gap-4">
                <input
                  type="number"
                  className="input"
                  placeholder="250"
                  value={royaltyFee}
                  onChange={(e) => setRoyaltyFee(e.target.value)}
                  min="0"
                  max="1000"
                  disabled={isPending || isConfirming}
                />
                <span className="text-gray-400 whitespace-nowrap">
                  = {(parseInt(royaltyFee || '0') / 100).toFixed(2)}%
                </span>
              </div>
              <p className="text-sm text-gray-500 mt-2">
                Royalty you'll earn on all secondary sales. 250 = 2.5%, max 1000 (10%)
              </p>
            </div>

            {/* Mint Price Display */}
            {mintPrice && (
              <div className="bg-gray-800/50 rounded-lg p-4 mb-6">
                <div className="flex items-center justify-between">
                  <span className="text-gray-400">Mint Price:</span>
                  <span className="text-2xl font-bold text-primary-500">
                    {formatPrice(mintPrice)} ETH
                  </span>
                </div>
              </div>
            )}

            {/* Connect Wallet or Mint Button */}
            {!isConnected ? (
              <div className="text-center py-8">
                <p className="text-gray-400 mb-4">Connect your wallet to mint NFTs</p>
                <ConnectButton />
              </div>
            ) : (
              <button
                onClick={handleMint}
                disabled={!tokenURI || isPending || isConfirming || !isValidIPFSUri(tokenURI)}
                className="btn-primary w-full text-lg py-3"
              >
                {isPending && 'Preparing transaction...'}
                {isConfirming && 'Minting NFT... ⏳'}
                {!isPending && !isConfirming && `Mint NFT (${mintPrice ? formatPrice(mintPrice) : '0.01'} ETH)`}
              </button>
            )}

            {/* Transaction Status */}
            {(isPending || isConfirming) && (
              <div className="mt-4 p-4 bg-blue-500/10 border border-blue-500/20 rounded-lg">
                <p className="text-blue-400 text-sm text-center">
                  {isPending && '⏳ Waiting for wallet confirmation...'}
                  {isConfirming && '⏳ Transaction confirming on blockchain...'}
                </p>
              </div>
            )}
          </div>

          {/* Info Cards */}
          <div className="grid md:grid-cols-2 gap-6 mt-8">
            <div className="card">
              <h3 className="font-semibold mb-2 flex items-center gap-2">
                <span>💡</span>
                How to Create Metadata
              </h3>
              <p className="text-sm text-gray-400">
                1. Upload your image to IPFS<br />
                2. Create metadata.json with name, description, image<br />
                3. Upload metadata to IPFS<br />
                4. Use the IPFS URI here
              </p>
            </div>

            <div className="card">
              <h3 className="font-semibold mb-2 flex items-center gap-2">
                <span>🔒</span>
                What Happens Next
              </h3>
              <p className="text-sm text-gray-400">
                After minting, your NFT will appear in "My NFTs".<br />
                You can then list it for sale, create auctions,<br />
                or receive offers from collectors.
              </p>
            </div>
          </div>

          {/* IPFS Resources */}
          <div className="card mt-8 bg-gradient-to-r from-primary-500/10 to-purple-500/10 border-primary-500/20">
            <h3 className="font-semibold mb-3">📚 IPFS Upload Tools</h3>
            <div className="grid md:grid-cols-3 gap-4 text-sm">
              <a
                href="https://www.pinata.cloud/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary-400 hover:text-primary-300 transition-colors"
              >
                → Pinata.cloud
              </a>
              <a
                href="https://nft.storage/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary-400 hover:text-primary-300 transition-colors"
              >
                → NFT.Storage
              </a>
              <a
                href="https://web3.storage/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary-400 hover:text-primary-300 transition-colors"
              >
                → Web3.Storage
              </a>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
