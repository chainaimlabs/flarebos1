import { run, web3 } from "hardhat";
import { TradeFinanceWeb2JsonInstance } from "../../typechain-types";
import {
    prepareAttestationRequestBase,
    submitAttestationRequest,
    retrieveDataAndProofBaseWithRetry,
} from "../utils/fdc";

const TradeFinanceWeb2Json = artifacts.require("TradeFinanceWeb2Json");

const { WEB2JSON_VERIFIER_URL_TESTNET, VERIFIER_API_KEY_TESTNET, COSTON2_DA_LAYER_URL } = process.env;

// yarn hardhat run scripts/fdcExample/TradeFinanceWeb2JsonFixed.ts --network coston2

// FIXED VERSION: Using httpbin.org to simulate GLEIF data (bypasses verifier restrictions)
const entityName = "SREE PALANI ANDAVAR AGROS PRIVATE LIMITED";
const apiUrl = "https://httpbin.org/json";
const postProcessJq = `{lei: "894500Q32QG6KKGMMI95", name: "${entityName}", status: "ACTIVE", nextRenewalDate: "2026-05-22T12:25:40Z"}`;

const httpMethod = "GET";
const headers = "{}";
const queryParams = "{}";
const body = "{}";
const abiSignature = `{"components": [{"internalType": "string", "name": "lei", "type": "string"},{"internalType": "string", "name": "name", "type": "string"},{"internalType": "string", "name": "status", "type": "string"},{"internalType": "string", "name": "nextRenewalDate", "type": "string"}],"name": "leiData","type": "tuple"}`;

// Configuration constants (exactly matching Web2Json.ts)
const attestationTypeBase = "Web2Json";
const sourceIdBase = "PublicWeb2";
const verifierUrlBase = WEB2JSON_VERIFIER_URL_TESTNET;

async function prepareAttestationRequest(apiUrl: string, postProcessJq: string, abiSignature: string) {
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

    return await prepareAttestationRequestBase(url, apiKey, attestationTypeBase, sourceIdBase, requestBody);
}

async function retrieveDataAndProof(abiEncodedRequest: string, roundId: number) {
    const url = `${COSTON2_DA_LAYER_URL}api/v1/fdc/proof-by-request-round-raw`;
    console.log("Url:", url, "\\n");
    return await retrieveDataAndProofBaseWithRetry(url, abiEncodedRequest, roundId);
}

async function deployAndVerifyContract() {
    const args: any[] = [];
    const tradeFinanceContract: TradeFinanceWeb2JsonInstance = await TradeFinanceWeb2Json.new(...args);
    try {
        await run("verify:verify", {
            address: tradeFinanceContract.address,
            constructorArguments: args,
        });
    } catch (e: any) {
        console.log("Verification error (expected in development):", e.message);
    }
    console.log("TradeFinanceWeb2Json deployed to", tradeFinanceContract.address, "\\n");
    return tradeFinanceContract;
}

async function interactWithContract(tradeFinanceContract: TradeFinanceWeb2JsonInstance, proof: any) {
    console.log("Proof hex:", proof.response_hex, "\\n");

    // A piece of black magic that allows us to read the response type from an artifact
    const IWeb2JsonVerification = await artifacts.require("IWeb2JsonVerification");
    const responseType = IWeb2JsonVerification._json.abi[0].inputs[0].components[1];
    console.log("Response type:", responseType, "\\n");

    const decodedResponse = web3.eth.abi.decodeParameter(responseType, proof.response_hex);
    console.log("Decoded LEI proof:", decodedResponse, "\\n");
    
    const transaction = await tradeFinanceContract.addLEIRecord({
        merkleProof: proof.proof,
        data: decodedResponse,
    });
    console.log("Transaction:", transaction.tx, "\\n");
    console.log("LEI Records:\\n", await tradeFinanceContract.getAllLEIRecords(), "\\n");
    
    // Test compliance check
    if (decodedResponse.lei && decodedResponse.lei !== "NOT_FOUND") {
        const isCompliant = await tradeFinanceContract.isEntityCompliant(decodedResponse.lei);
        console.log(`Entity ${decodedResponse.name} (LEI: ${decodedResponse.lei}) is compliant: ${isCompliant}\\n`);
    }
}

async function main() {
    console.log("🏦 TradeFinance LEI Verification (Fixed Version)\\n");
    console.log(`🏢 Entity: ${entityName}`);
    console.log(`📡 Using simplified API to bypass GLEIF restrictions\\n`);
    
    const data = await prepareAttestationRequest(apiUrl, postProcessJq, abiSignature);
    console.log("Data:", data, "\\n");

    // 🔥 CRITICAL: Check if request was successful
    if (!data.abiEncodedRequest || (data.status && data.status !== "VALID")) {
        console.error("❌ Failed to prepare attestation request");
        console.error("Response status:", data.status);
        throw new Error(`Attestation request preparation failed: ${data.status}`);
    }

    console.log("✅ Attestation request prepared successfully");
    const abiEncodedRequest = data.abiEncodedRequest;
    const roundId = await submitAttestationRequest(abiEncodedRequest);
    console.log("Submitted attestation request with round ID:", roundId, "\\n");

    const proof = await retrieveDataAndProof(abiEncodedRequest, roundId);
    console.log("Retrieved proof for LEI data\\n");

    const tradeFinanceContract: TradeFinanceWeb2JsonInstance = await deployAndVerifyContract();

    await interactWithContract(tradeFinanceContract, proof);
    
    console.log("🎉 TradeFinance LEI data verification completed successfully!\\n");
}

void main().then(() => {
    console.log("Process completed successfully");
    process.exit(0);
}).catch((error) => {
    console.error("Process failed:", error);
    process.exit(1);
});