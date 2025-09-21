/**
 * @file TradeFinance-sequential.ts
 * @description Sequential attestation approach following working Flare examples
 */

import { run, web3 } from "hardhat";
import { TradeFinanceInstance } from "../typechain-types";
import {
    prepareAttestationRequestBase,
    submitAttestationRequest,
    retrieveDataAndProofBaseWithRetry,
} from "./utils/fdc";
<<<<<<< HEAD
import GLEIFWeb2JsonAdapter, { WEB2JSON_CONFIG } from "./utils/gleif-web2json-adapter.ts.old";
=======
import { getGleifApiUrl, postProcessJq,abiSignature } from "./TradeFinance_Web2Json";
>>>>>>> 7011ad2a234d344fc9528c0a9824d6a5ab63d962

// Environment variables
const { 
    WEB2JSON_VERIFIER_URL_TESTNET, 
    VERIFIER_API_KEY_TESTNET, 
    COSTON2_DA_LAYER_URL 
} = process.env;

const attestationTypeBase = "Web2Json";
const sourceIdBase = "PublicWeb2";
const verifierUrlBase = WEB2JSON_VERIFIER_URL_TESTNET;



/*
async function processSequentialAttestation(
    attestationType: string,
    sourceId: string,
    requestBody: any,
    abiSignature: string
) {
    console.log(`Processing ${attestationType} attestation...`);
    
    // Prepare attestation (following Web2Json.ts pattern exactly)

    const apiKey = VERIFIER_API_KEY_TESTNET;
    
    const data = await prepareAttestationRequestBase(
        url, 
        apiKey, 
        "Web2Json", 
        sourceId, 
        requestBody
    );
    
    // CRITICAL: Check if the verifier response is valid
    if (!data.abiEncodedRequest) {
        const errorMsg = `${attestationType} attestation failed: Verifier returned invalid response. Status: ${data.status || 'Unknown'}. This usually indicates a problem with the request parameters or the external API.`;
        console.error(errorMsg);
        console.error('Request body that caused the error:', JSON.stringify(requestBody, null, 2));
        throw new Error(errorMsg);
    }
    
    // Additional validation for status
    if (data.status && data.status !== 'VALID') {
        const errorMsg = `${attestationType} attestation failed: Verifier returned status '${data.status}'. Expected 'VALID'.`;
        console.error(errorMsg);
        throw new Error(errorMsg);
    }
    
    console.log(`${attestationType} attestation prepared`);
    
    // Submit attestation
    const roundId = await submitAttestationRequest(data.abiEncodedRequest);
    console.log(`${attestationType} submitted to round ${roundId}`);
    
    // Retrieve proof (using -raw endpoint like working examples)
    const proofUrl = `${COSTON2_DA_LAYER_URL}api/v1/fdc/proof-by-request-round-raw`;
    const proof = await retrieveDataAndProofBaseWithRetry(proofUrl, data.abiEncodedRequest, roundId);
    
    console.log(`${attestationType} proof retrieved successfully`);
    return proof;
}
    */

async function prepareAttestationRequest(apiUrl: string, postProcessJq: string, abiSignature: string) {
    const gleifRequestBody = {
            url: apiUrl,
            httpMethod: "GET",
            headers: "{}"   ,         
            queryParams: "{}",
            body: "{}",
            postProcessJq: postProcessJq,
            abiSignature: abiSignature 
        };

    const url = `${verifierUrlBase}Web2Json/prepareRequest`;
    const apiKey = VERIFIER_API_KEY_TESTNET;

    return await prepareAttestationRequestBase(url, apiKey, attestationTypeBase, sourceIdBase, gleifRequestBody);
}

async function retrieveDataAndProof(abiEncodedRequest: string, roundId: number) {
    const url = `${COSTON2_DA_LAYER_URL}api/v1/fdc/proof-by-request-round-raw`;
    console.log("Url:", url, "n");
    return await retrieveDataAndProofBaseWithRetry(url, abiEncodedRequest, roundId);
}

