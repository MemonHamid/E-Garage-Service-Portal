import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

function AdminBookings() {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [loading, setLoading] = useState(true);
  const [adminName, setAdminName] = useState("Admin");

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) { navigate("/admin"); return; }

      fetch("http://localhost:3000/api/auth/me", { headers: { Authorization: `Bearer ${token}` } })
        .then(res => res.json())
        .then(data => setAdminName(data.user?.name || "Admin"))
        .catch(() => {});

      const res = await fetch("http://localhost:3000/api/bookings/all?limit=100", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.status === 401) { navigate("/admin"); return; }

      if (res.ok) {
        const data = await res.json();
        setBookings(data.bookings || []);
      } else {
        toast.error("Failed to load bookings ❌");
      }
    } catch {
      toast.error("Server error ❌");
    } finally {
      setLoading(false);
    }
  };

  const filteredBookings = bookings.filter((b) => {
    const matchesSearch =
      (b.user?.name || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (b.service?.name || "").toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === "all" || b.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const deleteBooking = async (id) => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`http://localhost:3000/api/bookings/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        toast.success("Booking deleted ✅");
        setBookings(bookings.filter((b) => b._id !== id));
      } else {
        const data = await res.json();
        toast.error(data.msg || "Delete failed ❌");
      }
    } catch {
      toast.error("Server error ❌");
    }
  };

  const updateStatus = async (id, newStatus) => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`http://localhost:3000/api/bookings/status/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        toast.success("Status updated ✅");
        setBookings(bookings.map((b) => (b._id === id ? { ...b, status: newStatus } : b)));
      } else {
        const data = await res.json();
        toast.error(data.msg || "Update failed ❌");
      }
    } catch {
      toast.error("Server error ❌");
    }
  };

  const logout = () => { localStorage.clear(); navigate("/admin"); };

  const getStatusColor = (status) => {
    switch (status) {
      case "pending": return "bg-yellow-900/30 text-yellow-400";
      case "confirmed": return "bg-blue-900/30 text-blue-400";
      case "in-progress": return "bg-orange-900/30 text-orange-400";
      case "completed": return "bg-green-900/30 text-green-400";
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
          <button onClick={() => navigate("/admin/dashboard")} className="w-full text-left px-4 py-3 rounded-xl text-gray-400 hover:bg-slate-800/50 hover:text-white transition">📊 Dashboard</button>
          <button onClick={() => navigate("/admin/services")} className="w-full text-left px-4 py-3 rounded-xl text-gray-400 hover:bg-slate-800/50 hover:text-white transition">🔧 Services</button>
          <button onClick={() => navigate("/admin/bookings")} className="w-full text-left px-4 py-3 rounded-xl bg-purple-600/20 border border-purple-500/30 text-purple-400 font-semibold transition">📋 Bookings</button>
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

        <div className="mb-8">
          <h2 className="text-4xl font-bold text-white mb-2">All Bookings</h2>
          <p className="text-gray-400">Total: {bookings.length}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          <input
            type="text"
            placeholder="Search by customer name or service..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="bg-slate-800/50 border border-slate-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition"
          />
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="bg-slate-800/50 border border-slate-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-blue-500 transition"
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="in-progress">In Progress</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        {loading ? (
          <div className="text-center text-gray-400 py-12">Loading bookings...</div>
        ) : (
          <div className="space-y-4">
            {filteredBookings.length > 0 ? filteredBookings.map((booking) => (
              <div key={booking._id} className="bg-slate-800/40 border border-slate-700/50 rounded-2xl p-6 hover:border-blue-500/50 transition">
                <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-start">

                  <div>
                    <p className="text-gray-400 text-sm">Customer</p>
                    <p className="text-white font-semibold">{booking.user?.name}</p>
                    <p className="text-gray-500 text-xs">{booking.user?.email}</p>
                    <p className="text-gray-500 text-xs">{booking.user?.phone}</p>
                  </div>

                  <div>
                    <p className="text-gray-400 text-sm">Service</p>
                    <p className="text-white font-semibold">{booking.service?.name}</p>
                    <p className="text-green-400 text-sm">₹{booking.totalPrice || booking.service?.price}</p>
                  </div>

                  <div>
                    <p className="text-gray-400 text-sm">Date & Time</p>
                    <p className="text-white font-semibold">{new Date(booking.date).toLocaleDateString()}</p>
                    <p className="text-gray-400 text-sm">{booking.time}</p>
                    <p className="text-gray-500 text-xs">Provider: {booking.provider?.name}</p>
                  </div>

                  <div>
                    <p className="text-gray-400 text-sm">Status</p>
                    <span className={`inline-block px-3 py-1 rounded-lg text-xs font-semibold ${getStatusColor(booking.status)}`}>
                      {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                    </span>
                  </div>

                  <div className="flex flex-col gap-2">
                    {booking.status === "pending" && (
                      <>
                        <button
                          onClick={() => updateStatus(booking._id, "confirmed")}
                          className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded-lg text-sm font-semibold transition"
                        >
                          Confirm
                        </button>
                        <button
                          onClick={() => updateStatus(booking._id, "cancelled")}
                          className="bg-orange-600 hover:bg-orange-700 text-white px-3 py-1 rounded-lg text-sm font-semibold transition"
                        >
                          Cancel
                        </button>
                      </>
                    )}
                    {booking.status === "confirmed" && (
                      <button
                        onClick={() => updateStatus(booking._id, "completed")}
                        className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded-lg text-sm font-semibold transition"
                      >
                        Complete
                      </button>
                    )}
                    <button
                      onClick={() => deleteBooking(booking._id)}
                      className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded-lg text-sm font-semibold transition"
                    >
                      Delete
                    </button>
                  </div>

                </div>
              </div>
            )) : (
              <div className="text-center text-gray-400 py-12">
                <p className="text-xl">No bookings found</p>
              </div>
            )}
          </div>
        )}
      </div>
      </main>
    </div>
  );
}

export default AdminBookings;