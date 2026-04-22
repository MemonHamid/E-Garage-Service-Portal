import fetch from "node-fetch";

const BASE_URL = "http://localhost:3000/api";

async function seedAndCount() {
  console.log("Starting automatic user registration...\n");
  let lastToken = "";

  for (let i = 1; i <= 3; i++) {
    const user = {
      name: `Dummy User ${i}`,
      email: `dummyuser${i}_${Date.now()}@gmail.com`,
      password: "password123",
      phone: `987654321${i}`,
      city: "Mumbai",
      address: "Test Lane",
    };

    const res = await fetch(`${BASE_URL}/auth/register-user`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(user),
    });

    const data = await res.json();
    if (res.ok) {
      console.log(`Registered: ${user.name} (${user.email})`);
      lastToken = data.token;
    } else {
      console.log("Failed:", data.msg);
    }
  }

  console.log("\nFetching dashboard stats...");

  const dashRes = await fetch(`${BASE_URL}/dashboard/stats`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${lastToken}`,
      "Content-Type": "application/json",
    },
  });

  const dashData = await dashRes.json();
  if (dashRes.ok) {
    console.log(`\nDashboard user count is now: ${dashData.totalUsers}`);
    console.log("Full dashboard data:", dashData);
  } else {
    console.log("Failed to fetch dashboard stats:", dashData.msg);
  }
}

seedAndCount();
