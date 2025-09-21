import { ethers } from "hardhat";

async function main() {
    console.log("Simple test script");
    const accounts = await ethers.getSigners();
    console.log("Account:", accounts[0].address);
    console.log("Network:", (await ethers.provider.getNetwork()).name);
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });