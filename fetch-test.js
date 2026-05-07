async function testSignup() {
  try {
    const res = await fetch("https://8usfs232.us-east.insforge.app/api/auth/sign-up", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "testuser999@example.com", password: "password123", name: "Test User", metadata: { role: 'citizen' } })
    });
    const text = await res.text();
    console.log("Status:", res.status);
    console.log("Response:", text);
  } catch (err) {
    console.error(err);
  }
}
testSignup();
