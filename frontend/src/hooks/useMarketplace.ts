import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { parseEther } from 'viem';
import { MARKETPLACE_ABI, CONTRACTS } from '@/lib/contracts';
import toast from 'react-hot-toast';

export function useMarketplace() {
  const { address, chain } = useAccount();

  const contractAddress = chain
    ? (CONTRACTS as any)[chain.name.toLowerCase()]?.Marketplace
    : undefined;

  const { writeContract, data: hash, isPending } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });

  const createListing = async (nftContract: string, tokenId: bigint, price: string) => {
    if (!contractAddress) {
      toast.error('Marketplace not available');
      return;
    }

    try {
      writeContract({
        address: contractAddress,
        abi: MARKETPLACE_ABI,
        functionName: 'createListing',
        args: [nftContract, tokenId, parseEther(price)],
      });
      toast.success('Creating listing...');
    } catch (error) {
      console.error('Listing error:', error);
      toast.error('Failed to create listing');
    }
  };

  const buyNFT = async (listingId: bigint, price: bigint) => {
    if (!contractAddress) return;

    try {
      writeContract({
        address: contractAddress,
        abi: MARKETPLACE_ABI,
        functionName: 'buyNFT',
        args: [listingId],
        value: price,
      });
      toast.success('Purchasing NFT...');
    } catch (error) {
      console.error('Purchase error:', error);
      toast.error('Failed to purchase NFT');
    }
  };

  const cancelListing = async (listingId: bigint) => {
    if (!contractAddress) return;

    try {
      writeContract({
        address: contractAddress,
        abi: MARKETPLACE_ABI,
        functionName: 'cancelListing',
        args: [listingId],
      });
      toast.success('Cancelling listing...');
    } catch (error) {
      console.error('Cancel error:', error);
      toast.error('Failed to cancel listing');
    }
  };

  const makeOffer = async (nftContract: string, tokenId: bigint, price: string, expiresAt: number) => {
    if (!contractAddress) return;

    try {
      writeContract({
        address: contractAddress,
        abi: MARKETPLACE_ABI,
        functionName: 'makeOffer',
        args: [nftContract, tokenId, BigInt(expiresAt)],
        value: parseEther(price),
      });
      toast.success('Making offer...');
    } catch (error) {
      console.error('Offer error:', error);
      toast.error('Failed to make offer');
    }
  };

  const acceptOffer = async (nftContract: string, tokenId: bigint, offerId: bigint) => {
    if (!contractAddress) return;

    try {
      writeContract({
        address: contractAddress,
        abi: MARKETPLACE_ABI,
        functionName: 'acceptOffer',
        args: [nftContract, tokenId, offerId],
      });
      toast.success('Accepting offer...');
    } catch (error) {
      console.error('Accept error:', error);
      toast.error('Failed to accept offer');
    }
  };

  return {
    contractAddress,
    createListing,
    buyNFT,
    cancelListing,
    makeOffer,
    acceptOffer,
    isPending,
    isConfirming,
    isSuccess,
  };
}
