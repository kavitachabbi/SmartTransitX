const { createClient } = require('@insforge/sdk');

const insforge = createClient({
  baseUrl: 'https://8usfs232.us-east.insforge.app/',
  anonKey: 'ik_638e6bf012d4915d3c815bb1b7e018c9'
});

async function testSignup() {
  const { data, error } = await insforge.auth.signUp({ 
    email: 'testuser' + Date.now() + '@example.com', 
    password: 'password123', 
    name: 'Test User'
  });
  console.log("Signup Data:", data);
  console.log("Signup Error:", error);
}

testSignup();
