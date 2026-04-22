import fetch from "node-fetch";

const BASE_URL = "http://localhost:3000/api";

async function createAdmin() {
  console.log("🔑 Creating Admin Account...\n");

  const admin = {
    name: "Super Admin",
    email: "admin@egarage.com",
    password: "admin123",
    phone: "9000000000",
    city: "Mumbai",
    address: "Admin Office, Mumbai",
  };

  try {
    const res = await fetch(`${BASE_URL}/auth/register-admin`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(admin),
    });

    const data = await res.json();

    if (res.ok) {
      console.log("✅ Admin Created Successfully!");
      console.log("📧 Email:    admin@egarage.com");
      console.log("🔒 Password: admin123");
      console.log("🪙 Token:", data.token?.slice(0, 40) + "...");
    } else {
      console.log("❌ Failed:", data.msg);
      if (data.msg?.includes("already exists")) {
        console.log("\n✅ Admin already exists! Use these credentials:");
        console.log("📧 Email:    admin@egarage.com");
        console.log("🔒 Password: admin123");
      }
    }
  } catch (err) {
    console.error("❌ Error:", err.message);
    console.log("Make sure the backend server is running on port 3000");
  }
}

createAdmin();
