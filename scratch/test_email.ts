import { createClient } from '@insforge/sdk';

const insforge = createClient({
  baseUrl: 'https://8usfs232.us-east.insforge.app',
  anonKey: 'ik_638e6bf012d4915d3c815bb1b7e018c9'
});

async function testResend() {
  console.log("Testing resendVerificationEmail...");
  try {
    const { data, error } = await insforge.auth.resendVerificationEmail({ 
      email: 'kavitachabbi@gmail.com' // Testing with a likely user email from corpus name
    });
    
    if (error) {
      console.error("Error from API:", error);
    } else {
      console.log("API response:", data);
    }
  } catch (err) {
    console.error("Catch block error:", err);
  }
}

testResend();
