// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/IERC721.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/token/common/ERC2981.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title NFTMarketplace
 * @dev Decentralized marketplace for buying, selling, and offering on NFTs
 * Features: Fixed-price listings, offers, royalty support, platform fees
 */
contract NFTMarketplace is ReentrancyGuard, Ownable {
    // Platform fee (in basis points, e.g., 250 = 2.5%)
    uint256 public platformFee = 250; // 2.5%
    uint256 public constant MAX_PLATFORM_FEE = 1000; // 10%

    address payable public feeRecipient;

    struct Listing {
        address seller;
        address nftContract;
        uint256 tokenId;
        uint256 price;
        bool active;
    }

    struct Offer {
        address offerer;
        uint256 price;
        uint256 expiresAt;
        bool active;
    }

    // listingId => Listing
    mapping(uint256 => Listing) public listings;
    uint256 public listingCounter;

    // nftContract => tokenId => offerId => Offer
    mapping(address => mapping(uint256 => mapping(uint256 => Offer))) public offers;
    // nftContract => tokenId => offerCounter
    mapping(address => mapping(uint256 => uint256)) public offerCounters;

    // Events
    event Listed(
        uint256 indexed listingId,
        address indexed seller,
        address indexed nftContract,
        uint256 tokenId,
        uint256 price
    );

    event Sale(
        uint256 indexed listingId,
        address indexed buyer,
        address indexed seller,
        uint256 price,
        uint256 platformFeeAmount,
        uint256 royaltyAmount
    );

    event ListingCancelled(uint256 indexed listingId);

    event OfferMade(
        address indexed nftContract,
        uint256 indexed tokenId,
        uint256 indexed offerId,
        address offerer,
        uint256 price,
        uint256 expiresAt
    );

    event OfferAccepted(
        address indexed nftContract,
        uint256 indexed tokenId,
        uint256 indexed offerId,
        address seller,
        uint256 price
    );

    event OfferCancelled(
        address indexed nftContract,
        uint256 indexed tokenId,
        uint256 indexed offerId
    );

    constructor(address payable _feeRecipient) Ownable(msg.sender) {
        feeRecipient = _feeRecipient;
    }

    /**
     * @dev List an NFT for sale
     */
    function createListing(
        address _nftContract,
        uint256 _tokenId,
        uint256 _price
    ) external nonReentrant returns (uint256) {
        require(_price > 0, "Price must be greater than 0");

        IERC721 nft = IERC721(_nftContract);
        require(nft.ownerOf(_tokenId) == msg.sender, "Not NFT owner");
        require(
            nft.isApprovedForAll(msg.sender, address(this)) ||
            nft.getApproved(_tokenId) == address(this),
            "Marketplace not approved"
        );

        listingCounter++;
        listings[listingCounter] = Listing({
            seller: msg.sender,
            nftContract: _nftContract,
            tokenId: _tokenId,
            price: _price,
            active: true
        });

        emit Listed(listingCounter, msg.sender, _nftContract, _tokenId, _price);

        return listingCounter;
    }

    /**
     * @dev Buy an NFT from a listing
     */
    function buyNFT(uint256 _listingId) external payable nonReentrant {
        Listing storage listing = listings[_listingId];
        require(listing.active, "Listing not active");
        require(msg.value >= listing.price, "Insufficient payment");

        listing.active = false;

        IERC721 nft = IERC721(listing.nftContract);
        require(nft.ownerOf(listing.tokenId) == listing.seller, "Seller no longer owns NFT");

        // Calculate fees
        uint256 platformFeeAmount = (listing.price * platformFee) / 10000;
        uint256 royaltyAmount = 0;
        address royaltyReceiver;

        // Check for ERC-2981 royalty support
        try IERC2981(listing.nftContract).royaltyInfo(listing.tokenId, listing.price)
            returns (address receiver, uint256 royalty) {
            royaltyAmount = royalty;
            royaltyReceiver = receiver;
        } catch {
            // No royalty support
        }

        uint256 sellerProceeds = listing.price - platformFeeAmount - royaltyAmount;

        // Transfer NFT
        nft.safeTransferFrom(listing.seller, msg.sender, listing.tokenId);

        // Transfer payments
        feeRecipient.transfer(platformFeeAmount);
        if (royaltyAmount > 0) {
            payable(royaltyReceiver).transfer(royaltyAmount);
        }
        payable(listing.seller).transfer(sellerProceeds);

        // Refund excess payment
        if (msg.value > listing.price) {
            payable(msg.sender).transfer(msg.value - listing.price);
        }

        emit Sale(
            _listingId,
            msg.sender,
            listing.seller,
            listing.price,
            platformFeeAmount,
            royaltyAmount
        );
    }

    /**
     * @dev Cancel a listing
     */
    function cancelListing(uint256 _listingId) external nonReentrant {
        Listing storage listing = listings[_listingId];
        require(listing.active, "Listing not active");
        require(listing.seller == msg.sender, "Not listing owner");

        listing.active = false;

        emit ListingCancelled(_listingId);
    }

    /**
     * @dev Make an offer on an NFT
     */
    function makeOffer(
        address _nftContract,
        uint256 _tokenId,
        uint256 _expiresAt
    ) external payable nonReentrant returns (uint256) {
        require(msg.value > 0, "Offer must be greater than 0");
        require(_expiresAt > block.timestamp, "Expiration must be in future");

        IERC721 nft = IERC721(_nftContract);
        require(nft.ownerOf(_tokenId) != address(0), "NFT does not exist");

        uint256 offerId = offerCounters[_nftContract][_tokenId]++;

        offers[_nftContract][_tokenId][offerId] = Offer({
            offerer: msg.sender,
            price: msg.value,
            expiresAt: _expiresAt,
            active: true
        });

        emit OfferMade(_nftContract, _tokenId, offerId, msg.sender, msg.value, _expiresAt);

        return offerId;
    }

    /**
     * @dev Accept an offer
     */
    function acceptOffer(
        address _nftContract,
        uint256 _tokenId,
        uint256 _offerId
    ) external nonReentrant {
        Offer storage offer = offers[_nftContract][_tokenId][_offerId];
        require(offer.active, "Offer not active");
        require(block.timestamp <= offer.expiresAt, "Offer expired");

        IERC721 nft = IERC721(_nftContract);
        require(nft.ownerOf(_tokenId) == msg.sender, "Not NFT owner");
        require(
            nft.isApprovedForAll(msg.sender, address(this)) ||
            nft.getApproved(_tokenId) == address(this),
            "Marketplace not approved"
        );

        offer.active = false;

        // Calculate fees
        uint256 platformFeeAmount = (offer.price * platformFee) / 10000;
        uint256 royaltyAmount = 0;
        address royaltyReceiver;

        // Check for royalty
        try IERC2981(_nftContract).royaltyInfo(_tokenId, offer.price)
            returns (address receiver, uint256 royalty) {
            royaltyAmount = royalty;
            royaltyReceiver = receiver;
        } catch {}

        uint256 sellerProceeds = offer.price - platformFeeAmount - royaltyAmount;

        // Transfer NFT
        nft.safeTransferFrom(msg.sender, offer.offerer, _tokenId);

        // Transfer payments
        feeRecipient.transfer(platformFeeAmount);
        if (royaltyAmount > 0) {
            payable(royaltyReceiver).transfer(royaltyAmount);
        }
        payable(msg.sender).transfer(sellerProceeds);

        emit OfferAccepted(_nftContract, _tokenId, _offerId, msg.sender, offer.price);
    }

    /**
     * @dev Cancel an offer and refund
     */
    function cancelOffer(
        address _nftContract,
        uint256 _tokenId,
        uint256 _offerId
    ) external nonReentrant {
        Offer storage offer = offers[_nftContract][_tokenId][_offerId];
        require(offer.active, "Offer not active");
        require(offer.offerer == msg.sender, "Not offer creator");

        offer.active = false;

        payable(msg.sender).transfer(offer.price);

        emit OfferCancelled(_nftContract, _tokenId, _offerId);
    }

    /**
     * @dev Update platform fee (only owner)
     */
    function setPlatformFee(uint256 _newFee) external onlyOwner {
        require(_newFee <= MAX_PLATFORM_FEE, "Fee too high");
        platformFee = _newFee;
    }

    /**
     * @dev Update fee recipient (only owner)
     */
    function setFeeRecipient(address payable _newRecipient) external onlyOwner {
        require(_newRecipient != address(0), "Invalid address");
        feeRecipient = _newRecipient;
    }

    // Receive function to accept ETH
    receive() external payable {}
}

// Interface for ERC-2981 royalty standard
interface IERC2981 {
    function royaltyInfo(uint256 tokenId, uint256 salePrice)
        external
        view
        returns (address receiver, uint256 royaltyAmount);
}
