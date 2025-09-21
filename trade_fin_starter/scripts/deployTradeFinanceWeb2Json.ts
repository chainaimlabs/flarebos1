import { ethers } from "hardhat";
import * as dotenv from "dotenv";

dotenv.config();

async function main() {
    console.log("🚀 Starting TradeFinanceWeb2Json deployment...");

    const [deployer] = await ethers.getSigners();
    console.log("📝 Deploying with account:", deployer.address);
    console.log("💰 Account balance:", ethers.formatEther(await deployer.provider.getBalance(deployer.address)));

    // Mock USDT address for testing (you'll need to deploy MockUSDT first or use existing USDT)
    const MOCK_USDT_ADDRESS = "0x1234567890123456789012345678901234567890"; // Replace with actual USDT address
    const PLATFORM_TREASURY = deployer.address; // Using deployer as treasury for testing

    console.log("🏗️  Deploying TradeFinanceWeb2Json contract...");
    
    try {
        // Get contract factory
        const TradeFinanceWeb2Json = await ethers.getContractFactory("TradeFinanceWeb2Json");
        
        // Deploy the contract
        const tradeFinance = await TradeFinanceWeb2Json.deploy(
            MOCK_USDT_ADDRESS,
            PLATFORM_TREASURY
        );

        await tradeFinance.waitForDeployment();
        const address = await tradeFinance.getAddress();

        console.log("✅ TradeFinanceWeb2Json deployed to:", address);
        console.log("📄 Transaction hash:", tradeFinance.deploymentTransaction()?.hash);
        
        // Save deployment info
        const deploymentInfo = {
            contractAddress: address,
            deployer: deployer.address,
            usdtAddress: MOCK_USDT_ADDRESS,
            treasury: PLATFORM_TREASURY,
            network: (await ethers.provider.getNetwork()).name,
            chainId: (await ethers.provider.getNetwork()).chainId,
            timestamp: new Date().toISOString(),
            transactionHash: tradeFinance.deploymentTransaction()?.hash
        };

        console.log("📋 Deployment Summary:");
        console.log(JSON.stringify(deploymentInfo, null, 2));

        // Verify contract functions work
        console.log("🧪 Testing basic contract functions...");
        
        // Test view functions
        const nextTradeId = await tradeFinance.nextTradeId();
        console.log("✅ Next Trade ID:", nextTradeId.toString());
        
        const platformFeeRate = await tradeFinance.PLATFORM_FEE_RATE();
        console.log("✅ Platform Fee Rate:", platformFeeRate.toString());

        console.log("🎉 Deployment completed successfully!");
        
        return {
            contract: tradeFinance,
            address: address,
            deploymentInfo: deploymentInfo
        };

    } catch (error) {
        console.error("❌ Deployment failed:", error);
        throw error;
    }
}

// Handle both direct execution and module import
if (require.main === module) {
    main()
        .then(() => process.exit(0))
        .catch((error) => {
            console.error("💥 Fatal error:", error);
            process.exit(1);
        });
}

export { main as deployTradeFinanceWeb2Json };
