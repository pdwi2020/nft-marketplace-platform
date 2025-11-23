// Contract addresses - Update these after deployment
export const CONTRACTS = {
  sepolia: {
    NFTCollection: process.env.NEXT_PUBLIC_NFT_COLLECTION_ADDRESS_SEPOLIA || '',
    Marketplace: process.env.NEXT_PUBLIC_MARKETPLACE_ADDRESS_SEPOLIA || '',
    AuctionHouse: process.env.NEXT_PUBLIC_AUCTION_ADDRESS_SEPOLIA || '',
  },
  polygonMumbai: {
    NFTCollection: process.env.NEXT_PUBLIC_NFT_COLLECTION_ADDRESS_MUMBAI || '',
    Marketplace: process.env.NEXT_PUBLIC_MARKETPLACE_ADDRESS_MUMBAI || '',
    AuctionHouse: process.env.NEXT_PUBLIC_AUCTION_ADDRESS_MUMBAI || '',
  },
  hardhat: {
    NFTCollection: '0x5FbDB2315678afecb367f032d93F642f64180aa3',
    Marketplace: '0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512',
    AuctionHouse: '0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0',
  },
};

// Simplified ABIs - Include only functions we'll use in frontend
export const NFT_COLLECTION_ABI = [
  'function mintNFT(address to, string memory tokenURI, address royaltyReceiver, uint96 royaltyFee) public payable returns (uint256)',
  'function batchMint(address to, string[] memory tokenURIs, address royaltyReceiver, uint96 royaltyFee) external payable returns (uint256[] memory)',
  'function ownerOf(uint256 tokenId) public view returns (address)',
  'function tokenURI(uint256 tokenId) public view returns (string memory)',
  'function totalSupply() public view returns (uint256)',
  'function maxSupply() public view returns (uint256)',
  'function mintPrice() public view returns (uint256)',
  'function setApprovalForAll(address operator, bool approved) external',
  'function isApprovedForAll(address owner, address operator) external view returns (bool)',
  'event NFTMinted(uint256 indexed tokenId, address indexed minter, string tokenURI)',
] as const;

export const MARKETPLACE_ABI = [
  'function createListing(address nftContract, uint256 tokenId, uint256 price) external returns (uint256)',
  'function buyNFT(uint256 listingId) external payable',
  'function cancelListing(uint256 listingId) external',
  'function makeOffer(address nftContract, uint256 tokenId, uint256 expiresAt) external payable returns (uint256)',
  'function acceptOffer(address nftContract, uint256 tokenId, uint256 offerId) external',
  'function cancelOffer(address nftContract, uint256 tokenId, uint256 offerId) external',
  'function listings(uint256) public view returns (address seller, address nftContract, uint256 tokenId, uint256 price, bool active)',
  'function offers(address, uint256, uint256) public view returns (address offerer, uint256 price, uint256 expiresAt, bool active)',
  'function platformFee() public view returns (uint256)',
  'event Listed(uint256 indexed listingId, address indexed seller, address indexed nftContract, uint256 tokenId, uint256 price)',
  'event Sale(uint256 indexed listingId, address indexed buyer, address indexed seller, uint256 price, uint256 platformFeeAmount, uint256 royaltyAmount)',
  'event OfferMade(address indexed nftContract, uint256 indexed tokenId, uint256 indexed offerId, address offerer, uint256 price, uint256 expiresAt)',
  'event OfferAccepted(address indexed nftContract, uint256 indexed tokenId, uint256 indexed offerId, address seller, uint256 price)',
] as const;

export const AUCTION_HOUSE_ABI = [
  'function createEnglishAuction(address nftContract, uint256 tokenId, uint256 startPrice, uint256 reservePrice, uint256 duration) external returns (uint256)',
  'function createDutchAuction(address nftContract, uint256 tokenId, uint256 startPrice, uint256 endPrice, uint256 duration) external returns (uint256)',
  'function placeBid(uint256 auctionId) external payable',
  'function buyDutchAuction(uint256 auctionId) external payable',
  'function endEnglishAuction(uint256 auctionId) external',
  'function cancelAuction(uint256 auctionId) external',
  'function getCurrentDutchPrice(uint256 auctionId) public view returns (uint256)',
  'function auctions(uint256) public view returns (address seller, address nftContract, uint256 tokenId, uint8 auctionType, uint256 startPrice, uint256 endPrice, uint256 reservePrice, uint256 startTime, uint256 endTime, uint256 priceDecrement, address highestBidder, uint256 highestBid, uint8 status)',
  'event AuctionCreated(uint256 indexed auctionId, address indexed seller, address indexed nftContract, uint256 tokenId, uint8 auctionType, uint256 startPrice, uint256 endTime)',
  'event BidPlaced(uint256 indexed auctionId, address indexed bidder, uint256 amount)',
  'event AuctionEnded(uint256 indexed auctionId, address indexed winner, uint256 finalPrice)',
] as const;
