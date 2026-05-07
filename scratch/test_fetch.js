const baseUrl = 'https://8usfs232.us-east.insforge.app';
const anonKey = 'ik_638e6bf012d4915d3c815bb1b7e018c9';

async function testSignup() {
  const email = `test_${Date.now()}@example.com`;
  console.log(`Testing signUp with ${email}...`);
  
  try {
    // Try /api/auth/register as a guess, or just check /
    const response = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-insforge-key': anonKey
      },
      body: JSON.stringify({
        email,
        password: 'Password123!'
      })
    });
    
    const text = await response.text();
    console.log("Status:", response.status);
    console.log("Body snippet:", text.substring(0, 200));
  } catch (err) {
    console.error("Fetch error:", err);
  }
}

testSignup();
