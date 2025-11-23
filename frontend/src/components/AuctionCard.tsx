import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { formatAddress, formatPrice, formatTimeRemaining } from '@/utils/format';
import { fetchNFTMetadata, ipfsToHttp } from '@/utils/ipfs';

interface AuctionCardProps {
  auction: {
    auctionId: bigint;
    seller: string;
    nftContract: string;
    tokenId: bigint;
    startPrice: bigint;
    endPrice?: bigint;
    currentBid?: bigint;
    highestBidder?: string;
    endTime: number;
    isEnglish: boolean;
    settled: boolean;
    tokenURI?: string;
  };
}

export function AuctionCard({ auction }: AuctionCardProps) {
  const [metadata, setMetadata] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState<string>('');
  const [currentPrice, setCurrentPrice] = useState<bigint>(auction.startPrice);

  // Fetch metadata
  useEffect(() => {
    if (auction.tokenURI) {
      fetchNFTMetadata(auction.tokenURI)
        .then((data) => {
          setMetadata(data);
          setLoading(false);
        })
        .catch((err) => {
          console.error('Failed to fetch metadata:', err);
          setError(true);
          setLoading(false);
        });
    } else {
      setLoading(false);
    }
  }, [auction.tokenURI]);

  // Update time remaining and Dutch auction price
  useEffect(() => {
    const updateAuction = () => {
      const remaining = formatTimeRemaining(auction.endTime);
      setTimeRemaining(remaining);

      // Calculate current Dutch auction price
      if (!auction.isEnglish && auction.endPrice) {
        const now = Math.floor(Date.now() / 1000);
        const endTime = auction.endTime;

        if (now >= endTime) {
          setCurrentPrice(auction.endPrice);
        } else {
          // Calculate price decrease per second
          const duration = endTime - (endTime - 86400); // Assuming 24h duration
          const elapsed = now - (endTime - duration);
          const priceRange = auction.startPrice - auction.endPrice;
          const priceDecrease = (priceRange * BigInt(elapsed)) / BigInt(duration);

          const newPrice = auction.startPrice - priceDecrease;
          setCurrentPrice(newPrice > auction.endPrice ? newPrice : auction.endPrice);
        }
      }
    };

    updateAuction();
    const interval = setInterval(updateAuction, 1000);
    return () => clearInterval(interval);
  }, [auction]);

  const imageUrl = metadata?.imageUrl || metadata?.image
    ? ipfsToHttp(metadata.imageUrl || metadata.image)
    : '/placeholder.png';

  const nftName = metadata?.name || `NFT #${auction.tokenId.toString()}`;
  const isActive = timeRemaining !== 'Ended';

  return (
    <Link
      href={`/nft/${auction.nftContract}/${auction.tokenId.toString()}`}
      className="card hover:border-primary-500 transition-all duration-300 group cursor-pointer"
    >
      {/* NFT Image */}
      <div className="aspect-square bg-gray-800 rounded-lg mb-4 overflow-hidden relative">
        {loading ? (
          <div className="w-full h-full flex items-center justify-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
          </div>
        ) : error ? (
          <div className="w-full h-full flex items-center justify-center text-gray-500">
            <span>Failed to load</span>
          </div>
        ) : (
          <Image
            src={imageUrl}
            alt={nftName}
            width={400}
            height={400}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            onError={() => setError(true)}
          />
        )}

        {/* Auction Type Badge */}
        <div className={`absolute top-2 left-2 ${
          auction.isEnglish ? 'bg-blue-500' : 'bg-purple-500'
        } text-white text-xs px-2 py-1 rounded-full`}>
          {auction.isEnglish ? 'English' : 'Dutch'}
        </div>

        {/* Status Badge */}
        <div className={`absolute top-2 right-2 ${
          isActive ? 'bg-green-500' : 'bg-gray-500'
        } text-white text-xs px-2 py-1 rounded-full`}>
          {isActive ? 'Live' : 'Ended'}
        </div>
      </div>

      {/* NFT Info */}
      <div>
        <h3 className="font-semibold text-lg mb-1 group-hover:text-primary-500 transition-colors truncate">
          {nftName}
        </h3>

        {/* Current Price / Bid */}
        <div className="mb-3">
          <span className="text-gray-400 text-sm block mb-1">
            {auction.isEnglish ? 'Current Bid' : 'Current Price'}
          </span>
          <span className="font-bold text-2xl text-primary-500">
            {formatPrice(auction.isEnglish ? (auction.currentBid || auction.startPrice) : currentPrice)} ETH
          </span>
        </div>

        {/* Time Remaining */}
        <div className="flex items-center justify-between mb-2 pb-2 border-b border-gray-800">
          <span className="text-gray-400 text-sm">Time Left</span>
          <span className={`font-semibold ${
            timeRemaining === 'Ended' ? 'text-gray-500' : 'text-white'
          }`}>
            {timeRemaining}
          </span>
        </div>

        {/* Highest Bidder (English) or Price Range (Dutch) */}
        {auction.isEnglish ? (
          auction.highestBidder && auction.highestBidder !== '0x0000000000000000000000000000000000000000' ? (
            <div className="text-xs text-gray-500 truncate">
              Highest: {formatAddress(auction.highestBidder)}
            </div>
          ) : (
            <div className="text-xs text-gray-500">
              No bids yet - Reserve: {formatPrice(auction.startPrice)} ETH
            </div>
          )
        ) : (
          <div className="text-xs text-gray-500">
            {formatPrice(auction.startPrice)} ETH → {formatPrice(auction.endPrice || 0n)} ETH
          </div>
        )}

        {/* Seller */}
        <div className="text-xs text-gray-500 truncate mt-1">
          Seller: {formatAddress(auction.seller)}
        </div>
      </div>
    </Link>
  );
}
