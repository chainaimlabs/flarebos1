import { ethers } from "hardhat";

async function main() {
    console.log("🔧 Testing Enhanced Trade Finance compilation...");
    
    try {
        // Test InstrumentRWA compilation
        console.log("📄 Compiling InstrumentRWA...");
        const InstrumentRWA = await ethers.getContractFactory("InstrumentRWA");
        console.log("✅ InstrumentRWA compiled successfully");
        
        // Test EnhancedTradeEscrow compilation
        console.log("🏦 Compiling EnhancedTradeEscrow...");
        const EnhancedTradeEscrow = await ethers.getContractFactory("EnhancedTradeEscrow");
        console.log("✅ EnhancedTradeEscrow compiled successfully");
        
        console.log("\n🎯 All contracts compiled successfully!");
        console.log("Ready for deployment to Coston2");
        
    } catch (error) {
        console.error("❌ Compilation error:", error);
        throw error;
    }
}

main()
    .then(() => {
        console.log("🚀 Compilation test complete!");
        process.exit(0);
    })
    .catch((error) => {
        console.error("❌ Test failed:", error);
        process.exit(1);
    });
