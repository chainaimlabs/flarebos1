// Test script to see what GLEIF API actually returns
// Usage: yarn hardhat run scripts/test/testGleifAPI.ts --network coston2
// Or with custom company: COMPANY_NAME="Your Company Name" yarn hardhat run scripts/test/testGleifAPI.ts --network coston2

async function testSingleCompany(companyName: string) {
    console.log(`🔍 Testing GLEIF API for: ${companyName}`);
    console.log("=".repeat(60));
    
    const encodedName = encodeURIComponent(companyName);
    const apiUrl = `https://api.gleif.org/api/v1/lei-records?filter[entity.legalName]=${encodedName}`;
    
    console.log("📡 API URL:", apiUrl);
    console.log("🔗 Encoded URL:", apiUrl);
    
    try {
        console.log("\n⏳ Fetching data...");
        const response = await fetch(apiUrl);
        const data = await response.json();
        
        console.log("\n📊 Response Details:");
        console.log("HTTP Status:", response.status);
        console.log("Content-Type:", response.headers.get('content-type'));
        
        console.log("\n📋 Response Structure:");
        console.log("Has 'data' field:", data.hasOwnProperty('data'));
        console.log("Data array length:", data.data ? data.data.length : "No data field");
        
        if (data.data && data.data.length > 0) {
            console.log("\n✅ Entity Found! Details:");
            const record = data.data[0];
            console.log("LEI:", record.attributes?.lei || "N/A");
            console.log("Legal Name:", record.attributes?.entity?.legalName?.name || "N/A");
            console.log("Status:", record.attributes?.entity?.status || "N/A");
            console.log("Next Renewal Date:", record.attributes?.registration?.nextRenewalDate || "N/A");
            console.log("Registration Status:", record.attributes?.registration?.status || "N/A");
            
            console.log("\n🔧 jq Filter Test:");
            console.log("Current filter would extract:");
            try {
                const extracted = {
                    lei: record.attributes?.lei,
                    name: record.attributes?.entity?.legalName?.name,
                    status: record.attributes?.entity?.status,
                    nextRenewalDate: record.attributes?.registration?.nextRenewalDate
                };
                console.log(JSON.stringify(extracted, null, 2));
            } catch (extractError: any) {
                console.log("❌ Extraction failed:", extractError.message);
            }
        } else {
            console.log("\n❌ No entity found in GLEIF database");
            console.log("\n🔧 jq Filter Test:");
            console.log("Current filter '.data[0]' would fail on:", JSON.stringify(data, null, 2));
            console.log("\n💡 Recommended fallback result:");
            console.log(JSON.stringify({
                lei: "NOT_FOUND",
                name: "Entity not found in GLEIF",
                status: "NOT_FOUND",
                nextRenewalDate: "N/A"
            }, null, 2));
        }
        
        console.log("\n📄 Full Response Data:");
        console.log(JSON.stringify(data, null, 2));
        
    } catch (error: any) {
        console.log("\n💥 Fetch Error:");
        console.log("Error message:", error.message);
        console.log("Error type:", error.name);
        if (error.cause) {
            console.log("Underlying cause:", error.cause);
        }
    }
}

async function testGleifAPI() {
    console.log("🏦 GLEIF API Testing Tool\n");
    
    // Get company name from environment variable or use default
    const customCompany = process.env.COMPANY_NAME;
    
    if (customCompany) {
        console.log(`📝 Testing custom company from COMPANY_NAME environment variable\n`);
        await testSingleCompany(customCompany);
    } else {
        console.log(`📝 Testing default companies (set COMPANY_NAME environment variable for custom testing)\n`);
        
        // Test 1: The failing company
        await testSingleCompany("SREE PALANI ANDAVAR AGROS PRIVATE LIMITED");
        
        console.log("\n" + "=".repeat(80) + "\n");
        
        // Test 2: A working company (Apple)
        await testSingleCompany("APPLE INC.");
        
        console.log("\n" + "=".repeat(80) + "\n");
        
        // Test 3: Another working company (Microsoft)
        await testSingleCompany("MICROSOFT CORPORATION");
    }
    
    // Test 3: Test the jq filters
    console.log("🔧 Testing jq filters:");
    
    console.log("Current jq filter (will fail on empty data):");
    console.log(".data[0] | {lei: .attributes.lei, name: .attributes.entity.legalName.name, status: .attributes.entity.status, nextRenewalDate: .attributes.registration.nextRenewalDate}");
    console.log("❌ Result on empty data: would try to access .data[0] on empty array\n");
    
    console.log("Fixed jq filter (handles empty data):");
    console.log("if (.data | length > 0) then .data[0] | {lei: .attributes.lei, name: .attributes.entity.legalName.name, status: .attributes.entity.status, nextRenewalDate: .attributes.registration.nextRenewalDate} else {lei: \"NOT_FOUND\", name: \"Entity not found\", status: \"NOT_FOUND\", nextRenewalDate: \"N/A\"} end");
    console.log("✅ Result on empty data: {lei: \"NOT_FOUND\", name: \"Entity not found\", status: \"NOT_FOUND\", nextRenewalDate: \"N/A\"}\n");
}

// Run the test
testGleifAPI().then(() => {
    console.log("✅ API testing completed");
}).catch((error) => {
    console.error("❌ API testing failed:", error);
});