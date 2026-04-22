import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

function ProviderDashboard() {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [stats, setStats] = useState({
    activeBookings: 0,
    completedBookings: 0,
    totalEarnings: 0,
  });
  const [loading, setLoading] = useState(true);
  const [providerName, setProviderName] = useState("Provider");
  
  // Reviews state
  const [reviews, setReviews] = useState([]);
  const [averageRating, setAverageRating] = useState(0);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) { navigate("/provider"); return; }

      const headers = { Authorization: `Bearer ${token}` };

      // Fetch provider profile & Reviews
      const meRes = await fetch("http://localhost:3000/api/auth/me", { headers });
      if (meRes.status === 401) { navigate("/provider"); return; }
      if (meRes.ok) {
        const meData = await meRes.json();
        setProviderName(meData.user?.name || "Provider");
        
        const providerId = meData.user?._id || meData.user?.id;
        if (providerId) {
          const reviewRes = await fetch(`http://localhost:3000/api/reviews/provider/${providerId}`);
          if (reviewRes.ok) {
            const revData = await reviewRes.json();
            const fetchedReviews = revData.data || [];
            setReviews(fetchedReviews);
            
            if (fetchedReviews.length > 0) {
              const avg = fetchedReviews.reduce((sum, r) => sum + r.rating, 0) / fetchedReviews.length;
              setAverageRating(avg.toFixed(1));
            }
          }
        }
      }

      // Fetch bookings
      const res = await fetch("http://localhost:3000/api/bookings/provider?limit=100", { headers });
      if (res.ok) {
        const data = await res.json();
        const allBookings = data.bookings || [];
        setBookings(allBookings);
        setStats({
          activeBookings: allBookings.filter((b) => ["pending", "confirmed", "in-progress"].includes(b.status)).length,
          completedBookings: allBookings.filter((b) => b.status === "completed").length,
          totalEarnings: allBookings
            .filter((b) => b.status === "completed")
            .reduce((sum, b) => sum + (b.totalPrice || 0), 0),
        });
      }
    } catch {
      toast.error("Failed to load data ❌");
    } finally {
      setLoading(false);
    }
  };

  const updateBookingStatus = async (id, status) => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`http://localhost:3000/api/bookings/status/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });

      if (res.ok) {
        toast.success(`Booking marked as ${status} ✅`);
        setBookings(bookings.map((b) => (b._id === id ? { ...b, status } : b)));
        setStats((prev) => ({
          ...prev,
          activeBookings: status === "completed" ? prev.activeBookings - 1 : prev.activeBookings,
          completedBookings: status === "completed" ? prev.completedBookings + 1 : prev.completedBookings,
        }));
      } else {
        const data = await res.json();
        toast.error(data.msg || "Update failed ❌");
      }
    } catch {
      toast.error("Server error ❌");
    }
  };

  const logout = () => { localStorage.clear(); navigate("/provider"); };

  const activeBookings = bookings.filter((b) => ["pending", "confirmed", "in-progress"].includes(b.status));
  const completedBookings = bookings.filter((b) => b.status === "completed");

  return (
    <div className="flex h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 overflow-hidden">

      {/* Sidebar */}
      <aside className="w-64 bg-slate-900/50 backdrop-blur-md border-r border-slate-700/50 flex flex-col h-full z-50">
        <div className="p-6 border-b border-slate-700/50">
          <h1 className="text-2xl font-bold text-white tracking-wide truncate">🔧 {providerName}</h1>
          <p className="text-orange-400 text-xs mt-1 font-semibold uppercase tracking-wider">Provider Panel</p>
        </div>
        <div className="flex-1 py-6 px-4 space-y-3 overflow-y-auto">
          <button onClick={() => navigate("/provider/dashboard")} className="w-full text-left px-4 py-3 rounded-xl bg-orange-600/20 border border-orange-500/30 text-orange-400 font-semibold transition">📊 Dashboard</button>
          <button onClick={() => navigate("/provider/services")} className="w-full text-left px-4 py-3 rounded-xl text-gray-400 hover:bg-slate-800/50 hover:text-white transition">🚗 My Services</button>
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
          <h2 className="text-4xl font-bold text-white mb-2">Service Provider Dashboard</h2>
          <p className="text-gray-400">Manage your service bookings and earnings</p>
        </div>

        {/* Stats */}
        {loading ? (
          <div className="text-center text-gray-400 py-8">Loading...</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            <div className="bg-gradient-to-br from-blue-900/40 to-blue-800/20 border border-blue-700/30 rounded-2xl p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm">Active Bookings</p>
                  <p className="text-3xl font-bold text-white">{stats.activeBookings}</p>
                </div>
                <span className="text-4xl">⏳</span>
              </div>
            </div>

            <div className="bg-gradient-to-br from-green-900/40 to-green-800/20 border border-green-700/30 rounded-2xl p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm">Completed Services</p>
                  <p className="text-3xl font-bold text-white">{stats.completedBookings}</p>
                </div>
                <span className="text-4xl">✅</span>
              </div>
            </div>

            <div className="bg-gradient-to-br from-green-700/40 to-green-600/20 border border-green-600/30 rounded-2xl p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm">Total Earnings</p>
                  <p className="text-3xl font-bold text-green-400">₹{stats.totalEarnings}</p>
                </div>
                <span className="text-4xl">💰</span>
              </div>
            </div>
            
            <div className="bg-gradient-to-br from-yellow-900/40 to-yellow-800/20 border border-yellow-700/30 rounded-2xl p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm">Average Rating</p>
                  <div className="flex items-baseline gap-2">
                    <p className="text-3xl font-bold text-yellow-400">{averageRating}</p>
                    <p className="text-gray-400 text-sm">({reviews.length} reviews)</p>
                  </div>
                </div>
                <span className="text-4xl">⭐</span>
              </div>
            </div>
          </div>
        )}

        {/* Active Bookings */}
        <div>
          <h3 className="text-2xl font-bold text-white mb-6">Active Bookings</h3>
          {activeBookings.length > 0 ? (
            <div className="space-y-4">
              {activeBookings.map((booking) => (
                <div key={booking._id} className="bg-slate-800/40 border border-slate-700/50 rounded-2xl p-6 hover:border-slate-600/50 transition">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h4 className="text-xl font-bold text-white">{booking.service?.name}</h4>
                      <p className="text-gray-400 text-sm">Customer: {booking.user?.name}</p>
                      <p className="text-gray-500 text-xs">{booking.user?.phone}</p>
                      {booking.vehicleDetails && (
                        <p className="text-gray-500 text-xs mt-1">
                          🚗 {booking.vehicleDetails.model} — {booking.vehicleDetails.registrationNumber}
                        </p>
                      )}
                    </div>
                    <div className="text-right">
                      <p className="text-green-400 text-xl font-bold">₹{booking.totalPrice || booking.service?.price}</p>
                      <p className="text-gray-400 text-sm">📅 {new Date(booking.date).toLocaleDateString()}</p>
                      <p className="text-gray-400 text-sm">⏰ {booking.time}</p>
                      <span className={`inline-block mt-2 px-3 py-1 rounded-full text-xs font-semibold border ${booking.status === 'in-progress' ? 'bg-orange-900/30 text-orange-400 border-orange-700/50' : booking.status === 'confirmed' ? 'bg-blue-900/30 text-blue-400 border-blue-700/50' : 'bg-yellow-900/30 text-yellow-400 border-yellow-700/50'} capitalize`}>
                        {booking.status}
                      </span>
                    </div>
                  </div>

                  {booking.notes && (
                    <p className="text-gray-400 text-sm mb-4 bg-slate-700/30 px-3 py-2 rounded-lg">
                      📝 {booking.notes}
                    </p>
                  )}

                  <div className="flex gap-3">
                    {booking.status === "pending" && (
                      <button
                        onClick={() => updateBookingStatus(booking._id, "confirmed")}
                        className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-semibold transition"
                      >
                        Confirm
                      </button>
                    )}
                    {booking.status === "confirmed" && (
                      <button
                        onClick={() => updateBookingStatus(booking._id, "in-progress")}
                        className="flex-1 bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-lg font-semibold transition"
                      >
                        Start Work
                      </button>
                    )}
                    {booking.status === "in-progress" && (
                      <button
                        onClick={() => updateBookingStatus(booking._id, "completed")}
                        className="flex-1 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-semibold transition"
                      >
                        Mark Complete
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center text-gray-400 py-12">
              <p className="text-xl">No active bookings 🎉</p>
            </div>
          )}
        </div>

        {/* Completed Bookings / Earning History */}
        <div className="mt-12">
          <h3 className="text-2xl font-bold text-white mb-6">Earnings History & Completed Jobs</h3>
          {completedBookings.length > 0 ? (
            <div className="bg-slate-800/40 border border-slate-700/50 rounded-2xl overflow-hidden">
              <table className="w-full text-left text-sm text-gray-400">
                <thead className="bg-slate-800/80 text-gray-300 uppercase font-semibold">
                  <tr>
                    <th className="px-6 py-4">Service</th>
                    <th className="px-6 py-4">Customer</th>
                    <th className="px-6 py-4">Date</th>
                    <th className="px-6 py-4">Earnings</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-700/50">
                  {completedBookings.map((booking) => (
                    <tr key={booking._id} className="hover:bg-slate-700/20 transition">
                      <td className="px-6 py-4 font-medium text-white">{booking.service?.name || "N/A"}</td>
                      <td className="px-6 py-4">{booking.user?.name || "N/A"}</td>
                      <td className="px-6 py-4">{new Date(booking.date).toLocaleDateString()}</td>
                      <td className="px-6 py-4 font-bold text-green-400">₹{booking.totalPrice || booking.service?.price}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center text-gray-400 py-12 bg-slate-800/40 border border-slate-700/50 rounded-2xl">
              <p className="text-xl">No completed jobs yet.</p>
            </div>
          )}
        </div>

        {/* Reviews Section */}
        <div className="mt-12 mb-12">
          <div className="flex justify-between items-end mb-6">
            <div>
              <h3 className="text-2xl font-bold text-white mb-2">Customer Feedback & Ratings</h3>
              <p className="text-gray-400 text-sm">What your clients are saying about your garage service.</p>
            </div>
          </div>
          
          {reviews.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {reviews.map((review) => (
                <div key={review._id} className="bg-slate-800/60 border border-slate-700/50 p-6 rounded-2xl shadow-xl hover:border-yellow-600/30 transition">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-slate-700 rounded-full flex items-center justify-center text-white font-bold">
                        {review.user?.name ? review.user.name.charAt(0).toUpperCase() : "U"}
                      </div>
                      <div>
                        <p className="text-white font-semibold">{review.user?.name || "Customer"}</p>
                        <p className="text-gray-500 text-xs">{new Date(review.createdAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <div className="flex items-center bg-yellow-500/10 px-3 py-1 rounded-full border border-yellow-500/20">
                      <span className="text-yellow-400 font-bold mr-1">{review.rating}</span>
                      <span className="text-yellow-400 text-sm">⭐</span>
                    </div>
                  </div>
                  {review.comment && (
                    <p className="text-gray-300 italic">"{review.comment}"</p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center text-gray-500 py-12 bg-slate-800/30 border border-slate-700/50 rounded-2xl border-dashed">
              <span className="text-4xl mb-4 block opacity-50">📝</span>
              <p className="text-lg">No reviews have been submitted yet.</p>
              <p className="text-sm mt-2">Finish bookings professionally to earn great ratings!</p>
            </div>
          )}
        </div>

      </div>
      </main>
    </div>
  );
}

export default ProviderDashboard;