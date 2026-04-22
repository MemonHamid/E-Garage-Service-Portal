import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

function UserProfile() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", phone: "", city: "" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) { navigate("/"); return; }
      
      const res = await fetch("http://localhost:3000/api/auth/me", {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (res.ok) {
        const data = await res.json();
        setForm({
          name: data.user?.name || "",
          email: data.user?.email || "",
          phone: data.user?.phone || "",
          city: data.user?.city || ""
        });
      }
    } catch {
      toast.error("Failed to load profile ❌");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch("http://localhost:3000/api/auth/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ name: form.name, phone: form.phone, city: form.city })
      });
      
      if (res.ok) {
        toast.success("Profile updated successfully ✅");
        const user = JSON.parse(localStorage.getItem("user") || '{}');
        localStorage.setItem("user", JSON.stringify({ ...user, name: form.name }));
      } else {
        toast.error("Failed to update profile ❌");
      }
    } catch {
      toast.error("Server error ❌");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      
      {/* Navbar */}
      <nav className="bg-slate-900/50 backdrop-blur-md border-b border-slate-700/50 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-white">🚗 eGarage</h1>
          <div className="flex items-center gap-4">
            <button onClick={() => navigate("/user/dashboard")} className="text-gray-300 hover:text-white transition">Dashboard</button>
            <button onClick={() => navigate("/user/services")} className="text-gray-300 hover:text-white transition">Services</button>
            <button onClick={() => navigate("/user/bookings")} className="text-gray-300 hover:text-white transition">My Bookings</button>
          </div>
        </div>
      </nav>

      {/* Content */}
      <div className="max-w-2xl mx-auto px-6 py-12">
        <div className="mb-10">
          <h2 className="text-4xl font-bold text-white mb-2">My Profile 👤</h2>
          <p className="text-gray-400">View and manage your account details</p>
        </div>

        {loading ? (
          <div className="text-center text-gray-400 py-12">Loading profile...</div>
        ) : (
          <div className="bg-slate-800/50 backdrop-blur-xl border border-slate-700/50 rounded-3xl p-8 shadow-2xl">
            <form onSubmit={handleUpdate} className="space-y-6">
              <div><label className="block text-gray-300 text-sm font-medium mb-2">Full Name</label><input type="text" value={form.name} onChange={(e) => setForm({...form, name: e.target.value})} className="w-full px-4 py-3 rounded-lg bg-slate-900/50 border border-gray-600 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition" /></div>
              
              <div><label className="block text-gray-300 text-sm font-medium mb-2">Email Address (Read-only)</label><input type="email" value={form.email} readOnly className="w-full px-4 py-3 rounded-lg bg-slate-900/30 border border-gray-700 text-gray-500 cursor-not-allowed" /></div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div><label className="block text-gray-300 text-sm font-medium mb-2">Phone Number</label><input type="tel" value={form.phone} onChange={(e) => setForm({...form, phone: e.target.value})} className="w-full px-4 py-3 rounded-lg bg-slate-900/50 border border-gray-600 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition" /></div>
                <div><label className="block text-gray-300 text-sm font-medium mb-2">City</label><input type="text" value={form.city} onChange={(e) => setForm({...form, city: e.target.value})} className="w-full px-4 py-3 rounded-lg bg-slate-900/50 border border-gray-600 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition" /></div>
              </div>

              <button type="submit" disabled={saving} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg transition active:scale-95 disabled:opacity-50 mt-4">
                {saving ? "Saving Changes..." : "Save Changes 💾"}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}

export default UserProfile;