async function main() {
    // Move artifacts.require inside the main function to avoid top-level execution issues
    const TradeFinance = artifacts.require("TradeFinance");
    
    const companyName = process.env.COMPANY_NAME || "SREE PALANI ANDAVAR AGROS PRIVATE LIMITED";
    const instrumentName = process.env.INSTRUMENT_NAME || "BL_VALID_12345";
    const loanAmount = process.env.LOAN_AMOUNT || "1";
    
    const accounts = await web3.eth.getAccounts();
    const borrowerAddress = accounts[0];
    
    console.log("TradeFinance - Sequential Attestation Test");
    console.log("=".repeat(50));
    
    try {
        // Deploy and fund contract
        const contract: TradeFinanceInstance = await TradeFinance.new();
        console.log("Contract deployed to:", contract.address);
        
        const fundAmount = web3.utils.toWei("2", "ether");
        await contract.fundPool({ value: fundAmount });
        console.log("Pool funded with 2 FLR");
        
        // Process GLEIF attestation (first) - USING REAL GLEIF API
        console.log("\\n=== STEP 1: GLEIF Attestation (REAL API) ===");
        const gleifApiUrl = getGleifApiUrl(companyName);
        console.log(`[GLEIF] API URL: ${gleifApiUrl}`);
<<<<<<< HEAD

        
        const gleifRequestBody = {
            url: gleifApiUrl,
            httpMethod: "GET",
            headers: "{}",
            queryParams: "{}",
            body: "{}",
            postProcessJq: GLEIFWeb2JsonAdapter.getGLEIFPostProcessJq(companyName),
            abiSignature: GLEIFWeb2JsonAdapter.getGLEIFAbiSignature()
        };

         console.log(`gleifRequestBody: ${gleifRequestBody}`);
        
        const gleifProof = await processSequentialAttestation(
            "GLEIF",
            "PublicWeb2", 
            gleifRequestBody,
            GLEIFWeb2JsonAdapter.getGLEIFAbiSignature()
        );
=======
        const data = await prepareAttestationRequest(gleifApiUrl, postProcessJq, abiSignature);
        console.log("Data:", data, "\n");

        const abiEncodedRequest = data.abiEncodedRequest;
        const roundId = await submitAttestationRequest(abiEncodedRequest);

        const proof = await retrieveDataAndProof(abiEncodedRequest, roundId);
        
>>>>>>> 7011ad2a234d344fc9528c0a9824d6a5ab63d962
        
console.log(`gleifProof................: ${gleifProof}`);

        // Wait for the round to fully complete before next attestation
        console.log("\\n=== Waiting for next round ===");
        await new Promise(resolve => setTimeout(resolve, 2000)); // 2 seconds
        
        /*
        // Process Instrument attestation (second)
        console.log("\\n=== STEP 2: Instrument Attestation ===");
        const instrumentRequestBody = {
            url: "https://httpbin.org/json",
            httpMethod: "GET", 
            headers: "{}",
            queryParams: "{}",
            body: "{}",
            postProcessJq: GLEIFWeb2JsonAdapter.getInstrumentPostProcessJq(instrumentName),
            abiSignature: GLEIFWeb2JsonAdapter.getInstrumentAbiSignature()
        };
        
        const instrumentProof = await processSequentialAttestation(
            "INSTRUMENT",
            "PublicWeb2",
            instrumentRequestBody,
            GLEIFWeb2JsonAdapter.getInstrumentAbiSignature()
        );
        */
        
        // Now decode and submit to contract (following Web2Json.ts pattern)
        console.log("\\n=== STEP 3: Contract Submission ===");
        
        const IWeb2JsonVerification = await artifacts.require("IWeb2JsonVerification");
        const responseType = IWeb2JsonVerification._json.abi[0].inputs[0].components[1];
        
        const decodedGleifResponse = web3.eth.abi.decodeParameter(responseType, gleifProof.response_hex);
        //const decodedInstrumentResponse = web3.eth.abi.decodeParameter(responseType, instrumentProof.response_hex);
        
        // Submit loan request
        const loanAmountWei = web3.utils.toWei(loanAmount, "ether");
        const loanTerms = await contract.getLoanTerms(true, true); // Assume both verified for now
        const collateralRequired = (BigInt(loanAmountWei) * BigInt(loanTerms.collateralRatio)) / BigInt(10000);
        
        const transaction = await contract.requestLoan(
            {
                merkleProof: proof,
                data: decodedGleifResponse,
            },
            /*
            {
                merkleProof: instrumentProof.proof,
                data: decodedInstrumentResponse,
            },
            */
            loanAmountWei,
            {
                from: borrowerAddress,
                value: collateralRequired.toString()
            }
        );
        
        console.log("SUCCESS: Loan request submitted, transaction:", transaction.tx);
        console.log("Contract:", contract.address);
        
    } catch (error) {
        console.error("ERROR:", error);
        throw error;
    }
}



if (require.main === module) {
    main()
        .then(() => {
            console.log("Sequential attestation test completed successfully");
            process.exit(0);
        })
        .catch((error) => {
            console.error("Sequential attestation test failed:", error);
            process.exit(1);
        });
}

export { main };