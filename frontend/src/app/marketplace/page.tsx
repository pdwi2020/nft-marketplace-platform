'use client';

import { useState, useEffect } from 'react';
import { useAccount } from 'wagmi';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { useMarketplace } from '@/hooks/useMarketplace';
import { NFTCard, NFTCardSkeleton } from '@/components/NFTCard';
import Link from 'next/link';

type SortOption = 'newest' | 'oldest' | 'price-low' | 'price-high';
type FilterOption = 'all' | 'my-listings';

export default function MarketplacePage() {
  const { address, isConnected } = useAccount();
  const { listings, isLoading } = useMarketplace();

  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [filterBy, setFilterBy] = useState<FilterOption>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Filter listings
  const filteredListings = listings?.filter((listing) => {
    // Filter by ownership
    if (filterBy === 'my-listings' && listing.seller.toLowerCase() !== address?.toLowerCase()) {
      return false;
    }

    // Filter by search query (could search by token ID or contract address)
    if (searchQuery && !listing.tokenId.toString().includes(searchQuery)) {
      return false;
    }

    return true;
  });

  // Sort listings
  const sortedListings = [...(filteredListings || [])].sort((a, b) => {
    switch (sortBy) {
      case 'newest':
        return Number(b.listingId) - Number(a.listingId);
      case 'oldest':
        return Number(a.listingId) - Number(b.listingId);
      case 'price-low':
        return Number(a.price) - Number(b.price);
      case 'price-high':
        return Number(b.price) - Number(a.price);
      default:
        return 0;
    }
  });

  const activeCount = listings?.length || 0;
  const myListingsCount = listings?.filter(
    (l) => l.seller.toLowerCase() === address?.toLowerCase()
  ).length || 0;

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
              <Link href="/marketplace" className="text-primary-500">
                Marketplace
              </Link>
              <Link href="/auctions" className="hover:text-primary-500 transition-colors">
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
            Marketplace
          </h1>
          <p className="text-gray-400 text-lg">
            Discover and collect unique digital assets
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="card text-center">
            <p className="text-3xl font-bold text-primary-500">{activeCount}</p>
            <p className="text-gray-400 text-sm">Active Listings</p>
          </div>
          <div className="card text-center">
            <p className="text-3xl font-bold text-purple-500">{myListingsCount}</p>
            <p className="text-gray-400 text-sm">My Listings</p>
          </div>
          <div className="card text-center">
            <p className="text-3xl font-bold text-green-500">2.5%</p>
            <p className="text-gray-400 text-sm">Platform Fee</p>
          </div>
          <div className="card text-center">
            <p className="text-3xl font-bold text-blue-500">0-10%</p>
            <p className="text-gray-400 text-sm">Creator Royalty</p>
          </div>
        </div>

        {/* Filters and Search */}
        <div className="card mb-8">
          <div className="grid md:grid-cols-3 gap-4">
            {/* Search */}
            <div>
              <label className="label text-sm">Search by Token ID</label>
              <input
                type="text"
                className="input"
                placeholder="Search token ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            {/* Sort */}
            <div>
              <label className="label text-sm">Sort By</label>
              <select
                className="input"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
              </select>
            </div>

            {/* Filter */}
            <div>
              <label className="label text-sm">Filter</label>
              <select
                className="input"
                value={filterBy}
                onChange={(e) => setFilterBy(e.target.value as FilterOption)}
                disabled={!isConnected}
              >
                <option value="all">All Listings</option>
                <option value="my-listings">My Listings Only</option>
              </select>
            </div>
          </div>
        </div>

        {/* Listings Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <NFTCardSkeleton key={i} />
            ))}
          </div>
        ) : sortedListings.length === 0 ? (
          <div className="card text-center py-16">
            <p className="text-gray-400 text-lg mb-4">
              {searchQuery || filterBy !== 'all'
                ? 'No listings found matching your filters'
                : 'No active listings yet'}
            </p>
            {!searchQuery && filterBy === 'all' && (
              <Link href="/mint" className="btn-primary inline-block">
                Mint Your First NFT
              </Link>
            )}
          </div>
        ) : (
          <>
            {/* Results Count */}
            <div className="mb-4 text-gray-400">
              Showing {sortedListings.length} {sortedListings.length === 1 ? 'listing' : 'listings'}
            </div>

            {/* NFT Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {sortedListings.map((listing) => (
                <NFTCard
                  key={listing.listingId.toString()}
                  tokenId={listing.tokenId}
                  nftContract={listing.nftContract}
                  owner={listing.seller}
                  price={listing.price}
                  listingId={listing.listingId}
                  showOwner={true}
                  showPrice={true}
                />
              ))}
            </div>
          </>
        )}

        {/* Info Section */}
        <div className="grid md:grid-cols-3 gap-6 mt-12">
          <div className="card">
            <h3 className="font-semibold mb-2 flex items-center gap-2">
              <span>🛍️</span>
              How to Buy
            </h3>
            <p className="text-sm text-gray-400">
              Click on any NFT to view details. Connect your wallet and click "Buy Now" to purchase. Platform fee and creator royalties are included in the price.
            </p>
          </div>

          <div className="card">
            <h3 className="font-semibold mb-2 flex items-center gap-2">
              <span>💰</span>
              Make Offers
            </h3>
            <p className="text-sm text-gray-400">
              Don't like the listed price? Make an offer! The seller can accept, counter, or decline. Offers expire after 7 days.
            </p>
          </div>

          <div className="card">
            <h3 className="font-semibold mb-2 flex items-center gap-2">
              <span>🎨</span>
              Sell Your NFTs
            </h3>
            <p className="text-sm text-gray-400">
              Own an NFT? List it for sale with your desired price. You can cancel anytime before it's sold. Manage listings in "My NFTs".
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
