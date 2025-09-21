const hre = require("hardhat");

async function main() {
  console.log("Available networks:");
  console.log(Object.keys(hre.config.networks));
  console.log("\nCurrent network:", hre.network.name);
  console.log("Network config:", hre.network.config);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
