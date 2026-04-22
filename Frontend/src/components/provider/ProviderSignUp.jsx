import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

function ProviderSignup() {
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

      const res = await fetch("http://localhost:3000/api/auth/register-provider", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (res.ok) {
        toast.success("Provider Registered 🔧");
        setTimeout(() => navigate("/provider"), 1500);
      } else {
        toast.error(data.msg || "Signup Failed ❌");
      }
    } catch {
      toast.error("Server Error ❌");
    }
  };

  return (
    <div className="h-screen flex items-center justify-center bg-gradient-to-r from-orange-900 via-black to-gray-900">
      <div className="bg-white/10 backdrop-blur-lg p-8 rounded-2xl w-96 shadow-2xl border border-white/20">
        <h2 className="text-2xl font-bold text-center text-white mb-6">
          Provider Signup
        </h2>

        <input
          name="name"
          placeholder="Full Name / Garage Name"
          className="w-full mb-3 p-2 rounded bg-white/80 outline-none text-black"
          onChange={changeHandler}
        />

        <input
          name="email"
          type="email"
          placeholder="Provider Email"
          className="w-full mb-3 p-2 rounded bg-white/80 outline-none text-black"
          onChange={changeHandler}
        />

        <input
          name="phone"
          type="tel"
          placeholder="Phone Number"
          className="w-full mb-3 p-2 rounded bg-white/80 outline-none text-black"
          onChange={changeHandler}
        />

        <input
          name="city"
          placeholder="City"
          className="w-full mb-3 p-2 rounded bg-white/80 outline-none text-black"
          onChange={changeHandler}
        />

        <input
          name="password"
          type="password"
          placeholder="Password"
          className="w-full mb-4 p-2 rounded bg-white/80 outline-none text-black"
          onChange={changeHandler}
        />

        <button
          onClick={signupHandler}
          className="w-full bg-orange-600 hover:bg-orange-700 text-white p-2 rounded font-semibold transition"
        >
          Signup
        </button>

        <p className="text-center text-white mt-4 text-sm">
          Already have account?{" "}
          <span
            onClick={() => navigate("/provider")}
            className="text-orange-300 cursor-pointer hover:underline"
          >
            Login
          </span>
        </p>
      </div>
    </div>
  );
}

export default ProviderSignup;