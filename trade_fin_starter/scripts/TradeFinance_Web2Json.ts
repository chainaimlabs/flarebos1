const httpMethod = "GET";
const headers = "{}";
const queryParams = "{}";
const body = "{}";

export function getGleifApiUrl(companyName: string): string {
  const encoded = encodeURIComponent(companyName);
  return `https://api.gleif.org/api/v1/lei-records?filter[entity.legalName]=${encoded}`;
}

export const postProcessJq = `
{
  companyName: .data[0].attributes.entity.legalName.name
}
`;

export const abiSignature = `{"components": [{"internalType": "string", "name": "companyName", "type": "string"}],"name": "gleifRecord","type": "tuple"}`;


/*
async function prepareGleifRequest(companyName: string) {
  const url = getGleifApiUrl(companyName);
  const requestBody = {
    url,
    httpMethod,
    headers,
    queryParams,
    body,
    postProcessJq,
    abiSignature,
  };

  // Assuming prepareAttestationRequestBase is imported as in Web2Json.ts
  const verifierUrl = `${process.env.WEB2JSON_VERIFIER_URL_TESTNET}Web2Json/prepareRequest`;
  const apiKey = process.env.VERIFIER_API_KEY_TESTNET;

  return await prepareAttestationRequestBase(verifierUrl, apiKey, "Web2Json", "PublicWeb2", requestBody);
}
*/

