import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

function AdminSignup() {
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

      const res = await fetch("http://localhost:3000/api/auth/register-admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (res.ok) {
        toast.success("Admin Created 👑");
        setTimeout(() => navigate("/admin"), 1500);
      } else {
        toast.error(data.msg || "Signup Failed ❌");
      }
    } catch {
      toast.error("Server Error ❌");
    }
  };

  return (
    <div className="h-screen flex items-center justify-center bg-gradient-to-r from-purple-900 via-black to-gray-900">
      <div className="bg-white/10 backdrop-blur-lg p-8 rounded-2xl w-96 shadow-2xl border border-white/20">
        <h2 className="text-2xl font-bold text-center text-white mb-6">
          Admin Signup
        </h2>

        <input
          name="name"
          placeholder="Full Name"
          className="w-full mb-3 p-2 rounded bg-white/80 outline-none text-black"
          onChange={changeHandler}
        />

        <input
          name="email"
          type="email"
          placeholder="Admin Email"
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
          className="w-full bg-purple-600 hover:bg-purple-700 text-white p-2 rounded font-semibold transition"
        >
          Signup
        </button>

        <p className="text-center text-white mt-4 text-sm">
          Already have account?{" "}
          <span
            onClick={() => navigate("/admin")}
            className="text-purple-300 cursor-pointer hover:underline"
          >
            Login
          </span>
        </p>
      </div>
    </div>
  );
}

export default AdminSignup;