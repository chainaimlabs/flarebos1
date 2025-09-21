import { isCompanyGLEIFCompliant } from "./GLEIFBasicUtils";

async function main() {
  try {
    // Get company name from environment variable or use fallback
    const companyName = process.env.COMPANY_NAME || "SREE PALANI ANDAVAR AGROS PRIVATE LIMITED";

    console.log(`\n🏁 Starting compliance check for: ${companyName}\n`);

    // Call compliance check
    const isCompliant = await isCompanyGLEIFCompliant(companyName);

    console.log(`\n📊 Compliance Result:`);
    console.log(`   Company: ${companyName}`);
    console.log(`   Compliant: ${isCompliant ? "✅ YES" : "❌ NO"}`);

    process.exit(0);
  } catch (err: any) {
    console.error(`\n🚨 Error in main(): ${err.message}`);
    console.error(`Full error:`, err);
    process.exit(1);
  }
}

// If this file is executed directly (not imported), run main
main();