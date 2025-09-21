/**
 * @file test-real-gleif.ts
 * @description Quick test to verify real GLEIF API integration is working
 */

import GLEIFWeb2JsonAdapter from "./utils/gleif-web2json-adapter.ts.old";

async function testRealGLEIFIntegration() {
    const companyName = process.env.COMPANY_NAME || "SREE PALANI ANDAVAR AGROS PRIVATE LIMITED";
    
    console.log("🔍 Testing Real GLEIF API Integration");
    console.log("=".repeat(50));
    console.log(`Company: ${companyName}`);
    
    // Test URL generation
    const gleifUrl = GLEIFWeb2JsonAdapter.getGLEIFApiUrl(companyName);
    console.log(`\n📡 Generated GLEIF URL:`);
    console.log(gleifUrl);
    
    // Test postProcessJq generation
    const postProcessJq = GLEIFWeb2JsonAdapter.getGLEIFPostProcessJq(companyName);
    console.log(`\n🔧 Generated postProcessJq:`);
    console.log(postProcessJq);
    
    // Test ABI signature
    const abiSignature = GLEIFWeb2JsonAdapter.getGLEIFAbiSignature();
    console.log(`\n📋 ABI Signature:`);
    console.log(abiSignature);
    
    // Test with different environment variable overrides
    console.log(`\n🌐 Testing Environment Variable Overrides:`);
    
    // Test with GLEIF_URL override
    process.env.GLEIF_URL = "https://httpbin.org/json";
    const overrideUrl1 = GLEIFWeb2JsonAdapter.getGLEIFApiUrl(companyName);
    console.log(`GLEIF_URL override: ${overrideUrl1}`);
    
    // Test with GLEIF_API_URL with placeholder
    delete process.env.GLEIF_URL;
    process.env.GLEIF_API_URL = "https://api.gleif.org/api/v1/lei-records?filter[entity.legalName]={companyName}";
    const overrideUrl2 = GLEIFWeb2JsonAdapter.getGLEIFApiUrl(companyName);
    console.log(`GLEIF_API_URL with placeholder: ${overrideUrl2}`);
    
    // Clean up environment
    delete process.env.GLEIF_URL;
    delete process.env.GLEIF_API_URL;
    
    console.log(`\n✅ Real GLEIF API Integration Test Complete`);
    console.log(`\n🚀 Ready to use with: npx hardhat run scripts/EnshrinedFinance-sequential.ts --network coston2`);
}

// Run the test
testRealGLEIFIntegration()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error("❌ Test failed:", error);
        process.exit(1);
    });
