// Test script to validate GLEIF API response and JQ filter
import fetch from 'node-fetch';

async function testGleifApiAndJqFilter() {
    const apiUrl = "https://api.gleif.org/api/v1/lei-records?filter[entity.legalName]=SREE%20PALANI%20ANDAVAR%20AGROS%20PRIVATE%20LIMITED%27";
    
    try {
        console.log("Testing GLEIF API call...");
        const response = await fetch(apiUrl);
        const data = await response.json();
        
        console.log("Raw API Response:");
        console.log(JSON.stringify(data, null, 2));
        
        // Test the JQ filter logic manually
        if (data.data && data.data.length > 0) {
            const extractedData = {
                lei: data.data[0].attributes.lei,
                name: data.data[0].attributes.entity.legalName.name,
                jurisdiction: data.data[0].attributes.entity.jurisdiction,
                status: data.data[0].attributes.entity.status
            };
            
            console.log("\nExtracted Data (simulating JQ filter):");
            console.log(JSON.stringify(extractedData, null, 2));
            
            // Validate expected values
            console.log("\nValidation:");
            console.log("LEI:", extractedData.lei === "894500Q32QG6KKGMMI95" ? "✓" : "✗");
            console.log("Name:", extractedData.name === "SREE PALANI ANDAVAR AGROS PRIVATE LIMITED" ? "✓" : "✗");
            console.log("Jurisdiction:", extractedData.jurisdiction === "IN" ? "✓" : "✗");
            console.log("Status:", extractedData.status === "ACTIVE" ? "✓" : "✗");
        } else {
            console.log("No data found in API response");
        }
        
    } catch (error) {
        console.error("Error testing GLEIF API:", error);
    }
}

testGleifApiAndJqFilter();
