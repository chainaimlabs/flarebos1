import { ethers } from "hardhat";
import * as dotenv from "dotenv";

dotenv.config();

async function main() {
    console.log("🚀 Starting full deployment (MockUSDT + TradeFinanceWeb2Json)...");

    const [deployer] = await ethers.getSigners();
    console.log("📝 Deploying with account:", deployer.address);
    console.log("💰 Account balance:", ethers.formatEther(await deployer.provider.getBalance(deployer.address)));

    let deploymentResults: any = {};

    try {
        // Step 1: Deploy MockUSDT
        console.log("🏗️  Step 1: Deploying MockUSDT...");
        const MockUSDT = await ethers.getContractFactory("MockUSDT");
        const mockUSDT = await MockUSDT.deploy();
        await mockUSDT.waitForDeployment();
        const usdtAddress = await mockUSDT.getAddress();
        
        console.log("✅ MockUSDT deployed to:", usdtAddress);
        
        // Step 2: Deploy TradeFinanceWeb2Json
        console.log("🏗️  Step 2: Deploying TradeFinanceWeb2Json...");
        const PLATFORM_TREASURY = deployer.address; // Using deployer as treasury
        
        const TradeFinanceWeb2Json = await ethers.getContractFactory("contracts/TradeFinanceWeb2Json.sol:TradeFinanceWeb2Json");
        const tradeFinance = await TradeFinanceWeb2Json.deploy(
            usdtAddress,
            PLATFORM_TREASURY
        );

        await tradeFinance.waitForDeployment();
        const tradeFinanceAddress = await tradeFinance.getAddress();

        console.log("✅ TradeFinanceWeb2Json deployed to:", tradeFinanceAddress);
        
        // Step 3: Setup initial configuration
        console.log("🔧 Step 3: Setting up initial configuration...");
        
        // Give deployer some USDT for testing
        try {
            await mockUSDT.faucet();
            console.log("✅ Minted test USDT to deployer");
        } catch (error: any) {
            if (error.message.includes("Already have enough tokens")) {
                console.log("✅ Deployer already has enough USDT tokens");
            } else {
                console.log("⚠️  Faucet failed:", error.message);
            }
        }

        deploymentResults = {
            mockUSDT: {
                address: usdtAddress,
                transactionHash: mockUSDT.deploymentTransaction()?.hash
            },
            tradeFinanceWeb2Json: {
                address: tradeFinanceAddress,
                transactionHash: tradeFinance.deploymentTransaction()?.hash
            },
            deployer: deployer.address,
            treasury: PLATFORM_TREASURY,
            network: (await ethers.provider.getNetwork()).name,
            chainId: (await ethers.provider.getNetwork()).chainId,
            timestamp: new Date().toISOString()
        };

        console.log("📋 Full Deployment Summary:");
        console.log(JSON.stringify(deploymentResults, null, 2));

        // Step 4: Basic functionality test
        console.log("🧪 Step 4: Testing basic functionality...");
        
        // Test USDT balance
        const usdtBalance = await mockUSDT.balanceOf(deployer.address);
        console.log("✅ USDT Balance:", ethers.formatUnits(usdtBalance, 6));
        
        // Test TradeFinance view functions
        const nextTradeId = await tradeFinance.nextTradeId();
        console.log("✅ Next Trade ID:", nextTradeId.toString());
        
        const platformFeeRate = await tradeFinance.PLATFORM_FEE_RATE();
        console.log("✅ Platform Fee Rate:", platformFeeRate.toString());

        console.log("🎉 Full deployment completed successfully!");
        
        // Create quick reference commands
        console.log("\n📚 Quick Reference Commands:");
        console.log(`npx hardhat verify --network coston2 ${usdtAddress}`);
        console.log(`npx hardhat verify --network coston2 ${tradeFinanceAddress} "${usdtAddress}" "${PLATFORM_TREASURY}"`);

        return deploymentResults;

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

export { main as deployFullTradeFinance };
