'use client';

import { useState } from 'react';
import { useAccount } from 'wagmi';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { useReadContract } from 'wagmi';
import { AUCTION_HOUSE_ABI, CONTRACTS } from '@/lib/contracts';
import { NFTCardSkeleton } from '@/components/NFTCard';
import { AuctionCard } from '@/components/AuctionCard';
import Link from 'next/link';

type AuctionType = 'all' | 'english' | 'dutch';
type AuctionStatus = 'all' | 'active' | 'ended';

export default function AuctionsPage() {
  const { address, isConnected, chain } = useAccount();

  const [auctionType, setAuctionType] = useState<AuctionType>('all');
  const [statusFilter, setStatusFilter] = useState<AuctionStatus>('active');

  const contractAddress = chain?.id
    ? CONTRACTS[chain.id as keyof typeof CONTRACTS]?.AuctionHouse
    : undefined;

  // Fetch auction count (in real implementation)
  const { data: auctionCount } = useReadContract({
    address: contractAddress as `0x${string}`,
    abi: AUCTION_HOUSE_ABI,
    functionName: 'nextAuctionId',
    query: {
      enabled: !!contractAddress,
    },
  });

  // In a real implementation, you'd fetch all auctions
  // For now, we'll show a placeholder
  const auctions: any[] = [];
  const isLoading = false;

  const filteredAuctions = auctions.filter((auction) => {
    // Filter by type
    if (auctionType === 'english' && !auction.isEnglish) return false;
    if (auctionType === 'dutch' && auction.isEnglish) return false;

    // Filter by status
    const now = Math.floor(Date.now() / 1000);
    const isActive = auction.endTime > now;
    if (statusFilter === 'active' && !isActive) return false;
    if (statusFilter === 'ended' && isActive) return false;

    return true;
  });

  const englishCount = auctions.filter((a) => a.isEnglish).length;
  const dutchCount = auctions.filter((a) => !a.isEnglish).length;
  const activeCount = auctions.filter((a) => {
    const now = Math.floor(Date.now() / 1000);
    return a.endTime > now;
  }).length;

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
              <Link href="/mint" className="hover:text-primary-500 transition-colors">
                Mint NFT
              </Link>
              <Link href="/marketplace" className="hover:text-primary-500 transition-colors">
                Marketplace
              </Link>
              <Link href="/auctions" className="text-primary-500">
                Auctions
              </Link>
              <Link href="/my-nfts" className="hover:text-primary-500 transition-colors">
                My NFTs
              </Link>
            </nav>
            <ConnectButton />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-12">
        {/* Page Header */}
        <div className="mb-12">
          <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-primary-400 to-purple-500 bg-clip-text text-transparent">
            Auctions
          </h1>
          <p className="text-gray-400 text-lg">
            Bid on NFTs or watch prices drop in real-time
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="card text-center">
            <p className="text-3xl font-bold text-primary-500">{activeCount}</p>
            <p className="text-gray-400 text-sm">Active Auctions</p>
          </div>
          <div className="card text-center">
            <p className="text-3xl font-bold text-blue-500">{englishCount}</p>
            <p className="text-gray-400 text-sm">English Auctions</p>
          </div>
          <div className="card text-center">
            <p className="text-3xl font-bold text-purple-500">{dutchCount}</p>
            <p className="text-gray-400 text-sm">Dutch Auctions</p>
          </div>
          <div className="card text-center">
            <p className="text-3xl font-bold text-green-500">{auctionCount?.toString() || '0'}</p>
            <p className="text-gray-400 text-sm">Total Created</p>
          </div>
        </div>

        {/* Filters */}
        <div className="card mb-8">
          <div className="grid md:grid-cols-2 gap-4">
            {/* Auction Type */}
            <div>
              <label className="label text-sm">Auction Type</label>
              <select
                className="input"
                value={auctionType}
                onChange={(e) => setAuctionType(e.target.value as AuctionType)}
              >
                <option value="all">All Types</option>
                <option value="english">English (Highest Bid)</option>
                <option value="dutch">Dutch (Decreasing Price)</option>
              </select>
            </div>

            {/* Status */}
            <div>
              <label className="label text-sm">Status</label>
              <select
                className="input"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as AuctionStatus)}
              >
                <option value="all">All Status</option>
                <option value="active">Active Only</option>
                <option value="ended">Ended Only</option>
              </select>
            </div>
          </div>
        </div>

        {/* Auctions Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <NFTCardSkeleton key={i} />
            ))}
          </div>
        ) : filteredAuctions.length === 0 ? (
          <div className="card text-center py-16">
            <p className="text-gray-400 text-lg mb-2">
              {auctions.length === 0
                ? 'No auctions yet'
                : 'No auctions match your filters'}
            </p>
            <p className="text-gray-500 text-sm mb-6">
              {auctions.length === 0
                ? 'Create the first auction and start bidding!'
                : 'Try changing your filter settings'}
            </p>
            {isConnected ? (
              <Link href="/my-nfts" className="btn-primary inline-block">
                Create Auction
              </Link>
            ) : (
              <ConnectButton />
            )}
          </div>
        ) : (
          <>
            {/* Results Count */}
            <div className="mb-4 text-gray-400">
              Showing {filteredAuctions.length} {filteredAuctions.length === 1 ? 'auction' : 'auctions'}
            </div>

            {/* Auctions Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredAuctions.map((auction) => (
                <AuctionCard
                  key={auction.auctionId.toString()}
                  auction={auction}
                />
              ))}
            </div>
          </>
        )}

        {/* Info Section */}
        <div className="grid md:grid-cols-2 gap-6 mt-12">
          <div className="card bg-gradient-to-r from-blue-500/10 to-purple-500/10 border-blue-500/20">
            <h3 className="font-semibold mb-3 text-lg flex items-center gap-2">
              <span>⚡</span>
              English Auctions
            </h3>
            <ul className="text-sm text-gray-400 space-y-2">
              <li>• Highest bidder wins when time expires</li>
              <li>• Each bid must exceed previous by minimum increment</li>
              <li>• Previous bidders are automatically refunded</li>
              <li>• Reserve price ensures minimum sale price</li>
              <li>• Seller receives payment after auction ends</li>
            </ul>
          </div>

          <div className="card bg-gradient-to-r from-purple-500/10 to-pink-500/10 border-purple-500/20">
            <h3 className="font-semibold mb-3 text-lg flex items-center gap-2">
              <span>📉</span>
              Dutch Auctions
            </h3>
            <ul className="text-sm text-gray-400 space-y-2">
              <li>• Price decreases over time until someone buys</li>
              <li>• First buyer wins at current price</li>
              <li>• Price drops at fixed rate per second</li>
              <li>• Ends when bought or reaches minimum price</li>
              <li>• Strategic timing is key to best value</li>
            </ul>
          </div>
        </div>

        {/* How to Participate */}
        <div className="card mt-6">
          <h3 className="font-semibold mb-4 text-lg">How to Participate</h3>
          <div className="grid md:grid-cols-3 gap-6 text-sm text-gray-400">
            <div>
              <p className="font-semibold text-white mb-2">1. Browse Auctions</p>
              <p>Find auctions that interest you. Check the current price or highest bid, time remaining, and auction type.</p>
            </div>
            <div>
              <p className="font-semibold text-white mb-2">2. Place Bid or Buy</p>
              <p>For English auctions, place a bid higher than current. For Dutch auctions, buy at current price when you're satisfied.</p>
            </div>
            <div>
              <p className="font-semibold text-white mb-2">3. Win & Collect</p>
              <p>If you win an English auction, settle it to receive the NFT. Dutch auction winners receive instantly.</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
