// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/IERC721.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title AuctionHouse
 * @dev English and Dutch auction functionality for NFTs
 */
contract AuctionHouse is ReentrancyGuard, Ownable {
    enum AuctionType { ENGLISH, DUTCH }
    enum AuctionStatus { ACTIVE, ENDED, CANCELLED }

    struct Auction {
        address seller;
        address nftContract;
        uint256 tokenId;
        AuctionType auctionType;
        uint256 startPrice;
        uint256 endPrice; // For Dutch auctions
        uint256 reservePrice; // Minimum price for English auctions
        uint256 startTime;
        uint256 endTime;
        uint256 priceDecrement; // Price decrease per second for Dutch auctions
        address highestBidder;
        uint256 highestBid;
        AuctionStatus status;
    }

    mapping(uint256 => Auction) public auctions;
    uint256 public auctionCounter;

    // auctionId => bidder => amount
    mapping(uint256 => mapping(address => uint256)) public bids;

    uint256 public platformFee = 250; // 2.5%
    address payable public feeRecipient;

    // Events
    event AuctionCreated(
        uint256 indexed auctionId,
        address indexed seller,
        address indexed nftContract,
        uint256 tokenId,
        AuctionType auctionType,
        uint256 startPrice,
        uint256 endTime
    );

    event BidPlaced(
        uint256 indexed auctionId,
        address indexed bidder,
        uint256 amount
    );

    event AuctionEnded(
        uint256 indexed auctionId,
        address indexed winner,
        uint256 finalPrice
    );

    event AuctionCancelled(uint256 indexed auctionId);

    constructor(address payable _feeRecipient) Ownable(msg.sender) {
        feeRecipient = _feeRecipient;
    }

    /**
     * @dev Create an English auction (highest bidder wins)
     */
    function createEnglishAuction(
        address _nftContract,
        uint256 _tokenId,
        uint256 _startPrice,
        uint256 _reservePrice,
        uint256 _duration
    ) external nonReentrant returns (uint256) {
        require(_duration > 0, "Invalid duration");
        require(_startPrice > 0, "Invalid start price");
        require(_reservePrice >= _startPrice, "Reserve must be >= start price");

        IERC721 nft = IERC721(_nftContract);
        require(nft.ownerOf(_tokenId) == msg.sender, "Not NFT owner");
        require(
            nft.isApprovedForAll(msg.sender, address(this)) ||
            nft.getApproved(_tokenId) == address(this),
            "AuctionHouse not approved"
        );

        // Transfer NFT to contract for escrow
        nft.transferFrom(msg.sender, address(this), _tokenId);

        auctionCounter++;
        auctions[auctionCounter] = Auction({
            seller: msg.sender,
            nftContract: _nftContract,
            tokenId: _tokenId,
            auctionType: AuctionType.ENGLISH,
            startPrice: _startPrice,
            endPrice: 0,
            reservePrice: _reservePrice,
            startTime: block.timestamp,
            endTime: block.timestamp + _duration,
            priceDecrement: 0,
            highestBidder: address(0),
            highestBid: 0,
            status: AuctionStatus.ACTIVE
        });

        emit AuctionCreated(
            auctionCounter,
            msg.sender,
            _nftContract,
            _tokenId,
            AuctionType.ENGLISH,
            _startPrice,
            block.timestamp + _duration
        );

        return auctionCounter;
    }

    /**
     * @dev Create a Dutch auction (price decreases over time)
     */
    function createDutchAuction(
        address _nftContract,
        uint256 _tokenId,
        uint256 _startPrice,
        uint256 _endPrice,
        uint256 _duration
    ) external nonReentrant returns (uint256) {
        require(_duration > 0, "Invalid duration");
        require(_startPrice > _endPrice, "Start price must be > end price");
        require(_endPrice > 0, "End price must be > 0");

        IERC721 nft = IERC721(_nftContract);
        require(nft.ownerOf(_tokenId) == msg.sender, "Not NFT owner");
        require(
            nft.isApprovedForAll(msg.sender, address(this)) ||
            nft.getApproved(_tokenId) == address(this),
            "AuctionHouse not approved"
        );

        // Transfer NFT to contract
        nft.transferFrom(msg.sender, address(this), _tokenId);

        uint256 priceDecrement = (_startPrice - _endPrice) / _duration;

        auctionCounter++;
        auctions[auctionCounter] = Auction({
            seller: msg.sender,
            nftContract: _nftContract,
            tokenId: _tokenId,
            auctionType: AuctionType.DUTCH,
            startPrice: _startPrice,
            endPrice: _endPrice,
            reservePrice: _endPrice,
            startTime: block.timestamp,
            endTime: block.timestamp + _duration,
            priceDecrement: priceDecrement,
            highestBidder: address(0),
            highestBid: 0,
            status: AuctionStatus.ACTIVE
        });

        emit AuctionCreated(
            auctionCounter,
            msg.sender,
            _nftContract,
            _tokenId,
            AuctionType.DUTCH,
            _startPrice,
            block.timestamp + _duration
        );

        return auctionCounter;
    }

    /**
     * @dev Place a bid on an English auction
     */
    function placeBid(uint256 _auctionId) external payable nonReentrant {
        Auction storage auction = auctions[_auctionId];
        require(auction.status == AuctionStatus.ACTIVE, "Auction not active");
        require(auction.auctionType == AuctionType.ENGLISH, "Not English auction");
        require(block.timestamp < auction.endTime, "Auction ended");
        require(msg.value >= auction.startPrice, "Bid below start price");
        require(msg.value > auction.highestBid, "Bid not high enough");

        // Refund previous highest bidder
        if (auction.highestBidder != address(0)) {
            payable(auction.highestBidder).transfer(auction.highestBid);
        }

        auction.highestBidder = msg.sender;
        auction.highestBid = msg.value;
        bids[_auctionId][msg.sender] = msg.value;

        emit BidPlaced(_auctionId, msg.sender, msg.value);
    }

    /**
     * @dev Buy NFT from Dutch auction at current price
     */
    function buyDutchAuction(uint256 _auctionId) external payable nonReentrant {
        Auction storage auction = auctions[_auctionId];
        require(auction.status == AuctionStatus.ACTIVE, "Auction not active");
        require(auction.auctionType == AuctionType.DUTCH, "Not Dutch auction");
        require(block.timestamp < auction.endTime, "Auction ended");

        uint256 currentPrice = getCurrentDutchPrice(_auctionId);
        require(msg.value >= currentPrice, "Insufficient payment");

        auction.status = AuctionStatus.ENDED;
        auction.highestBidder = msg.sender;
        auction.highestBid = currentPrice;

        // Calculate fees
        uint256 platformFeeAmount = (currentPrice * platformFee) / 10000;
        uint256 sellerProceeds = currentPrice - platformFeeAmount;

        // Transfer NFT to buyer
        IERC721(auction.nftContract).transferFrom(
            address(this),
            msg.sender,
            auction.tokenId
        );

        // Transfer payments
        feeRecipient.transfer(platformFeeAmount);
        payable(auction.seller).transfer(sellerProceeds);

        // Refund excess payment
        if (msg.value > currentPrice) {
            payable(msg.sender).transfer(msg.value - currentPrice);
        }

        emit AuctionEnded(_auctionId, msg.sender, currentPrice);
    }

    /**
     * @dev End an English auction
     */
    function endEnglishAuction(uint256 _auctionId) external nonReentrant {
        Auction storage auction = auctions[_auctionId];
        require(auction.status == AuctionStatus.ACTIVE, "Auction not active");
        require(auction.auctionType == AuctionType.ENGLISH, "Not English auction");
        require(block.timestamp >= auction.endTime, "Auction still ongoing");

        auction.status = AuctionStatus.ENDED;

        // Check if reserve price met
        if (auction.highestBid >= auction.reservePrice && auction.highestBidder != address(0)) {
            // Calculate fees
            uint256 platformFeeAmount = (auction.highestBid * platformFee) / 10000;
            uint256 sellerProceeds = auction.highestBid - platformFeeAmount;

            // Transfer NFT to winner
            IERC721(auction.nftContract).transferFrom(
                address(this),
                auction.highestBidder,
                auction.tokenId
            );

            // Transfer payments
            feeRecipient.transfer(platformFeeAmount);
            payable(auction.seller).transfer(sellerProceeds);

            emit AuctionEnded(_auctionId, auction.highestBidder, auction.highestBid);
        } else {
            // Return NFT to seller
            IERC721(auction.nftContract).transferFrom(
                address(this),
                auction.seller,
                auction.tokenId
            );

            // Refund highest bidder if any
            if (auction.highestBidder != address(0)) {
                payable(auction.highestBidder).transfer(auction.highestBid);
            }

            emit AuctionCancelled(_auctionId);
        }
    }

    /**
     * @dev Cancel an auction (only before any bids)
     */
    function cancelAuction(uint256 _auctionId) external nonReentrant {
        Auction storage auction = auctions[_auctionId];
        require(auction.status == AuctionStatus.ACTIVE, "Auction not active");
        require(auction.seller == msg.sender, "Not auction creator");
        require(auction.highestBidder == address(0), "Auction has bids");

        auction.status = AuctionStatus.CANCELLED;

        // Return NFT to seller
        IERC721(auction.nftContract).transferFrom(
            address(this),
            auction.seller,
            auction.tokenId
        );

        emit AuctionCancelled(_auctionId);
    }

    /**
     * @dev Get current price for Dutch auction
     */
    function getCurrentDutchPrice(uint256 _auctionId) public view returns (uint256) {
        Auction storage auction = auctions[_auctionId];
        require(auction.auctionType == AuctionType.DUTCH, "Not Dutch auction");

        if (block.timestamp >= auction.endTime) {
            return auction.endPrice;
        }

        uint256 elapsed = block.timestamp - auction.startTime;
        uint256 priceDecrease = elapsed * auction.priceDecrement;

        if (priceDecrease >= (auction.startPrice - auction.endPrice)) {
            return auction.endPrice;
        }

        return auction.startPrice - priceDecrease;
    }

    /**
     * @dev Update platform fee (only owner)
     */
    function setPlatformFee(uint256 _newFee) external onlyOwner {
        require(_newFee <= 1000, "Fee too high"); // Max 10%
        platformFee = _newFee;
    }

    /**
     * @dev Update fee recipient (only owner)
     */
    function setFeeRecipient(address payable _newRecipient) external onlyOwner {
        require(_newRecipient != address(0), "Invalid address");
        feeRecipient = _newRecipient;
    }
}
