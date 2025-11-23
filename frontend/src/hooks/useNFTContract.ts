import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { parseEther } from 'viem';
import { NFT_COLLECTION_ABI, CONTRACTS } from '@/lib/contracts';
import toast from 'react-hot-toast';

export function useNFTContract() {
  const { address, chain } = useAccount();

  const contractAddress = chain
    ? (CONTRACTS as any)[chain.name.toLowerCase()]?.NFTCollection
    : undefined;

  // Read contract data
  const { data: totalSupply } = useReadContract({
    address: contractAddress,
    abi: NFT_COLLECTION_ABI,
    functionName: 'totalSupply',
  });

  const { data: maxSupply } = useReadContract({
    address: contractAddress,
    abi: NFT_COLLECTION_ABI,
    functionName: 'maxSupply',
  });

  const { data: mintPrice } = useReadContract({
    address: contractAddress,
    abi: NFT_COLLECTION_ABI,
    functionName: 'mintPrice',
  });

  // Write functions
  const { writeContract, data: hash, isPending } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });

  const mintNFT = async (tokenURI: string, royaltyFee: number = 250) => {
    if (!address || !contractAddress) {
      toast.error('Please connect your wallet');
      return;
    }

    try {
      writeContract({
        address: contractAddress,
        abi: NFT_COLLECTION_ABI,
        functionName: 'mintNFT',
        args: [address, tokenURI, address, BigInt(royaltyFee)],
        value: mintPrice || parseEther('0.01'),
      });
    } catch (error) {
      console.error('Minting error:', error);
      toast.error('Failed to mint NFT');
    }
  };

  const approveMarketplace = async (marketplaceAddress: string) => {
    if (!contractAddress) return;

    try {
      writeContract({
        address: contractAddress,
        abi: NFT_COLLECTION_ABI,
        functionName: 'setApprovalForAll',
        args: [marketplaceAddress, true],
      });
    } catch (error) {
      console.error('Approval error:', error);
      toast.error('Failed to approve marketplace');
    }
  };

  return {
    contractAddress,
    totalSupply,
    maxSupply,
    mintPrice,
    mintNFT,
    approveMarketplace,
    isPending,
    isConfirming,
    isSuccess,
  };
}
