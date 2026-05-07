import { createClient } from '@insforge/sdk';

const insforge = createClient({
  baseUrl: 'https://8usfs232.us-east.insforge.app',
  anonKey: 'ik_638e6bf012d4915d3c815bb1b7e018c9'
});

async function testSignup() {
  const email = `test_${Date.now()}@example.com`;
  console.log(`Testing signUp with ${email}...`);
  try {
    const { data, error } = await insforge.auth.signUp({ 
      email, 
      password: 'Password123!',
      name: 'Test User'
    });
    
    if (error) {
      console.error("Error from API:", error);
    } else {
      console.log("API response:", JSON.stringify(data, null, 2));
    }
  } catch (err) {
    console.error("Catch block error:", err);
  }
}

testSignup();
