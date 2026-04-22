import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { jwtDecode } from "jwt-decode";
import { toast } from "react-toastify";

function ProviderLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const loginHandler = async () => {
    try {
      if (!email || !password) {
        return toast.error("All fields required ⚠️");
      }

      setLoading(true);

      const res = await fetch("http://localhost:3000/api/auth/login-provider", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (res.ok) {
        localStorage.setItem("token", data.token);

        const decoded = jwtDecode(data.token);

        if (decoded.role !== "provider") {
          return toast.error("Unauthorized ❌");
        }

        toast.success("Welcome Provider 🔧");
        setTimeout(() => navigate("/provider/dashboard"), 1500);
      } else {
        toast.error(data.msg || "Login Failed ❌");
      }
    } catch {
      toast.error("Server Error ❌");
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") loginHandler();
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-green-950 via-slate-950 to-slate-900 px-4">

      {/* Logo */}
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold text-white mb-2">🔧 Provider Portal</h1>
        <p className="text-gray-400 text-sm">Manage your garage services & bookings</p>
      </div>

      {/* Card */}
      <div className="w-full max-w-md bg-slate-900/50 backdrop-blur-xl border border-green-500/20 rounded-3xl p-8 shadow-2xl">
        <h2 className="text-2xl font-bold text-white mb-6 text-center">Provider Login</h2>

        {/* Email */}
        <div className="mb-5">
          <label className="block text-gray-300 text-sm font-medium mb-2">
            Provider Email
          </label>
          <input
            type="email"
            placeholder="provider@example.com"
            value={email}
            className="w-full px-4 py-3 rounded-lg bg-slate-800/50 border border-gray-600 text-white placeholder-gray-500 focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500/20 transition"
            onChange={(e) => setEmail(e.target.value)}
            onKeyDown={handleKeyDown}
          />
        </div>

        {/* Password */}
        <div className="mb-6">
          <label className="block text-gray-300 text-sm font-medium mb-2">
            Password
          </label>
          <input
            type="password"
            placeholder="••••••••"
            value={password}
            className="w-full px-4 py-3 rounded-lg bg-slate-800/50 border border-gray-600 text-white placeholder-gray-500 focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500/20 transition"
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={handleKeyDown}
          />
        </div>

        {/* Login Button */}
        <button
          onClick={loginHandler}
          disabled={loading}
          className="w-full py-3 rounded-lg font-semibold text-white bg-green-600 hover:bg-green-700 active:scale-95 transition disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {loading ? "Signing in..." : "Sign In to Provider Panel"}
        </button>

        {/* Signup link */}
        <div className="mt-6 text-center">
          <p className="text-gray-400 text-sm">
            New Provider?{" "}
            <span
              onClick={() => navigate("/provider/signup")}
              className="text-green-400 font-semibold cursor-pointer hover:text-green-300 transition"
            >
              Register Here
            </span>
          </p>
        </div>

        {/* Additional Links */}
        <div className="mt-6 pt-6 border-t border-gray-700 flex gap-4 text-xs text-gray-500">
          <button
            onClick={() => navigate("/")}
            className="flex-1 hover:text-green-400 transition"
          >
            User Login
          </button>
          <button
            onClick={() => navigate("/admin")}
            className="flex-1 hover:text-green-400 transition"
          >
            Admin Login
          </button>
        </div>
      </div>

      <p className="text-center text-gray-500 text-xs mt-6">
        © {new Date().getFullYear()} eGarage. All rights reserved.
      </p>
    </div>
  );
}

export default ProviderLogin;
