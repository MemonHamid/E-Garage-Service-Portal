import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { jwtDecode } from "jwt-decode";
import { toast } from "react-toastify";

function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const loginHandler = async () => {
    try {
      if (!email || !password) {
        return toast.error("All fields required ⚠️");
      }

      const res = await fetch("http://localhost:3000/api/auth/login-admin", {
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
        if (decoded.role !== "admin") {
          return toast.error("Unauthorized ❌");
        }

        toast.success("Welcome Admin 👑");
        setTimeout(() => navigate("/admin/dashboard"), 1500);
      } else {
        toast.error(data.msg || "Invalid Admin ❌");
      }
    } catch {
      toast.error("Server Error ❌");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-900 via-slate-950 to-gray-900 px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">👑 Admin Portal</h1>
          <p className="text-gray-400 text-sm">Secure access for eGarage administrators</p>
        </div>

        <div className="bg-slate-900/50 backdrop-blur-xl border border-purple-500/20 rounded-3xl p-8 shadow-2xl">
          <h2 className="text-2xl font-bold text-white mb-6 text-center">
            Admin Login
          </h2>

          <div className="mb-5">
            <label className="block text-gray-300 text-sm font-medium mb-2">
              Admin Email
            </label>
            <input
              type="email"
              placeholder="admin@example.com"
              className="w-full px-4 py-3 rounded-lg bg-slate-800/50 border border-gray-600 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition"
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="mb-6">
            <label className="block text-gray-300 text-sm font-medium mb-2">
              Password
            </label>
            <input
              type="password"
              placeholder="••••••••"
              className="w-full px-4 py-3 rounded-lg bg-slate-800/50 border border-gray-600 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition"
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button
            onClick={loginHandler}
            className="w-full py-3 rounded-lg font-semibold text-white bg-purple-600 hover:bg-purple-700 active:scale-95 transition"
          >
            Sign In to Admin Panel
          </button>

          <div className="mt-6 text-center">
            <p className="text-gray-400 text-sm">
              New Admin?{' '}
              <span
                onClick={() => navigate("/admin/signup")}
                className="text-purple-400 font-semibold cursor-pointer hover:text-purple-300 transition"
              >
                Request Access
              </span>
            </p>
          </div>

          {/* Additional Links */}
          <div className="mt-6 pt-6 border-t border-gray-700 flex gap-4 text-xs text-gray-500">
            <button
              onClick={() => navigate("/")}
              className="flex-1 hover:text-purple-400 transition"
            >
              User Login
            </button>
            <button
              onClick={() => navigate("/provider")}
              className="flex-1 hover:text-purple-400 transition"
            >
              Provider Login
            </button>
          </div>
        </div>

        <p className="text-center text-gray-500 text-xs mt-6">
          © {new Date().getFullYear()} eGarage. Restricted Access.
        </p>
      </div>
    </div>
  );
}

export default AdminLogin;