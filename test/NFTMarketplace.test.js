const { expect } = require("chai");
const { ethers } = require("hardhat");
const { loadFixture } = require("@nomicfoundation/hardhat-toolbox/network-helpers");

describe("NFT Marketplace", function () {
  // Fixture for deploying contracts
  async function deployMarketplaceFixture() {
    const [owner, seller, buyer, otherAccount] = await ethers.getSigners();

    // Deploy NFT Collection
    const NFTCollection = await ethers.getContractFactory("NFTCollection");
    const nftCollection = await NFTCollection.deploy(
      "Test NFT",
      "TNFT",
      "ipfs://QmTest/collection.json",
      1000,
      ethers.parseEther("0.01")
    );

    // Deploy Marketplace
    const Marketplace = await ethers.getContractFactory("NFTMarketplace");
    const marketplace = await Marketplace.deploy(owner.address);

    // Deploy AuctionHouse
    const AuctionHouse = await ethers.getContractFactory("AuctionHouse");
    const auctionHouse = await AuctionHouse.deploy(owner.address);

    return { nftCollection, marketplace, auctionHouse, owner, seller, buyer, otherAccount };
  }

  describe("NFT Collection", function () {
    it("Should deploy with correct parameters", async function () {
      const { nftCollection } = await loadFixture(deployMarketplaceFixture);

      expect(await nftCollection.name()).to.equal("Test NFT");
      expect(await nftCollection.symbol()).to.equal("TNFT");
      expect(await nftCollection.maxSupply()).to.equal(1000);
      expect(await nftCollection.mintPrice()).to.equal(ethers.parseEther("0.01"));
    });

    it("Should mint an NFT", async function () {
      const { nftCollection, seller } = await loadFixture(deployMarketplaceFixture);

      const mintTx = await nftCollection.connect(seller).mintNFT(
        seller.address,
        "ipfs://QmTest/1.json",
        seller.address,
        250, // 2.5% royalty
        { value: ethers.parseEther("0.01") }
      );

      await expect(mintTx)
        .to.emit(nftCollection, "NFTMinted")
        .withArgs(1, seller.address, "ipfs://QmTest/1.json");

      expect(await nftCollection.ownerOf(1)).to.equal(seller.address);
      expect(await nftCollection.totalSupply()).to.equal(1);
    });

    it("Should enforce mint price", async function () {
      const { nftCollection, seller } = await loadFixture(deployMarketplaceFixture);

      await expect(
        nftCollection.connect(seller).mintNFT(
          seller.address,
          "ipfs://QmTest/1.json",
          seller.address,
          250,
          { value: ethers.parseEther("0.005") }
        )
      ).to.be.revertedWith("Insufficient payment");
    });

    it("Should support batch minting", async function () {
      const { nftCollection, seller } = await loadFixture(deployMarketplaceFixture);

      const tokenURIs = [
        "ipfs://QmTest/1.json",
        "ipfs://QmTest/2.json",
        "ipfs://QmTest/3.json",
      ];

      await nftCollection.connect(seller).batchMint(
        seller.address,
        tokenURIs,
        seller.address,
        250,
        { value: ethers.parseEther("0.03") }
      );

      expect(await nftCollection.totalSupply()).to.equal(3);
      expect(await nftCollection.ownerOf(1)).to.equal(seller.address);
      expect(await nftCollection.ownerOf(3)).to.equal(seller.address);
    });
  });

  describe("Marketplace Listings", function () {
    it("Should create a listing", async function () {
      const { nftCollection, marketplace, seller } = await loadFixture(deployMarketplaceFixture);

      // Mint NFT
      await nftCollection.connect(seller).mintNFT(
        seller.address,
        "ipfs://QmTest/1.json",
        seller.address,
        250,
        { value: ethers.parseEther("0.01") }
      );

      // Approve marketplace
      await nftCollection.connect(seller).setApprovalForAll(await marketplace.getAddress(), true);

      // Create listing
      const listingTx = await marketplace.connect(seller).createListing(
        await nftCollection.getAddress(),
        1,
        ethers.parseEther("1")
      );

      await expect(listingTx)
        .to.emit(marketplace, "Listed")
        .withArgs(1, seller.address, await nftCollection.getAddress(), 1, ethers.parseEther("1"));
    });

    it("Should buy an NFT from listing", async function () {
      const { nftCollection, marketplace, seller, buyer } = await loadFixture(deployMarketplaceFixture);

      // Mint and list NFT
      await nftCollection.connect(seller).mintNFT(
        seller.address,
        "ipfs://QmTest/1.json",
        seller.address,
        250,
        { value: ethers.parseEther("0.01") }
      );

      await nftCollection.connect(seller).setApprovalForAll(await marketplace.getAddress(), true);

      await marketplace.connect(seller).createListing(
        await nftCollection.getAddress(),
        1,
        ethers.parseEther("1")
      );

      // Buy NFT
      const buyTx = await marketplace.connect(buyer).buyNFT(1, {
        value: ethers.parseEther("1"),
      });

      await expect(buyTx).to.emit(marketplace, "Sale");

      // Verify ownership transferred
      expect(await nftCollection.ownerOf(1)).to.equal(buyer.address);
    });

    it("Should cancel a listing", async function () {
      const { nftCollection, marketplace, seller } = await loadFixture(deployMarketplaceFixture);

      await nftCollection.connect(seller).mintNFT(
        seller.address,
        "ipfs://QmTest/1.json",
        seller.address,
        250,
        { value: ethers.parseEther("0.01") }
      );

      await nftCollection.connect(seller).setApprovalForAll(await marketplace.getAddress(), true);

      await marketplace.connect(seller).createListing(
        await nftCollection.getAddress(),
        1,
        ethers.parseEther("1")
      );

      const cancelTx = await marketplace.connect(seller).cancelListing(1);

      await expect(cancelTx).to.emit(marketplace, "ListingCancelled").withArgs(1);
    });
  });

  describe("Offers", function () {
    it("Should make an offer on an NFT", async function () {
      const { nftCollection, marketplace, seller, buyer } = await loadFixture(deployMarketplaceFixture);

      await nftCollection.connect(seller).mintNFT(
        seller.address,
        "ipfs://QmTest/1.json",
        seller.address,
        250,
        { value: ethers.parseEther("0.01") }
      );

      const expiresAt = Math.floor(Date.now() / 1000) + 3600; // 1 hour from now

      const offerTx = await marketplace.connect(buyer).makeOffer(
        await nftCollection.getAddress(),
        1,
        expiresAt,
        { value: ethers.parseEther("0.5") }
      );

      await expect(offerTx).to.emit(marketplace, "OfferMade");
    });

    it("Should accept an offer", async function () {
      const { nftCollection, marketplace, seller, buyer } = await loadFixture(deployMarketplaceFixture);

      await nftCollection.connect(seller).mintNFT(
        seller.address,
        "ipfs://QmTest/1.json",
        seller.address,
        250,
        { value: ethers.parseEther("0.01") }
      );

      await nftCollection.connect(seller).setApprovalForAll(await marketplace.getAddress(), true);

      const expiresAt = Math.floor(Date.now() / 1000) + 3600;

      await marketplace.connect(buyer).makeOffer(
        await nftCollection.getAddress(),
        1,
        expiresAt,
        { value: ethers.parseEther("0.5") }
      );

      const acceptTx = await marketplace.connect(seller).acceptOffer(
        await nftCollection.getAddress(),
        1,
        0
      );

      await expect(acceptTx).to.emit(marketplace, "OfferAccepted");

      expect(await nftCollection.ownerOf(1)).to.equal(buyer.address);
    });
  });

  describe("Auctions", function () {
    it("Should create an English auction", async function () {
      const { nftCollection, auctionHouse, seller } = await loadFixture(deployMarketplaceFixture);

      await nftCollection.connect(seller).mintNFT(
        seller.address,
        "ipfs://QmTest/1.json",
        seller.address,
        250,
        { value: ethers.parseEther("0.01") }
      );

      await nftCollection.connect(seller).setApprovalForAll(await auctionHouse.getAddress(), true);

      const auctionTx = await auctionHouse.connect(seller).createEnglishAuction(
        await nftCollection.getAddress(),
        1,
        ethers.parseEther("0.5"),
        ethers.parseEther("1"),
        3600 // 1 hour
      );

      await expect(auctionTx).to.emit(auctionHouse, "AuctionCreated");
    });

    it("Should place bids on English auction", async function () {
      const { nftCollection, auctionHouse, seller, buyer } = await loadFixture(deployMarketplaceFixture);

      await nftCollection.connect(seller).mintNFT(
        seller.address,
        "ipfs://QmTest/1.json",
        seller.address,
        250,
        { value: ethers.parseEther("0.01") }
      );

      await nftCollection.connect(seller).setApprovalForAll(await auctionHouse.getAddress(), true);

      await auctionHouse.connect(seller).createEnglishAuction(
        await nftCollection.getAddress(),
        1,
        ethers.parseEther("0.5"),
        ethers.parseEther("1"),
        3600
      );

      const bidTx = await auctionHouse.connect(buyer).placeBid(1, {
        value: ethers.parseEther("0.6"),
      });

      await expect(bidTx).to.emit(auctionHouse, "BidPlaced");
    });

    it("Should create and buy Dutch auction", async function () {
      const { nftCollection, auctionHouse, seller, buyer } = await loadFixture(deployMarketplaceFixture);

      await nftCollection.connect(seller).mintNFT(
        seller.address,
        "ipfs://QmTest/1.json",
        seller.address,
        250,
        { value: ethers.parseEther("0.01") }
      );

      await nftCollection.connect(seller).setApprovalForAll(await auctionHouse.getAddress(), true);

      await auctionHouse.connect(seller).createDutchAuction(
        await nftCollection.getAddress(),
        1,
        ethers.parseEther("2"),
        ethers.parseEther("0.5"),
        3600
      );

      const buyTx = await auctionHouse.connect(buyer).buyDutchAuction(1, {
        value: ethers.parseEther("2"),
      });

      await expect(buyTx).to.emit(auctionHouse, "AuctionEnded");

      expect(await nftCollection.ownerOf(1)).to.equal(buyer.address);
    });
  });

  describe("Gas Optimization", function () {
    it("Should have reasonable gas costs for minting", async function () {
      const { nftCollection, seller } = await loadFixture(deployMarketplaceFixture);

      const tx = await nftCollection.connect(seller).mintNFT(
        seller.address,
        "ipfs://QmTest/1.json",
        seller.address,
        250,
        { value: ethers.parseEther("0.01") }
      );

      const receipt = await tx.wait();
      console.log(`      Gas used for minting: ${receipt.gasUsed.toString()}`);

      // Gas should be under 200k for basic mint
      expect(receipt.gasUsed).to.be.lessThan(200000);
    });
  });
});
