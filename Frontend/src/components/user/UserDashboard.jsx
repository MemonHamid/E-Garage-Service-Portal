import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";

function UserDashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalBookings: 0,
    upcomingBookings: 0,
    completedServices: 0,
  });
  const [recentBookings, setRecentBookings] = useState([]);
  const [userName, setUserName] = useState("User");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Get user name from localStorage or API
    const user = JSON.parse(localStorage.getItem("user") || '{}');
    setUserName(user.name || "User");

    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) { navigate("/"); return; }

      const res = await fetch("http://localhost:3000/api/bookings/user?limit=10", {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (res.ok) {
        const data = await res.json();
        const allBookings = data.bookings || [];
        
        setStats({
          totalBookings: allBookings.length,
          upcomingBookings: allBookings.filter(b => ["pending", "confirmed", "in-progress"].includes(b.status)).length,
          completedServices: allBookings.filter(b => b.status === "completed").length,
        });
        
        setRecentBookings(allBookings.slice(0, 3)); // Top 3 recent bookings
      }
    } catch (error) {
      toast.error("Failed to load dashboard ❌");
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    navigate("/");
  };

  const quickActions = [
    {
      id: 1,
      icon: "🔧",
      title: "Book Service",
      desc: "Schedule a new car service",
      action: () => navigate("/user/services"),
      color: "from-blue-500 to-blue-600",
    },
    {
      id: 2,
      icon: "📋",
      title: "My Bookings",
      desc: "View your service bookings",
      action: () => navigate("/user/bookings"),
      color: "from-green-500 to-green-600",
    },
    {
      id: 3,
      icon: "💬",
      title: "Support",
      desc: "Chat with support team",
      action: () => toast.info("Support chat coming soon 💬"),
      color: "from-purple-500 to-purple-600",
    },
  ];

  const getStatusColor = (status) => {
    switch (status) {
      case "completed": return "bg-green-900/30 text-green-400 border-green-700/50";
      case "pending": return "bg-yellow-900/30 text-yellow-400 border-yellow-700/50";
      case "confirmed": return "bg-blue-900/30 text-blue-400 border-blue-700/50";
      case "in-progress": return "bg-orange-900/30 text-orange-400 border-orange-700/50";
      case "cancelled": return "bg-red-900/30 text-red-400 border-red-700/50";
      default: return "bg-gray-900/30 text-gray-400 border-gray-700/50";
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">

      {/* 🔵 Navbar */}
      <nav className="bg-slate-900/50 backdrop-blur-md border-b border-slate-700/50 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-white">🚗 eGarage</h1>

          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate("/user/dashboard")}
              className="text-gray-300 hover:text-white transition"
            >
              Dashboard
            </button>
            <button
              onClick={() => navigate("/user/services")}
              className="text-gray-300 hover:text-white transition"
            >
              Services
            </button>
            <button
              onClick={() => navigate("/user/bookings")}
              className="text-gray-300 hover:text-white transition"
            >
              My Bookings
            </button>
            <button
              onClick={logout}
              className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition"
            >
              Logout
            </button>
          </div>
        </div>
      </nav>

      {/* 📊 Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-12">

        {/* Welcome Section */}
        <div className="mb-12">
          <h2 className="text-4xl font-bold text-white mb-2">
            Welcome back, {userName}! 👋
          </h2>
          <p className="text-gray-400">Here's your service overview</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">

          {/* Total Bookings */}
          <div className="bg-gradient-to-br from-blue-900/40 to-blue-800/20 border border-blue-700/30 rounded-2xl p-6 hover:border-blue-600/50 transition">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-gray-300 text-sm font-medium">Total Bookings</h3>
              <span className="text-3xl">📊</span>
            </div>
            <p className="text-4xl font-bold text-white">{stats.totalBookings}</p>
            <p className="text-gray-400 text-sm mt-2">All time services booked</p>
          </div>

          {/* Upcoming Bookings */}
          <div className="bg-gradient-to-br from-green-900/40 to-green-800/20 border border-green-700/30 rounded-2xl p-6 hover:border-green-600/50 transition">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-gray-300 text-sm font-medium">Upcoming</h3>
              <span className="text-3xl">🗓️</span>
            </div>
            <p className="text-4xl font-bold text-white">{stats.upcomingBookings}</p>
            <p className="text-gray-400 text-sm mt-2">Services scheduled</p>
          </div>

          {/* Completed Services */}
          <div className="bg-gradient-to-br from-purple-900/40 to-purple-800/20 border border-purple-700/30 rounded-2xl p-6 hover:border-purple-600/50 transition">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-gray-300 text-sm font-medium">Completed</h3>
              <span className="text-3xl">✅</span>
            </div>
            <p className="text-4xl font-bold text-white">{stats.completedServices}</p>
            <p className="text-gray-400 text-sm mt-2">Services finished</p>
          </div>

        </div>

        {/* Quick Actions */}
        <div>
          <h3 className="text-xl font-bold text-white mb-6">Quick Actions</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

            {quickActions.map((action) => (
              <button
                key={action.id}
                onClick={action.action}
                className={`bg-gradient-to-br ${action.color} rounded-2xl p-8 text-white hover:scale-105 transition transform shadow-lg hover:shadow-xl cursor-pointer group`}
              >
                <div className="text-5xl mb-4 group-hover:scale-110 transition">
                  {action.icon}
                </div>
                <h4 className="text-xl font-bold mb-2">{action.title}</h4>
                <p className="text-white/80 text-sm">{action.desc}</p>
              </button>
            ))}

          </div>
        </div>

        {/* Recent Bookings */}
        <div className="mt-12">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-2xl font-bold text-white">Recent Bookings</h3>
            <button onClick={() => navigate("/user/bookings")} className="text-blue-400 hover:text-blue-300 transition text-sm font-semibold">
              View All →
            </button>
          </div>
          
          {loading ? (
            <div className="text-center text-gray-400 py-8">Loading...</div>
          ) : recentBookings.length > 0 ? (
            <div className="space-y-4">
              {recentBookings.map((booking) => (
                <div key={booking._id} className="bg-slate-800/40 border border-slate-700/50 rounded-2xl p-6 hover:border-slate-600/50 transition flex flex-col md:flex-row justify-between md:items-center gap-4">
                  <div>
                    <h4 className="text-xl font-bold text-white mb-1">{booking.service?.name || "Service"}</h4>
                    <p className="text-gray-400 text-sm">Provider: {booking.provider?.name || "N/A"}</p>
                  </div>
                  <div className="text-left md:text-right">
                    <p className="text-white font-semibold mb-1">
                      📅 {new Date(booking.date).toLocaleDateString()} at ⏰ {booking.time}
                    </p>
                    <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold border capitalize ${getStatusColor(booking.status)}`}>
                      {booking.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center text-gray-400 py-8 bg-slate-800/40 border border-slate-700/50 rounded-2xl">
              <p>No recent bookings found.</p>
              <button onClick={() => navigate("/user/services")} className="mt-4 text-blue-400 hover:underline">
                Book your first service
              </button>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}

export default UserDashboard;