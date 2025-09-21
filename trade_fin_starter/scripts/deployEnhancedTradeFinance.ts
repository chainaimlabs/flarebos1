import { ethers } from "hardhat";

async function main() {
    console.log("🚀 Deploying Enhanced Trade Finance with RWA NFT...");
    
    const [deployer] = await ethers.getSigners();
    console.log("Deploying with account:", deployer.address);
    
    // Deploy MockUSDT first
    console.log("📄 Deploying MockUSDT...");
    const MockUSDT = await ethers.getContractFactory("MockUSDT");
    const mockUSDT = await MockUSDT.deploy();
    await mockUSDT.waitForDeployment();
    const mockUSDTAddress = await mockUSDT.getAddress();
    console.log("✅ MockUSDT deployed to:", mockUSDTAddress);
    
    // Deploy InstrumentRWA
    console.log("🎯 Deploying InstrumentRWA NFT contract...");
    const InstrumentRWA = await ethers.getContractFactory("InstrumentRWA");
    const instrumentRWA = await InstrumentRWA.deploy();
    await instrumentRWA.waitForDeployment();
    const instrumentRWAAddress = await instrumentRWA.getAddress();
    console.log("✅ InstrumentRWA deployed to:", instrumentRWAAddress);
    
    // Mock FDC Verifier (placeholder)
    const mockFDCVerifier = "0x0000000000000000000000000000000000000001";
    
    // Treasury address (deployer for now)
    const treasuryAddress = deployer.address;
    
    // Deploy EnhancedTradeEscrow
    console.log("🏦 Deploying EnhancedTradeEscrow...");
    const EnhancedTradeEscrow = await ethers.getContractFactory("EnhancedTradeEscrow");
    const tradeEscrow = await EnhancedTradeEscrow.deploy(
        mockUSDTAddress,
        mockFDCVerifier,
        treasuryAddress
    );
    await tradeEscrow.waitForDeployment();
    const tradeEscrowAddress = await tradeEscrow.getAddress();
    console.log("✅ EnhancedTradeEscrow deployed to:", tradeEscrowAddress);
    
    // Set up cross-contract permissions
    console.log("🔗 Setting up contract permissions...");
    
    // Allow trade escrow to mint RWA NFTs
    await instrumentRWA.setTradeEscrow(tradeEscrowAddress);
    console.log("✅ InstrumentRWA escrow permission set");
    
    // Set RWA contract in trade escrow
    await tradeEscrow.setInstrumentRWA(instrumentRWAAddress);
    console.log("✅ EnhancedTradeEscrow RWA contract set");
    
    // Mint some test USDT to deployer
    console.log("💰 Minting test USDT...");
    await mockUSDT.mint(deployer.address, ethers.parseUnits("100000", 6));
    console.log("✅ Minted 100,000 USDT to deployer");
    
    console.log("\n🎯 DEPLOYMENT SUMMARY:");
    console.log("========================");
    console.log("MockUSDT:", mockUSDTAddress);
    console.log("InstrumentRWA:", instrumentRWAAddress);
    console.log("EnhancedTradeEscrow:", tradeEscrowAddress);
    console.log("Treasury:", treasuryAddress);
    console.log("========================");
    
    // Save addresses to .env format
    console.log("\n📝 Add these to your .env.local:");
    console.log(`NEXT_PUBLIC_USDT_ADDRESS=${mockUSDTAddress}`);
    console.log(`NEXT_PUBLIC_TRADE_ESCROW_ADDRESS=${tradeEscrowAddress}`);
    console.log(`NEXT_PUBLIC_INSTRUMENT_RWA_ADDRESS=${instrumentRWAAddress}`);
    console.log(`NEXT_PUBLIC_TREASURY_ADDRESS=${treasuryAddress}`);
    
    console.log("\n🚀 Ready for frontend integration!");
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });
