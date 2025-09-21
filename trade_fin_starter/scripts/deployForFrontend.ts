import { ethers } from "hardhat";
import fs from 'fs';
import path from 'path';

// Import demo addresses for Flare Coston2 testnet
const DEMO_ADDRESSES = {
  SELLER: '0x9281B31230C735867a2Fd62aF8ec816Cc1714521',
  BUYER: '0x139E4d70f435d8c2d17400566DB8cB0d7483bf30',
  FINANCIER: '0x139E4d70f435d8c2d17400566DB8cB0d7483bf30',
  MARKETPLACE_ADMIN: '',
};

async function main() {
    console.log("🚀 Deploying contracts for frontend integration...");

    const [deployer] = await ethers.getSigners();
    console.log("📝 Deploying with account:", deployer.address);
    console.log("💰 Account balance:", ethers.formatEther(await deployer.provider.getBalance(deployer.address)));

    try {
        // Step 1: Deploy MockUSDT
        console.log("🏗️  Step 1: Deploying MockUSDT...");
        const MockUSDT = await ethers.getContractFactory("MockUSDT");
        const mockUSDT = await MockUSDT.deploy();
        await mockUSDT.waitForDeployment();
        const usdtAddress = await mockUSDT.getAddress();
        
        console.log("✅ MockUSDT deployed to:", usdtAddress);
        
        // Step 2: Deploy SimpleTradeEscrow with demo addresses
        console.log("🏗️  Step 2: Deploying SimpleTradeEscrow with demo addresses...");
        const PLATFORM_TREASURY = DEMO_ADDRESSES.FINANCIER; // Using financier as treasury
        const FDC_VERIFIER = DEMO_ADDRESSES.SELLER; // Using seller as FDC verifier for demo
        
        const SimpleTradeEscrow = await ethers.getContractFactory("SimpleTradeEscrow");
        const tradeEscrow = await SimpleTradeEscrow.deploy(
            usdtAddress,
            FDC_VERIFIER,
            PLATFORM_TREASURY
        );

        await tradeEscrow.waitForDeployment();
        const tradeEscrowAddress = await tradeEscrow.getAddress();

        console.log("✅ SimpleTradeEscrow deployed with demo addresses:");
        console.log(`   - Treasury: ${PLATFORM_TREASURY} (Demo Financier)`);
        console.log(`   - FDC Verifier: ${FDC_VERIFIER} (Demo Seller)`);
        console.log(`   - Default Seller: ${DEMO_ADDRESSES.SELLER}`);
        console.log(`   - Default Buyer: ${DEMO_ADDRESSES.BUYER}`);
        
        // Step 3: Give deployer some USDT for testing
        console.log("🔧 Step 3: Setting up test tokens...");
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

        // Step 4: Create environment file
        console.log("📄 Step 4: Creating environment configuration...");
        
        const envContent = `# Contract addresses - Deployed on Flare Coston2
NEXT_PUBLIC_SIMPLE_TRADE_ESCROW_ADDRESS=${tradeEscrowAddress}
NEXT_PUBLIC_MOCK_USDT_ADDRESS=${usdtAddress}

# Demo addresses for Flare Coston2 testnet
# Seller: ${DEMO_ADDRESSES.SELLER}
# Buyer: ${DEMO_ADDRESSES.BUYER} 
# Financier: ${DEMO_ADDRESSES.FINANCIER}
# Marketplace Admin: ${DEMO_ADDRESSES.MARKETPLACE_ADMIN || 'TBD'}

# Network: Flare Coston2 (Chain ID: 114)
# Deployed by: ${deployer.address}
# Deployment date: ${new Date().toISOString()}
`;

        const frontendEnvPath = path.join(__dirname, '../frontend/.env.local');
        fs.writeFileSync(frontendEnvPath, envContent);
        console.log("✅ Environment file created at:", frontendEnvPath);

        const deploymentResults = {
            mockUSDT: {
                address: usdtAddress,
                transactionHash: mockUSDT.deploymentTransaction()?.hash
            },
            simpleTradeEscrow: {
                address: tradeEscrowAddress,
                transactionHash: tradeEscrow.deploymentTransaction()?.hash
            },
            deployer: deployer.address,
            treasury: PLATFORM_TREASURY,
            fdcVerifier: FDC_VERIFIER,
            network: (await ethers.provider.getNetwork()).name,
            chainId: (await ethers.provider.getNetwork()).chainId,
            timestamp: new Date().toISOString()
        };

        console.log("\n📋 Deployment Summary:");
        console.log(JSON.stringify(deploymentResults, null, 2));

        console.log("\n🎉 Deployment completed successfully!");
        
        console.log("\n📚 Next Steps:");
        console.log("1. The environment file has been created automatically");
        console.log("2. Start your frontend: cd frontend && npm run dev");
        console.log("3. Connect your wallet and switch to Flare Coston2");
        console.log("4. Use the faucet to get test USDT tokens");
        console.log("5. Create and fund trades using real blockchain transactions!");

        console.log("\n🔗 Contract Verification Commands:");
        console.log(`npx hardhat verify --network coston2 ${usdtAddress}`);
        console.log(`npx hardhat verify --network coston2 ${tradeEscrowAddress} "${usdtAddress}" "${FDC_VERIFIER}" "${PLATFORM_TREASURY}"`);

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

export { main as deployContractsForFrontend };
