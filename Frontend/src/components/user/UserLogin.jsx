import axios from "axios";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { toast } from "react-toastify";

function UserLogin() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const handleLogin = async () => {
    try {
      if (!form.email || !form.password) {
        return toast.error("All fields required ⚠️");
      }

      setLoading(true);
      const res = await axios.post("http://localhost:3000/api/auth/login", form);

      if (res.data.token) {
        localStorage.setItem("token", res.data.token);
        localStorage.setItem("role", res.data.role);
        toast.success("Login Successful ✅");

        setTimeout(() => {
          if (res.data.role === "admin") {
            navigate("/admin/dashboard");
          } else if (res.data.role === "provider") {
            navigate("/provider/dashboard");
          } else {
            navigate("/user/dashboard");
          }
        }, 500);
      }
    } catch (error) {
      const errMsg = error.response?.data?.msg || "Login failed ❌";
      toast.error(errMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-900 via-slate-950 to-gray-900 px-4">
      {/* Main Container */}
      <div className="w-full max-w-md">
        
        {/* Logo/Brand */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">🚗 eGarage</h1>
          <p className="text-gray-400 text-sm">Car Service & Booking Platform</p>
        </div>

        {/* Card */}
        <div className="bg-slate-900/50 backdrop-blur-xl border border-blue-500/20 rounded-3xl p-8 shadow-2xl">
          
          <h2 className="text-2xl font-bold text-white mb-2 text-center">
            User Login
          </h2>
          <p className="text-gray-400 text-center text-sm mb-8">
            Sign in to book your services
          </p>

          {/* Email Input */}
          <div className="mb-5">
            <label className="block text-gray-300 text-sm font-medium mb-2">
              Email Address
            </label>
            <input
              type="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full px-4 py-3 rounded-lg bg-slate-800/50 border border-gray-600 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition"
            />
          </div>

          {/* Password Input */}
          <div className="mb-6">
            <label className="block text-gray-300 text-sm font-medium mb-2">
              Password
            </label>
            <input
              type="password"
              placeholder="••••••••"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full px-4 py-3 rounded-lg bg-slate-800/50 border border-gray-600 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition"
            />
          </div>

          {/* Login Button */}
          <button
            onClick={handleLogin}
            disabled={loading}
            className={`w-full py-3 rounded-lg font-semibold text-white transition flex items-center justify-center gap-2 ${
              loading
                ? "bg-gray-600 cursor-not-allowed"
                : "bg-blue-600 hover:bg-blue-700 active:scale-95"
            }`}
          >
            {loading ? (
              <>
                <span className="animate-spin">⏳</span>
                Signing In...
              </>
            ) : (
              "Sign In"
            )}
          </button>

          {/* Divider */}
          <div className="flex items-center gap-4 my-6">
            <div className="flex-1 h-px bg-gray-600"></div>
            <span className="text-gray-400 text-xs">OR</span>
            <div className="flex-1 h-px bg-gray-600"></div>
          </div>

          {/* Signup Link */}
          <p className="text-center text-gray-400 text-sm">
            Don't have an account?{" "}
            <span
              onClick={() => navigate("/signup")}
              className="text-blue-400 font-semibold cursor-pointer hover:text-blue-300 transition"
            >
              Sign Up
            </span>
          </p>

          {/* Additional Links */}
          <div className="mt-6 pt-6 border-t border-gray-700 flex gap-4 text-xs text-gray-500">
            <button
              onClick={() => navigate("/provider")}
              className="flex-1 hover:text-blue-400 transition"
            >
              Provider Login
            </button>
            <button
              onClick={() => navigate("/admin")}
              className="flex-1 hover:text-blue-400 transition"
            >
              Admin Login
            </button>
          </div>

        </div>

        {/* Footer */}
        <p className="text-center text-gray-500 text-xs mt-6">
          © 2026 eGarage. All rights reserved.
        </p>
      </div>
    </div>
  );
}

export default UserLogin;