import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { formatAddress, formatPrice } from '@/utils/format';
import { fetchNFTMetadata, ipfsToHttp } from '@/utils/ipfs';

interface NFTCardProps {
  tokenId: string | bigint;
  tokenURI?: string;
  owner?: string;
  price?: bigint;
  listingId?: bigint;
  nftContract?: string;
  showOwner?: boolean;
  showPrice?: boolean;
}

export function NFTCard({
  tokenId,
  tokenURI,
  owner,
  price,
  listingId,
  nftContract,
  showOwner = true,
  showPrice = true,
}: NFTCardProps) {
  const [metadata, setMetadata] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (tokenURI) {
      fetchNFTMetadata(tokenURI)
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
  }, [tokenURI]);

  const imageUrl = metadata?.imageUrl || metadata?.image
    ? ipfsToHttp(metadata.imageUrl || metadata.image)
    : '/placeholder.png';

  const nftName = metadata?.name || `NFT #${tokenId.toString()}`;
  const nftDescription = metadata?.description || 'No description available';

  return (
    <Link
      href={`/nft/${nftContract}/${tokenId.toString()}`}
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
        {listingId !== undefined && (
          <div className="absolute top-2 right-2 bg-green-500 text-white text-xs px-2 py-1 rounded-full">
            For Sale
          </div>
        )}
      </div>

      {/* NFT Info */}
      <div>
        <h3 className="font-semibold text-lg mb-1 group-hover:text-primary-500 transition-colors truncate">
          {nftName}
        </h3>

        {metadata?.description && (
          <p className="text-sm text-gray-400 mb-3 line-clamp-2">
            {nftDescription}
          </p>
        )}

        {/* Price */}
        {showPrice && price !== undefined && (
          <div className="flex items-center justify-between mb-2">
            <span className="text-gray-400 text-sm">Price</span>
            <span className="font-bold text-lg text-primary-500">
              {formatPrice(price)} ETH
            </span>
          </div>
        )}

        {/* Owner */}
        {showOwner && owner && (
          <div className="text-xs text-gray-500 truncate">
            Owner: {formatAddress(owner)}
          </div>
        )}

        {/* Attributes Preview */}
        {metadata?.attributes && metadata.attributes.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1">
            {metadata.attributes.slice(0, 3).map((attr: any, index: number) => (
              <span
                key={index}
                className="text-xs bg-gray-800 px-2 py-1 rounded"
              >
                {attr.trait_type}: {attr.value}
              </span>
            ))}
            {metadata.attributes.length > 3 && (
              <span className="text-xs text-gray-500 px-2 py-1">
                +{metadata.attributes.length - 3} more
              </span>
            )}
          </div>
        )}
      </div>
    </Link>
  );
}

// Loading skeleton for NFT cards
export function NFTCardSkeleton() {
  return (
    <div className="card animate-pulse">
      <div className="aspect-square bg-gray-800 rounded-lg mb-4"></div>
      <div className="h-6 bg-gray-800 rounded mb-2"></div>
      <div className="h-4 bg-gray-800 rounded w-3/4 mb-3"></div>
      <div className="h-4 bg-gray-800 rounded w-1/2"></div>
    </div>
  );
}
