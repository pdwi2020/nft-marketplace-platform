const hre = require("hardhat");

async function main() {
  console.log("Starting NFT Marketplace deployment...\n");

  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying contracts with account:", deployer.address);

  const balance = await hre.ethers.provider.getBalance(deployer.address);
  console.log("Account balance:", hre.ethers.formatEther(balance), "ETH\n");

  // Deploy NFT Collection
  console.log("Deploying NFT Collection...");
  const NFTCollection = await hre.ethers.getContractFactory("NFTCollection");
  const nftCollection = await NFTCollection.deploy(
    "Paritosh NFT Collection",
    "PNFT",
    "ipfs://QmExample/collection.json",
    10000, // max supply
    hre.ethers.parseEther("0.01") // mint price
  );
  await nftCollection.waitForDeployment();
  const nftCollectionAddress = await nftCollection.getAddress();
  console.log("✅ NFTCollection deployed to:", nftCollectionAddress, "\n");

  // Deploy Marketplace
  console.log("Deploying NFT Marketplace...");
  const Marketplace = await hre.ethers.getContractFactory("NFTMarketplace");
  const marketplace = await Marketplace.deploy(deployer.address);
  await marketplace.waitForDeployment();
  const marketplaceAddress = await marketplace.getAddress();
  console.log("✅ NFTMarketplace deployed to:", marketplaceAddress, "\n");

  // Deploy AuctionHouse
  console.log("Deploying Auction House...");
  const AuctionHouse = await hre.ethers.getContractFactory("AuctionHouse");
  const auctionHouse = await AuctionHouse.deploy(deployer.address);
  await auctionHouse.waitForDeployment();
  const auctionHouseAddress = await auctionHouse.getAddress();
  console.log("✅ AuctionHouse deployed to:", auctionHouseAddress, "\n");

  // Summary
  console.log("=" .repeat(60));
  console.log("DEPLOYMENT SUMMARY");
  console.log("=" .repeat(60));
  console.log("Network:", hre.network.name);
  console.log("Deployer:", deployer.address);
  console.log("\nContract Addresses:");
  console.log("NFTCollection:", nftCollectionAddress);
  console.log("NFTMarketplace:", marketplaceAddress);
  console.log("AuctionHouse:", auctionHouseAddress);
  console.log("=" .repeat(60));

  // Save deployment info
  const fs = require("fs");
  const deploymentInfo = {
    network: hre.network.name,
    deployer: deployer.address,
    contracts: {
      NFTCollection: nftCollectionAddress,
      NFTMarketplace: marketplaceAddress,
      AuctionHouse: auctionHouseAddress,
    },
    timestamp: new Date().toISOString(),
  };

  fs.writeFileSync(
    `deployments-${hre.network.name}.json`,
    JSON.stringify(deploymentInfo, null, 2)
  );
  console.log(`\n✅ Deployment info saved to deployments-${hre.network.name}.json`);

  // Verification instructions
  if (hre.network.name !== "hardhat" && hre.network.name !== "localhost") {
    console.log("\nTo verify contracts on Etherscan/Polygonscan, run:");
    console.log(`\nnpx hardhat verify --network ${hre.network.name} ${nftCollectionAddress} "Paritosh NFT Collection" "PNFT" "ipfs://QmExample/collection.json" 10000 ${hre.ethers.parseEther("0.01")}`);
    console.log(`\nnpx hardhat verify --network ${hre.network.name} ${marketplaceAddress} ${deployer.address}`);
    console.log(`\nnpx hardhat verify --network ${hre.network.name} ${auctionHouseAddress} ${deployer.address}`);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
