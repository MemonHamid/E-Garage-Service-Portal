import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

function UserSignup() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    city: "",
    password: "",
  });

  const navigate = useNavigate();

  const changeHandler = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const signupHandler = async () => {
    try {
      if (!form.name || !form.email || !form.phone || !form.city || !form.password) {
        return toast.error("All fields required ⚠️");
      }

      const res = await fetch("http://localhost:3000/api/auth/register-user", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (res.ok) {
        toast.success("Signup Successful 🎉");
        setTimeout(() => navigate("/"), 1500);
      } else {
        toast.error(data.msg || "Signup Failed ❌");
      }
    } catch {
      toast.error("Server Error ❌");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-900 via-slate-950 to-gray-900 px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">🚗 eGarage</h1>
          <p className="text-gray-400 text-sm">Car Service & Booking Platform</p>
        </div>

        <div className="bg-slate-900/50 backdrop-blur-xl border border-blue-500/20 rounded-3xl p-8 shadow-2xl">
          <h2 className="text-2xl font-bold text-white mb-2 text-center">Create Account</h2>
          <p className="text-gray-400 text-center text-sm mb-6">Sign up to book car services</p>

          <div className="mb-4">
            <label className="block text-gray-300 text-sm font-medium mb-1">Full Name</label>
            <input
              name="name"
              placeholder="John Doe"
              className="w-full px-4 py-3 rounded-lg bg-slate-800/50 border border-gray-600 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition"
              onChange={changeHandler}
            />
          </div>

          <div className="mb-4">
            <label className="block text-gray-300 text-sm font-medium mb-1">Email Address</label>
            <input
              name="email"
              type="email"
              placeholder="you@example.com"
              className="w-full px-4 py-3 rounded-lg bg-slate-800/50 border border-gray-600 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition"
              onChange={changeHandler}
            />
          </div>

          <div className="mb-4">
            <label className="block text-gray-300 text-sm font-medium mb-1">Phone Number</label>
            <input
              name="phone"
              type="tel"
              placeholder="9876543210"
              className="w-full px-4 py-3 rounded-lg bg-slate-800/50 border border-gray-600 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition"
              onChange={changeHandler}
            />
          </div>

          <div className="mb-4">
            <label className="block text-gray-300 text-sm font-medium mb-1">City</label>
            <input
              name="city"
              placeholder="Mumbai"
              className="w-full px-4 py-3 rounded-lg bg-slate-800/50 border border-gray-600 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition"
              onChange={changeHandler}
            />
          </div>

          <div className="mb-6">
            <label className="block text-gray-300 text-sm font-medium mb-1">Password</label>
            <input
              name="password"
              type="password"
              placeholder="••••••••"
              className="w-full px-4 py-3 rounded-lg bg-slate-800/50 border border-gray-600 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition"
              onChange={changeHandler}
            />
          </div>

          <button
            onClick={signupHandler}
            className="w-full py-3 rounded-lg font-semibold text-white bg-blue-600 hover:bg-blue-700 active:scale-95 transition"
          >
            Create Account
          </button>

          <p className="text-center text-gray-400 text-sm mt-6">
            Already have an account?{" "}
            <span
              onClick={() => navigate("/")}
              className="text-blue-400 font-semibold cursor-pointer hover:text-blue-300 transition"
            >
              Sign In
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}

export default UserSignup;