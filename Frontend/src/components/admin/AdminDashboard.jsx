import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

function AdminDashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalServices: 0,
    totalBookings: 0,
    totalUsers: 0,
    totalRevenue: 0,
    pendingBookings: 0,
  });
  const [recentBookings, setRecentBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [adminName, setAdminName] = useState("Admin");

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) { navigate("/admin"); return; }

      const headers = { Authorization: `Bearer ${token}` };

      fetch("http://localhost:3000/api/auth/me", { headers })
        .then(res => res.json())
        .then(data => setAdminName(data.user?.name || "Admin"))
        .catch(() => {});

      // Fetch all data in parallel
      const [bookingsRes, servicesRes, usersRes] = await Promise.all([
        fetch("http://localhost:3000/api/bookings/all?limit=100", { headers }),
        fetch("http://localhost:3000/api/services?limit=100"),
        fetch("http://localhost:3000/api/users", { headers }), 
      ]);

      if (bookingsRes.status === 401) { navigate("/admin"); return; }

      const bookingsData = bookingsRes.ok ? await bookingsRes.json() : { bookings: [] };
      const servicesData = servicesRes.ok ? await servicesRes.json() : { services: [] };
      
      let allUsers = [];
      if (usersRes && usersRes.ok) {
        const usersData = await usersRes.json();
        const fetchedUsers = usersData.users || (Array.isArray(usersData) ? usersData : []);
        allUsers = fetchedUsers.filter(u => u.role !== "admin");
      }

      const allBookings = bookingsData.bookings || [];
      const allServices = servicesData.services || [];

      const revenue = allBookings
        .filter((b) => b.status === "completed")
        .reduce((sum, b) => sum + (b.totalPrice || 0), 0);

      setStats({
        totalServices: allServices.length,
        totalBookings: allBookings.length,
        totalUsers: allUsers.length,
        totalRevenue: revenue,
        pendingBookings: allBookings.filter((b) => b.status === "pending").length,
      });

      // Sort bookings by creation date or booking date (descending) to get the true most recent ones
      const sortedBookings = [...allBookings].sort((a, b) => 
        new Date(b.createdAt || b.date) - new Date(a.createdAt || a.date)
      );
      setRecentBookings(sortedBookings.slice(0, 5));
    } catch (error) {
      toast.error("Failed to load dashboard ❌");
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.clear();
    navigate("/admin");
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "pending": return "bg-yellow-900/30 text-yellow-400";
      case "completed": return "bg-green-900/30 text-green-400";
      case "confirmed": return "bg-blue-900/30 text-blue-400";
      case "cancelled": return "bg-red-900/30 text-red-400";
      default: return "bg-gray-900/30 text-gray-400";
    }
  };

  return (
    <div className="flex h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 overflow-hidden">

      {/* Sidebar */}
      <aside className="w-64 bg-slate-900/50 backdrop-blur-md border-r border-slate-700/50 flex flex-col h-full z-50">
        <div className="p-6 border-b border-slate-700/50">
          <h1 className="text-2xl font-bold text-white tracking-wide truncate">👑 {adminName}</h1>
          <p className="text-purple-400 text-xs mt-1 font-semibold uppercase tracking-wider">Admin Panel</p>
        </div>
        <div className="flex-1 py-6 px-4 space-y-3 overflow-y-auto">
          <button onClick={() => navigate("/admin/dashboard")} className="w-full text-left px-4 py-3 rounded-xl bg-purple-600/20 border border-purple-500/30 text-purple-400 font-semibold transition">📊 Dashboard</button>
          <button onClick={() => navigate("/admin/services")} className="w-full text-left px-4 py-3 rounded-xl text-gray-400 hover:bg-slate-800/50 hover:text-white transition">🔧 Services</button>
          <button onClick={() => navigate("/admin/bookings")} className="w-full text-left px-4 py-3 rounded-xl text-gray-400 hover:bg-slate-800/50 hover:text-white transition">📋 Bookings</button>
          <button onClick={() => navigate("/admin/users")} className="w-full text-left px-4 py-3 rounded-xl text-gray-400 hover:bg-slate-800/50 hover:text-white transition">👥 Users</button>
        </div>
        <div className="p-6 border-t border-slate-700/50">
          <button onClick={logout} className="w-full bg-red-600/20 border border-red-600/50 hover:bg-red-600/40 text-red-400 font-semibold px-4 py-3 rounded-xl transition">
            🚪 Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 h-full overflow-y-auto">
        <div className="max-w-7xl mx-auto px-6 py-12">

        <div className="mb-12">
          <h2 className="text-4xl font-bold text-white mb-2">Dashboard</h2>
          <p className="text-gray-400">System overview and management</p>
        </div>

        {/* Stats Grid */}
        {loading ? (
          <div className="text-center text-gray-400 py-8">Loading stats...</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-12">
            <div className="bg-gradient-to-br from-blue-900/40 to-blue-800/20 border border-blue-700/30 rounded-2xl p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm">Total Services</p>
                  <p className="text-3xl font-bold text-white">{stats.totalServices}</p>
                </div>
                <span className="text-4xl">🔧</span>
              </div>
            </div>

            <div className="bg-gradient-to-br from-green-900/40 to-green-800/20 border border-green-700/30 rounded-2xl p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm">Total Bookings</p>
                  <p className="text-3xl font-bold text-white">{stats.totalBookings}</p>
                </div>
                <span className="text-4xl">📋</span>
              </div>
            </div>

            <div className="bg-gradient-to-br from-purple-900/40 to-purple-800/20 border border-purple-700/30 rounded-2xl p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm">Total Users</p>
                  <p className="text-3xl font-bold text-white">{stats.totalUsers}</p>
                </div>
                <span className="text-4xl">👥</span>
              </div>
            </div>

            <div className="bg-gradient-to-br from-yellow-900/40 to-yellow-800/20 border border-yellow-700/30 rounded-2xl p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm">Pending</p>
                  <p className="text-3xl font-bold text-white">{stats.pendingBookings}</p>
                </div>
                <span className="text-4xl">⏳</span>
              </div>
            </div>

            <div className="bg-gradient-to-br from-green-700/40 to-green-600/20 border border-green-600/30 rounded-2xl p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm">Revenue</p>
                  <p className="text-3xl font-bold text-green-400">₹{stats.totalRevenue}</p>
                </div>
                <span className="text-4xl">💰</span>
              </div>
            </div>
          </div>
        )}

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <button
            onClick={() => navigate("/admin/services")}
            className="bg-gradient-to-br from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-2xl p-8 transition transform hover:scale-105"
          >
            <h3 className="text-2xl font-bold mb-2">📊 Manage Services</h3>
            <p className="text-blue-100">Add, edit, or remove services</p>
          </button>

          <button
            onClick={() => navigate("/admin/bookings")}
            className="bg-gradient-to-br from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white rounded-2xl p-8 transition transform hover:scale-105"
          >
            <h3 className="text-2xl font-bold mb-2">📅 View Bookings</h3>
            <p className="text-purple-100">Check and manage all bookings</p>
          </button>

          <button
            onClick={() => navigate("/admin/users")}
            className="bg-gradient-to-br from-pink-600 to-pink-700 hover:from-pink-700 hover:to-pink-800 text-white rounded-2xl p-8 transition transform hover:scale-105"
          >
            <h3 className="text-2xl font-bold mb-2">👤 Manage Users</h3>
            <p className="text-pink-100">View users and providers</p>
          </button>
        </div>

        {/* Recent Bookings */}
        <div>
          <h3 className="text-2xl font-bold text-white mb-6">Recent Bookings</h3>
          {recentBookings.length > 0 ? (
            <div className="space-y-4">
              {recentBookings.map((booking) => (
                <div key={booking._id} className="bg-slate-800/40 border border-slate-700/50 rounded-2xl p-6 flex justify-between items-center">
                  <div>
                    <p className="text-white font-bold text-lg">{booking.service?.name || "Unknown Service"}</p>
                    <p className="text-gray-400 text-sm">User: {booking.user?.name || "Unknown User"}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-gray-400 text-sm">📅 {new Date(booking.date).toLocaleDateString()}</p>
                    <span className={`inline-block mt-2 px-4 py-1 rounded-full text-sm font-semibold ${getStatusColor(booking.status)}`}>
                      {booking.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-400">No recent bookings</p>
          )}
        </div>

      </div>
      </main>
    </div>
  );
}

export default AdminDashboard;