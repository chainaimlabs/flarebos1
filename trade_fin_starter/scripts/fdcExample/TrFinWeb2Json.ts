import { run, web3 } from "hardhat";
import { TrFinEntityRegistryInstance } from "../../typechain-types";
import {
    prepareAttestationRequestBase,
    submitAttestationRequest,
    retrieveDataAndProofBaseWithRetry,
} from "../utils/fdc";

const TrFinEntityRegistry = artifacts.require("TrFinEntityRegistry");

const { WEB2JSON_VERIFIER_URL_TESTNET, VERIFIER_API_KEY_TESTNET, COSTON2_DA_LAYER_URL } = process.env;

// yarn hardhat run scripts/fdcExample/TrFinWeb2Json.ts --network coston2

// Request data for GLEIF API
const apiUrl = "https://api.gleif.org/api/v1/lei-records?filter[entity.legalName]=SREE%20PALANI%20ANDAVAR%20AGROS%20PRIVATE%20LIMITED%27";
const postProcessJq = `{lei: .data[0].attributes.lei, name: .data[0].attributes.entity.legalName.name, jurisdiction: .data[0].attributes.entity.jurisdiction, status: .data[0].attributes.entity.status}`;
const httpMethod = "GET";
// Defaults to "Content-Type": "application/json"
const headers = "{}";
const queryParams = "{}";
const body = "{}";
const abiSignature = `{"components": [{"internalType": "string", "name": "lei", "type": "string"},{"internalType": "string", "name": "name", "type": "string"},{"internalType": "string", "name": "jurisdiction", "type": "string"},{"internalType": "string", "name": "status", "type": "string"}],"name": "task","type": "tuple"}`;

// Configuration constants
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
    console.log("Url:", url, "n");
    return await retrieveDataAndProofBaseWithRetry(url, abiEncodedRequest, roundId);
}

async function deployAndVerifyContract() {
    const args: any[] = [];
    const entityRegistry: TrFinEntityRegistryInstance = await TrFinEntityRegistry.new(...args);
    try {
        await run("verify:verify", {
            address: entityRegistry.address,
            constructorArguments: args,
        });
    } catch (e: any) {
        console.log(e);
    }
    console.log("TrFinEntityRegistry deployed to", entityRegistry.address, "\n");
    return entityRegistry;
}

async function interactWithContract(entityRegistry: TrFinEntityRegistryInstance, proof: any) {
    console.log("Proof hex:", proof.response_hex, "\n");

    // A piece of black magic that allows us to read the response type from an artifact
    const IWeb2JsonVerification = await artifacts.require("IWeb2JsonVerification");
    const responseType = IWeb2JsonVerification._json.abi[0].inputs[0].components[1];
    console.log("Response type:", responseType, "\n");

    const decodedResponse = web3.eth.abi.decodeParameter(responseType, proof.response_hex);
    console.log("Decoded proof:", decodedResponse, "\n");
    const transaction = await entityRegistry.addEntity({
        merkleProof: proof.proof,
        data: decodedResponse,
    });
    console.log("Transaction:", transaction.tx, "\n");
    console.log("Registered Entities:\n", await entityRegistry.getAllEntities(), "\n");
}

async function main() {
    const data = await prepareAttestationRequest(apiUrl, postProcessJq, abiSignature);
    console.log("Data:", data, "\n");

    const abiEncodedRequest = data.abiEncodedRequest;
    const roundId = await submitAttestationRequest(abiEncodedRequest);

    const proof = await retrieveDataAndProof(abiEncodedRequest, roundId);

    const entityRegistry: TrFinEntityRegistryInstance = await deployAndVerifyContract();

    await interactWithContract(entityRegistry, proof);
}

void main().then(() => {
    process.exit(0);
});
