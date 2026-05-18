const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("Starting deployment of NFTix Event Ticket Contract...");

  // Get the ContractFactory
  const NFTix = await hre.ethers.getContractFactory("NFTix");
  
  // Deploy the contract
  const nftix = await NFTix.deploy();

  await nftix.waitForDeployment();
  const address = await nftix.getAddress();

  console.log(`NFTix successfully deployed to: ${address}`);

  // Create paths to output ABI and Address for both frontend and backend
  const frontendUtilsDir = path.join(__dirname, "../frontend/utils");
  const backendConfigDir = path.join(__dirname, "../backend/config");

  // Create directories if they do not exist
  if (!fs.existsSync(frontendUtilsDir)) {
    fs.mkdirSync(frontendUtilsDir, { recursive: true });
  }
  if (!fs.existsSync(backendConfigDir)) {
    fs.mkdirSync(backendConfigDir, { recursive: true });
  }

  // Get the artifact JSON for ABI
  const artifactPath = path.join(__dirname, "../artifacts/contracts/NFTix.sol/NFTix.json");
  
  // Wait a small moment to ensure compiler artifact files are fully written by Hardhat
  console.log("Saving deployment files...");
  
  const deploymentData = {
    address: address,
    network: hre.network.name
  };

  // Write address JSON
  fs.writeFileSync(
    path.join(frontendUtilsDir, "contractAddress.json"),
    JSON.stringify(deploymentData, null, 2)
  );
  fs.writeFileSync(
    path.join(backendConfigDir, "contractAddress.json"),
    JSON.stringify(deploymentData, null, 2)
  );

  console.log("Contract Address files written successfully.");

  // If artifacts exist, extract and write ABI files
  if (fs.existsSync(artifactPath)) {
    const artifact = JSON.parse(fs.readFileSync(artifactPath, "utf8"));
    
    fs.writeFileSync(
      path.join(frontendUtilsDir, "NFTixABI.json"),
      JSON.stringify(artifact.abi, null, 2)
    );
    fs.writeFileSync(
      path.join(backendConfigDir, "NFTixABI.json"),
      JSON.stringify(artifact.abi, null, 2)
    );
    console.log("Contract ABI files written successfully.");
  } else {
    console.log("Warning: Compile artifacts not found. Compile the contract first to copy ABI.");
  }

  console.log("Deployment and setup complete!");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
