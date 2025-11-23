'use client';

import { useState, useEffect } from 'react';
import { useAccount } from 'wagmi';
import { useReadContract } from 'wagmi';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { useParams } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { NFT_COLLECTION_ABI, MARKETPLACE_ABI } from '@/lib/contracts';
import { formatAddress, formatPrice, formatDate } from '@/utils/format';
import { fetchNFTMetadata, ipfsToHttp } from '@/utils/ipfs';
import { useMarketplace } from '@/hooks/useMarketplace';
import { parseEther } from 'viem';
import toast from 'react-hot-toast';

export default function NFTDetailPage() {
  const params = useParams();
  const contractAddress = params.contract as string;
  const tokenId = params.tokenId as string;

  const { address, isConnected } = useAccount();
  const {
    createListing,
    cancelListing,
    buyNFT,
    makeOffer,
    acceptOffer,
    isPending,
    isConfirming,
  } = useMarketplace();

  const [metadata, setMetadata] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showListModal, setShowListModal] = useState(false);
  const [showOfferModal, setShowOfferModal] = useState(false);
  const [listPrice, setListPrice] = useState('');
  const [offerPrice, setOfferPrice] = useState('');

  // Fetch NFT owner
  const { data: owner } = useReadContract({
    address: contractAddress as `0x${string}`,
    abi: NFT_COLLECTION_ABI,
    functionName: 'ownerOf',
    args: [BigInt(tokenId)],
  });

  // Fetch token URI
  const { data: tokenURI } = useReadContract({
    address: contractAddress as `0x${string}`,
    abi: NFT_COLLECTION_ABI,
    functionName: 'tokenURI',
    args: [BigInt(tokenId)],
  });

  // Fetch royalty info
  const { data: royaltyInfo } = useReadContract({
    address: contractAddress as `0x${string}`,
    abi: NFT_COLLECTION_ABI,
    functionName: 'royaltyInfo',
    args: [BigInt(tokenId), parseEther('1')],
  });

  // Fetch metadata
  useEffect(() => {
    if (tokenURI) {
      fetchNFTMetadata(tokenURI as string)
        .then((data) => {
          setMetadata(data);
          setLoading(false);
        })
        .catch((err) => {
          console.error('Failed to fetch metadata:', err);
          setLoading(false);
        });
    }
  }, [tokenURI]);

  const isOwner = owner?.toLowerCase() === address?.toLowerCase();
  const imageUrl = metadata?.imageUrl || metadata?.image
    ? ipfsToHttp(metadata.imageUrl || metadata.image)
    : '/placeholder.png';
  const nftName = metadata?.name || `NFT #${tokenId}`;

  const handleList = async () => {
    if (!listPrice || parseFloat(listPrice) <= 0) {
      toast.error('Please enter a valid price');
      return;
    }

    try {
      await createListing(
        contractAddress as `0x${string}`,
        BigInt(tokenId),
        parseEther(listPrice)
      );
      setShowListModal(false);
      setListPrice('');
      toast.success('NFT listed successfully!');
    } catch (error) {
      console.error('Failed to list NFT:', error);
    }
  };

  const handleMakeOffer = async () => {
    if (!offerPrice || parseFloat(offerPrice) <= 0) {
      toast.error('Please enter a valid offer amount');
      return;
    }

    try {
      const expiresAt = Math.floor(Date.now() / 1000) + 7 * 24 * 60 * 60; // 7 days
      await makeOffer(
        contractAddress as `0x${string}`,
        BigInt(tokenId),
        parseEther(offerPrice),
        expiresAt
      );
      setShowOfferModal(false);
      setOfferPrice('');
      toast.success('Offer submitted!');
    } catch (error) {
      console.error('Failed to make offer:', error);
    }
  };

  const royaltyPercentage = royaltyInfo
    ? ((Number(royaltyInfo[1]) / Number(parseEther('1'))) * 100).toFixed(2)
    : '0';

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
        <div className="grid lg:grid-cols-2 gap-12">
          {/* Left: Image */}
          <div>
            <div className="aspect-square bg-gray-800 rounded-xl overflow-hidden sticky top-24">
              {loading ? (
                <div className="w-full h-full flex items-center justify-center">
                  <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary-500"></div>
                </div>
              ) : (
                <Image
                  src={imageUrl}
                  alt={nftName}
                  width={800}
                  height={800}
                  className="w-full h-full object-cover"
                />
              )}
            </div>
          </div>

          {/* Right: Details */}
          <div>
            {/* Title */}
            <h1 className="text-4xl font-bold mb-2">{nftName}</h1>
            <p className="text-gray-400 mb-6">Token ID: {tokenId}</p>

            {/* Owner */}
            <div className="card mb-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-400 mb-1">Owned by</p>
                  <p className="font-semibold">
                    {isOwner ? 'You' : formatAddress(owner as string)}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-400 mb-1">Creator Royalty</p>
                  <p className="font-semibold">{royaltyPercentage}%</p>
                </div>
              </div>
            </div>

            {/* Description */}
            {metadata?.description && (
              <div className="card mb-6">
                <h3 className="font-semibold mb-2">Description</h3>
                <p className="text-gray-400 text-sm leading-relaxed">
                  {metadata.description}
                </p>
              </div>
            )}

            {/* Attributes */}
            {metadata?.attributes && metadata.attributes.length > 0 && (
              <div className="card mb-6">
                <h3 className="font-semibold mb-4">Attributes</h3>
                <div className="grid grid-cols-2 gap-3">
                  {metadata.attributes.map((attr: any, index: number) => (
                    <div
                      key={index}
                      className="bg-gray-800/50 rounded-lg p-3 border border-gray-700"
                    >
                      <p className="text-xs text-gray-500 mb-1">{attr.trait_type}</p>
                      <p className="font-semibold">{attr.value}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="space-y-4">
              {isOwner ? (
                <>
                  <button
                    onClick={() => setShowListModal(true)}
                    className="btn-primary w-full"
                    disabled={isPending || isConfirming}
                  >
                    List for Sale
                  </button>
                  <button className="btn-secondary w-full">
                    Create Auction
                  </button>
                </>
              ) : (
                <>
                  <button className="btn-primary w-full">
                    Buy Now
                  </button>
                  <button
                    onClick={() => setShowOfferModal(true)}
                    className="btn-secondary w-full"
                    disabled={!isConnected || isPending || isConfirming}
                  >
                    Make Offer
                  </button>
                </>
              )}
            </div>

            {/* Details */}
            <div className="card mt-6">
              <h3 className="font-semibold mb-4">Details</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-400">Contract Address</span>
                  <span className="font-mono">{formatAddress(contractAddress)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Token ID</span>
                  <span className="font-mono">{tokenId}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Token Standard</span>
                  <span>ERC-721</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Royalty Standard</span>
                  <span>ERC-2981</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* List Modal */}
      {showListModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <div className="card max-w-md w-full">
            <h2 className="text-2xl font-bold mb-4">List NFT for Sale</h2>
            <p className="text-gray-400 text-sm mb-6">
              Set your listing price. Buyers will pay this price plus platform fee (2.5%) and creator royalty ({royaltyPercentage}%).
            </p>
            <div className="mb-6">
              <label className="label">Price (ETH)</label>
              <input
                type="number"
                className="input"
                placeholder="0.1"
                value={listPrice}
                onChange={(e) => setListPrice(e.target.value)}
                step="0.001"
                min="0"
              />
              {listPrice && (
                <p className="text-sm text-gray-500 mt-2">
                  You'll receive: ~{(parseFloat(listPrice) * 0.975).toFixed(4)} ETH after fees
                </p>
              )}
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setShowListModal(false)}
                className="btn-secondary flex-1"
                disabled={isPending || isConfirming}
              >
                Cancel
              </button>
              <button
                onClick={handleList}
                className="btn-primary flex-1"
                disabled={!listPrice || isPending || isConfirming}
              >
                {isPending || isConfirming ? 'Listing...' : 'List NFT'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Offer Modal */}
      {showOfferModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <div className="card max-w-md w-full">
            <h2 className="text-2xl font-bold mb-4">Make an Offer</h2>
            <p className="text-gray-400 text-sm mb-6">
              Submit your offer to the owner. Offer expires in 7 days.
            </p>
            <div className="mb-6">
              <label className="label">Offer Amount (ETH)</label>
              <input
                type="number"
                className="input"
                placeholder="0.05"
                value={offerPrice}
                onChange={(e) => setOfferPrice(e.target.value)}
                step="0.001"
                min="0"
              />
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setShowOfferModal(false)}
                className="btn-secondary flex-1"
                disabled={isPending || isConfirming}
              >
                Cancel
              </button>
              <button
                onClick={handleMakeOffer}
                className="btn-primary flex-1"
                disabled={!offerPrice || isPending || isConfirming}
              >
                {isPending || isConfirming ? 'Submitting...' : 'Make Offer'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
