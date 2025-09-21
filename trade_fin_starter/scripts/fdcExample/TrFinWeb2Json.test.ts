import { run, web3 } from "hardhat";
import { TrFinEntityRegistryInstance } from "../../typechain-types";
import {
    prepareAttestationRequestBase,
    submitAttestationRequest,
    retrieveDataAndProofBaseWithRetry,
} from "../utils/fdc";

const TrFinEntityRegistry = artifacts.require("TrFinEntityRegistry");

const { WEB2JSON_VERIFIER_URL_TESTNET, VERIFIER_API_KEY_TESTNET, COSTON2_DA_LAYER_URL } = process.env;

// Test configuration
const apiUrl = "https://api.gleif.org/api/v1/lei-records?filter[entity.legalName]=SREE%20PALANI%20ANDAVAR%20AGROS%20PRIVATE%20LIMITED%27";
const postProcessJq = `{lei: .data[0].attributes.lei, name: .data[0].attributes.entity.legalName.name, jurisdiction: .data[0].attributes.entity.jurisdiction, status: .data[0].attributes.entity.status}`;
const httpMethod = "GET";
const headers = "{}";
const queryParams = "{}";
const body = "{}";
const abiSignature = `{"components": [{"internalType": "string", "name": "lei", "type": "string"},{"internalType": "string", "name": "name", "type": "string"},{"internalType": "string", "name": "jurisdiction", "type": "string"},{"internalType": "string", "name": "status", "type": "string"}],"name": "task","type": "tuple"}`;

// Configuration constants
const attestationTypeBase = "Web2Json";
const sourceIdBase = "PublicWeb2";
const verifierUrlBase = WEB2JSON_VERIFIER_URL_TESTNET;

async function testPrepareAttestationRequest() {
    console.log("=== Testing Attestation Request Preparation ===");
    
    const requestBody = {
        url: apiUrl,
        httpMethod: httpMethod,
        headers: headers,
        queryParams: queryParams,
        body: body,
        postProcessJq: postProcessJq,
        abiSignature: abiSignature,
    };

    const url = `${verifierUrlBase}Web2Json/prepareRequest`;
    const apiKey = VERIFIER_API_KEY_TESTNET;

    try {
        const result = await prepareAttestationRequestBase(url, apiKey, attestationTypeBase, sourceIdBase, requestBody);
        console.log("✓ Attestation request prepared successfully");
        console.log("Request body:", JSON.stringify(requestBody, null, 2));
        return result;
    } catch (error) {
        console.error("✗ Failed to prepare attestation request:", error);
        throw error;
    }
}

async function testRetrieveDataAndProof(abiEncodedRequest: string, roundId: number) {
    console.log("=== Testing Data and Proof Retrieval ===");
    
    const url = `${COSTON2_DA_LAYER_URL}api/v1/fdc/proof-by-request-round-raw`;
    console.log("Data availability URL:", url);
    
    try {
        const result = await retrieveDataAndProofBaseWithRetry(url, abiEncodedRequest, roundId);
        console.log("✓ Data and proof retrieved successfully");
        return result;
    } catch (error) {
        console.error("✗ Failed to retrieve data and proof:", error);
        throw error;
    }
}

async function testContractDeployment() {
    console.log("=== Testing Contract Deployment ===");
    
    const args: any[] = [];
    
    try {
        const entityRegistry: TrFinEntityRegistryInstance = await TrFinEntityRegistry.new(...args);
        console.log("✓ TrFinEntityRegistry deployed successfully to:", entityRegistry.address);
        
        // Try to verify the contract
        try {
            await run("verify:verify", {
                address: entityRegistry.address,
                constructorArguments: args,
            });
            console.log("✓ Contract verified successfully");
        } catch (e: any) {
            console.log("⚠ Contract verification failed (this is normal on testnets):", e.message);
        }
        
        return entityRegistry;
    } catch (error) {
        console.error("✗ Contract deployment failed:", error);
        throw error;
    }
}

async function testContractInteraction(entityRegistry: TrFinEntityRegistryInstance, proof: any) {
    console.log("=== Testing Contract Interaction ===");
    
    console.log("Proof hex:", proof.response_hex);

    try {
        // Get the response type from the artifact
        const IWeb2JsonVerification = await artifacts.require("IWeb2JsonVerification");
        const responseType = IWeb2JsonVerification._json.abi[0].inputs[0].components[1];
        console.log("Response type:", JSON.stringify(responseType, null, 2));

        const decodedResponse = web3.eth.abi.decodeParameter(responseType, proof.response_hex);
        console.log("Decoded proof:", JSON.stringify(decodedResponse, null, 2));
        
        // Check initial state
        const initialCount = await entityRegistry.getEntityCount();
        console.log("Initial entity count:", initialCount.toString());
        
        // Add entity
        const transaction = await entityRegistry.addEntity({
            merkleProof: proof.proof,
            data: decodedResponse,
        });
        console.log("✓ Entity added successfully. Transaction:", transaction.tx);
        
        // Verify entity was added
        const newCount = await entityRegistry.getEntityCount();
        console.log("New entity count:", newCount.toString());
        
        // Get all entities
        const allEntities = await entityRegistry.getAllEntities();
        console.log("All registered entities:");
        allEntities.forEach((entity: any, index: number) => {
            console.log(`  ${index + 1}. LEI: ${entity.lei}`);
            console.log(`     Name: ${entity.name}`);
            console.log(`     Jurisdiction: ${entity.jurisdiction}`);
            console.log(`     Status: ${entity.status}`);
        });
        
        // Test entity lookup
        if (allEntities.length > 0) {
            const firstEntity = allEntities[0];
            const retrievedEntity = await entityRegistry.getEntityByLei(firstEntity.lei);
            console.log("✓ Entity retrieval by LEI successful");
            
            const exists = await entityRegistry.entityExists(firstEntity.lei);
            console.log("✓ Entity existence check:", exists ? "exists" : "not found");
        }
        
    } catch (error) {
        console.error("✗ Contract interaction failed:", error);
        throw error;
    }
}

async function runIntegrationTest() {
    console.log("🚀 Starting TrFinWeb2Json Integration Test");
    console.log("=".repeat(50));
    
    try {
        // Step 1: Prepare attestation request
        const attestationData = await testPrepareAttestationRequest();
        
        // Step 2: Submit attestation request
        console.log("=== Submitting Attestation Request ===");
        const roundId = await submitAttestationRequest(attestationData.abiEncodedRequest);
        console.log("✓ Attestation submitted. Round ID:", roundId);
        
        // Step 3: Retrieve proof
        const proof = await testRetrieveDataAndProof(attestationData.abiEncodedRequest, roundId);
        
        // Step 4: Deploy contract
        const entityRegistry = await testContractDeployment();
        
        // Step 5: Interact with contract
        await testContractInteraction(entityRegistry, proof);
        
        console.log("=".repeat(50));
        console.log("🎉 Integration test completed successfully!");
        
    } catch (error) {
        console.log("=".repeat(50));
        console.error("❌ Integration test failed:", error);
        process.exit(1);
    }
}

// Export for manual testing
export {
    testPrepareAttestationRequest,
    testRetrieveDataAndProof,
    testContractDeployment,
    testContractInteraction,
    runIntegrationTest
};

// Run if called directly
if (require.main === module) {
    runIntegrationTest().then(() => {
        process.exit(0);
    });
}
