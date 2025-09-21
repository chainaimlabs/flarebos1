/**
 * @file testLEIIntegration.ts
 * @description Test LEI API integration with deployed TradeFinanceWeb2Json contract
 */

import { ethers } from "hardhat";
import {
    prepareAttestationRequestBase,
    submitAttestationRequest,
    retrieveDataAndProofBaseWithRetry,
} from "./utils/fdc";
import * as dotenv from "dotenv";

dotenv.config();

// Environment variables
const { 
    WEB2JSON_VERIFIER_URL_TESTNET, 
    VERIFIER_API_KEY_TESTNET, 
    COSTON2_DA_LAYER_URL 
} = process.env;

// Your deployed contract address
const TRADE_FINANCE_ADDRESS = "0xeD01FD8598ddD16E790caac4c65F7E8e681AB59b";

function getGleifApiUrl(companyName: string): string {
    const encoded = encodeURIComponent(companyName);
    return `https://api.gleif.org/api/v1/lei-records?filter[entity.legalName]=${encoded}`;
}

function getGleifPostProcessJq(): string {
    return `
    {
        lei: .data[0].attributes.lei,
        name: .data[0].attributes.entity.legalName.name,
        status: .data[0].attributes.entity.status,
        nextRenewalDate: .data[0].attributes.entity.nextRenewalDate
    }
    `;
}

function getGleifAbiSignature(): string {
    return `{
        "components": [
            {"internalType": "string", "name": "lei", "type": "string"},
            {"internalType": "string", "name": "name", "type": "string"}, 
            {"internalType": "string", "name": "status", "type": "string"},
            {"internalType": "string", "name": "nextRenewalDate", "type": "string"}
        ],
        "name": "LEIDataTransportObject",
        "type": "tuple"
    }`;
}

async function processLEIAttestation(companyName: string) {
    console.log(`🔍 Processing LEI attestation for: ${companyName}`);
    
    // Prepare GLEIF API request
    const gleifApiUrl = getGleifApiUrl(companyName);
    console.log(`📡 GLEIF API URL: ${gleifApiUrl}`);
    
    const requestBody = {
        url: gleifApiUrl,
        httpMethod: "GET",
        headers: "{}",
        queryParams: "{}",
        body: "{}",
        postProcessJq: getGleifPostProcessJq(),
        abiSignature: getGleifAbiSignature()
    };
    
    // Prepare attestation
    const url = `${WEB2JSON_VERIFIER_URL_TESTNET}Web2Json/prepareRequest`;
    const apiKey = VERIFIER_API_KEY_TESTNET;
    
    console.log("🔧 Preparing attestation request...");
    const data = await prepareAttestationRequestBase(
        url, 
        apiKey, 
        "Web2Json", 
        "PublicWeb2", 
        requestBody
    );
    
    if (!data.abiEncodedRequest) {
        throw new Error(`LEI attestation failed: Invalid verifier response. Status: ${data.status || 'Unknown'}`);
    }
    
    console.log("✅ LEI attestation prepared");
    
    // Submit attestation
    console.log("📤 Submitting attestation request...");
    const roundId = await submitAttestationRequest(data.abiEncodedRequest);
    console.log(`✅ LEI submitted to round ${roundId}`);
    
    // Retrieve proof
    console.log("🔄 Retrieving proof...");
    const proofUrl = `${COSTON2_DA_LAYER_URL}api/v1/fdc/proof-by-request-round-raw`;
    const proof = await retrieveDataAndProofBaseWithRetry(proofUrl, data.abiEncodedRequest, roundId);
    
    console.log("✅ LEI proof retrieved successfully");
    return proof;
}

async function main() {
    // Test companies (you can change this)
    const companyName = process.env.COMPANY_NAME || "Apple Inc.";
    
    console.log("🧪 Testing LEI API integration with TradeFinanceWeb2Json");
    console.log("=".repeat(60));
    console.log(`📊 Testing company: ${companyName}`);
    
    try {
        const [deployer] = await ethers.getSigners();
        console.log(`👤 Using account: ${deployer.address}`);
        
        // Get contract instance
        const tradeFinance = await ethers.getContractAt(
            "contracts/TradeFinanceWeb2Json.sol:TradeFinanceWeb2Json", 
            TRADE_FINANCE_ADDRESS
        );
        console.log(`📄 Contract loaded: ${TRADE_FINANCE_ADDRESS}`);
        
        // Check initial state
        const initialRecords = await tradeFinance.getAllLEIRecords();
        console.log(`📋 Initial LEI records count: ${initialRecords.length}`);
        
        // Process LEI attestation
        console.log("\\n=== STEP 1: FDC LEI Attestation ===");
        const proof = await processLEIAttestation(companyName);
        
        // Submit to contract
        console.log("\\n=== STEP 2: Submit to Contract ===");
        console.log("📤 Calling addLEIRecord...");
        
        const tx = await tradeFinance.addLEIRecord(proof, {
            gasLimit: 500000 // Set gas limit to avoid estimation issues
        });
        
        console.log(`⏳ Transaction submitted: ${tx.hash}`);
        const receipt = await tx.wait();
        console.log(`✅ Transaction confirmed in block: ${receipt.blockNumber}`);
        
        // Verify the record was added
        console.log("\\n=== STEP 3: Verification ===");
        const finalRecords = await tradeFinance.getAllLEIRecords();
        console.log(`📋 Final LEI records count: ${finalRecords.length}`);
        
        if (finalRecords.length > initialRecords.length) {
            const newRecord = finalRecords[finalRecords.length - 1];
            console.log("🎉 New LEI record added:");
            console.log(`   LEI: ${newRecord.lei}`);
            console.log(`   Name: ${newRecord.name}`);
            console.log(`   Status: ${newRecord.status}`);
            console.log(`   Compliant: ${newRecord.isCompliant}`);
            console.log(`   Next Renewal: ${newRecord.nextRenewalDate}`);
            
            // Test compliance check
            const isCompliant = await tradeFinance.isEntityCompliant(newRecord.lei);
            console.log(`✅ Compliance check result: ${isCompliant}`);
        }
        
        console.log("\\n🎉 LEI API test completed successfully!");
        
    } catch (error) {
        console.error("❌ LEI API test failed:", error);
        throw error;
    }
}

if (require.main === module) {
    main()
        .then(() => process.exit(0))
        .catch((error) => {
            console.error("💥 Fatal error:", error);
            process.exit(1);
        });
}

export { main };
