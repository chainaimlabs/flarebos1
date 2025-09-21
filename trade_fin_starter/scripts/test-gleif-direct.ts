import axios from 'axios';

async function testGLEIFAPI() {
  console.log('Testing GLEIF API directly...');
  
  const companyName = "Apple Inc";
  const url = `https://api.gleif.org/api/v1/lei-records?filter[entity.legalName]=${encodeURIComponent(companyName)}`;
  
  console.log(`API URL: ${url}`);
  
  try {
    const response = await axios.get(url);
    console.log('✅ API Response received');
    console.log('Data length:', response.data.data?.length || 0);
    
    if (response.data.data && response.data.data.length > 0) {
      const firstEntity = response.data.data[0];
      console.log('\n📊 First Entity Found:');
      console.log('LEI:', firstEntity.attributes?.lei);
      console.log('Legal Name:', firstEntity.attributes?.entity?.legalName?.name);
      console.log('Status:', firstEntity.attributes?.entity?.status);
      console.log('Registration Status:', firstEntity.attributes?.registration?.registrationStatus);
    } else {
      console.log('❌ No entities found for this company name');
    }
    
  } catch (error) {
    console.error('❌ API Error:', error.message);
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Response:', error.response.data);
    }
  }
}

testGLEIFAPI();
