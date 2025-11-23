'use client';

import { useState } from 'react';
import { useAccount } from 'wagmi';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { useReadContract } from 'wagmi';
import { NFT_COLLECTION_ABI, CONTRACTS } from '@/lib/contracts';
import { NFTCard, NFTCardSkeleton } from '@/components/NFTCard';
import { useMarketplace } from '@/hooks/useMarketplace';
import Link from 'next/link';

type TabType = 'owned' | 'listed' | 'offers';

export default function MyNFTsPage() {
  const { address, isConnected, chain } = useAccount();
  const { listings, offers } = useMarketplace();

  const [activeTab, setActiveTab] = useState<TabType>('owned');

  const contractAddress = chain?.id
    ? CONTRACTS[chain.id as keyof typeof CONTRACTS]?.NFTCollection
    : undefined;

  // Fetch user's NFT balance
  const { data: balance, isLoading: balanceLoading } = useReadContract({
    address: contractAddress as `0x${string}`,
    abi: NFT_COLLECTION_ABI,
    functionName: 'balanceOf',
    args: address ? [address] : undefined,
    query: {
      enabled: !!address && !!contractAddress,
    },
  });

  // Filter user's listings
  const myListings = listings?.filter(
    (listing) => listing.seller.toLowerCase() === address?.toLowerCase()
  ) || [];

  // Filter offers received on user's NFTs
  const receivedOffers = offers?.filter(
    (offer) => {
      // In a real implementation, you'd check if the NFT owner matches the user
      // This is a simplified version
      return true;
    }
  ) || [];

  const ownedCount = Number(balance || 0);
  const listedCount = myListings.length;
  const offersCount = receivedOffers.length;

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
              <Link href="/auctions" className="hover:text-primary-500 transition-colors">
                Auctions
              </Link>
              <Link href="/my-nfts" className="text-primary-500">
                My NFTs
              </Link>
            </nav>
            <ConnectButton />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-12">
        {!isConnected ? (
          <div className="text-center py-20">
            <h1 className="text-4xl font-bold mb-4">My NFT Collection</h1>
            <p className="text-gray-400 mb-8">
              Connect your wallet to view and manage your NFTs
            </p>
            <ConnectButton />
          </div>
        ) : (
          <>
            {/* Page Header */}
            <div className="mb-12">
              <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-primary-400 to-purple-500 bg-clip-text text-transparent">
                My NFTs
              </h1>
              <p className="text-gray-400 text-lg">
                Manage your collection, listings, and offers
              </p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-4 mb-8">
              <div className="card text-center">
                <p className="text-3xl font-bold text-primary-500">{ownedCount}</p>
                <p className="text-gray-400 text-sm">NFTs Owned</p>
              </div>
              <div className="card text-center">
                <p className="text-3xl font-bold text-green-500">{listedCount}</p>
                <p className="text-gray-400 text-sm">Active Listings</p>
              </div>
              <div className="card text-center">
                <p className="text-3xl font-bold text-blue-500">{offersCount}</p>
                <p className="text-gray-400 text-sm">Offers Received</p>
              </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-4 mb-8 border-b border-gray-800">
              <button
                onClick={() => setActiveTab('owned')}
                className={`pb-3 px-4 font-semibold transition-colors relative ${
                  activeTab === 'owned'
                    ? 'text-primary-500'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                Owned ({ownedCount})
                {activeTab === 'owned' && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary-500"></div>
                )}
              </button>
              <button
                onClick={() => setActiveTab('listed')}
                className={`pb-3 px-4 font-semibold transition-colors relative ${
                  activeTab === 'listed'
                    ? 'text-primary-500'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                Listed ({listedCount})
                {activeTab === 'listed' && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary-500"></div>
                )}
              </button>
              <button
                onClick={() => setActiveTab('offers')}
                className={`pb-3 px-4 font-semibold transition-colors relative ${
                  activeTab === 'offers'
                    ? 'text-primary-500'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                Offers ({offersCount})
                {activeTab === 'offers' && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary-500"></div>
                )}
              </button>
            </div>

            {/* Tab Content */}
            {activeTab === 'owned' && (
              <div>
                {balanceLoading ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {[...Array(4)].map((_, i) => (
                      <NFTCardSkeleton key={i} />
                    ))}
                  </div>
                ) : ownedCount === 0 ? (
                  <div className="card text-center py-16">
                    <p className="text-gray-400 text-lg mb-2">You don't own any NFTs yet</p>
                    <p className="text-gray-500 text-sm mb-6">
                      Mint your first NFT or buy from the marketplace
                    </p>
                    <div className="flex gap-4 justify-center">
                      <Link href="/mint" className="btn-primary">
                        Mint NFT
                      </Link>
                      <Link href="/marketplace" className="btn-secondary">
                        Browse Marketplace
                      </Link>
                    </div>
                  </div>
                ) : (
                  <div>
                    <p className="text-gray-400 mb-4">
                      Showing {ownedCount} {ownedCount === 1 ? 'NFT' : 'NFTs'}
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                      {/* In a real implementation, you'd fetch and display each NFT */}
                      {/* This is a placeholder */}
                      <div className="card text-center py-8">
                        <p className="text-gray-500 text-sm">
                          NFT display requires token enumeration
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'listed' && (
              <div>
                {listedCount === 0 ? (
                  <div className="card text-center py-16">
                    <p className="text-gray-400 text-lg mb-2">No active listings</p>
                    <p className="text-gray-500 text-sm mb-6">
                      List your NFTs for sale to start earning
                    </p>
                    {ownedCount > 0 && (
                      <button
                        onClick={() => setActiveTab('owned')}
                        className="btn-primary"
                      >
                        View My NFTs
                      </button>
                    )}
                  </div>
                ) : (
                  <div>
                    <p className="text-gray-400 mb-4">
                      {listedCount} active {listedCount === 1 ? 'listing' : 'listings'}
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                      {myListings.map((listing) => (
                        <div key={listing.listingId.toString()} className="relative">
                          <NFTCard
                            tokenId={listing.tokenId}
                            nftContract={listing.nftContract}
                            owner={listing.seller}
                            price={listing.price}
                            listingId={listing.listingId}
                            showOwner={false}
                            showPrice={true}
                          />
                          <button className="btn-secondary w-full mt-2 text-sm">
                            Cancel Listing
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'offers' && (
              <div>
                {offersCount === 0 ? (
                  <div className="card text-center py-16">
                    <p className="text-gray-400 text-lg mb-2">No offers received</p>
                    <p className="text-gray-500 text-sm">
                      When collectors make offers on your NFTs, they'll appear here
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {receivedOffers.map((offer, index) => (
                      <div key={index} className="card">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-semibold mb-1">
                              Offer on NFT #{offer.tokenId?.toString() || 'N/A'}
                            </p>
                            <p className="text-sm text-gray-400">
                              From: {offer.offerer ? formatAddress(offer.offerer) : 'Unknown'}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-2xl font-bold text-primary-500">
                              {offer.price ? formatPrice(offer.price) : '0'} ETH
                            </p>
                            <div className="flex gap-2 mt-2">
                              <button className="btn-primary text-sm px-4 py-1">
                                Accept
                              </button>
                              <button className="btn-secondary text-sm px-4 py-1">
                                Decline
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Quick Actions */}
            <div className="grid md:grid-cols-3 gap-6 mt-12">
              <Link href="/mint" className="card hover:border-primary-500 transition-colors cursor-pointer">
                <h3 className="font-semibold mb-2 flex items-center gap-2">
                  <span>🎨</span>
                  Mint New NFT
                </h3>
                <p className="text-sm text-gray-400">
                  Create a new NFT with custom metadata and royalties
                </p>
              </Link>

              <Link href="/marketplace" className="card hover:border-primary-500 transition-colors cursor-pointer">
                <h3 className="font-semibold mb-2 flex items-center gap-2">
                  <span>🛒</span>
                  Browse Marketplace
                </h3>
                <p className="text-sm text-gray-400">
                  Discover and buy NFTs from other collectors
                </p>
              </Link>

              <Link href="/auctions" className="card hover:border-primary-500 transition-colors cursor-pointer">
                <h3 className="font-semibold mb-2 flex items-center gap-2">
                  <span>⚡</span>
                  Join Auctions
                </h3>
                <p className="text-sm text-gray-400">
                  Bid on English auctions or snipe Dutch auctions
                </p>
              </Link>
            </div>
          </>
        )}
      </main>
    </div>
  );
}

function formatAddress(address: string): string {
  if (!address) return '';
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

function formatPrice(wei: bigint): string {
  return (Number(wei) / 1e18).toFixed(4);
}
