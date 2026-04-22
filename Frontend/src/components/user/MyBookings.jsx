import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [filteredBookings, setFilteredBookings] = useState([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  
  // Review Modal State
  const [reviewModal, setReviewModal] = useState({ isOpen: false, booking: null, rating: 5, comment: "", submitting: false });
  
  const navigate = useNavigate();

  useEffect(() => {
    fetchBookings();
  }, []);

  useEffect(() => {
    if (statusFilter === "all") {
      setFilteredBookings(bookings);
    } else {
      setFilteredBookings(bookings.filter((b) => b.status === statusFilter));
    }
  }, [statusFilter, bookings]);

  const fetchBookings = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) { navigate("/"); return; }

      const res = await fetch("http://localhost:3000/api/bookings/user?limit=50", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.ok) {
        const data = await res.json();
        setBookings(data.bookings || []);
      } else {
        toast.error("Failed to load bookings ❌");
      }
    } catch (err) {
      toast.error("Server error ❌");
    } finally {
      setLoading(false);
    }
  };

  const cancelBooking = async (id) => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`http://localhost:3000/api/bookings/cancel/${id}`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.ok) {
        toast.success("Booking cancelled ✅");
        setBookings(bookings.map((b) => b._id === id ? { ...b, status: "cancelled" } : b));
      } else {
        const data = await res.json();
        toast.error(data.msg || "Cancel failed ❌");
      }
    } catch (err) {
      toast.error("Server error ❌");
    }
  };

  const submitReview = async () => {
    if (!reviewModal.rating || reviewModal.rating < 1 || reviewModal.rating > 5) {
      return toast.error("Rating must be between 1 and 5 ⚠️");
    }
    
    try {
      setReviewModal({ ...reviewModal, submitting: true });
      const token = localStorage.getItem("token");
      const res = await fetch(`http://localhost:3000/api/reviews/${reviewModal.booking._id}`, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify({ rating: reviewModal.rating, comment: reviewModal.comment })
      });
      
      const data = await res.json();
      
      if (res.ok) {
        toast.success("Review submitted successfully! ⭐");
        setReviewModal({ isOpen: false, booking: null, rating: 5, comment: "", submitting: false });
      } else {
        toast.error(data.error || "Failed to submit review ❌");
        setReviewModal({ ...reviewModal, submitting: false });
      }
    } catch (error) {
      toast.error("Server error! ❌");
      setReviewModal({ ...reviewModal, submitting: false });
    }
  };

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

      {/* Navbar */}
      <nav className="bg-slate-900/50 backdrop-blur-md border-b border-slate-700/50 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-white">🚗 eGarage</h1>
          <div className="flex items-center gap-4">
            <button onClick={() => navigate("/user/dashboard")} className="text-gray-300 hover:text-white transition">
              Dashboard
            </button>
            <button onClick={() => navigate("/user/services")} className="text-gray-300 hover:text-white transition">
              Services
            </button>
            <button onClick={() => navigate("/user/bookings")} className="text-blue-400">
              My Bookings
            </button>
          </div>
        </div>
      </nav>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-6 py-12">
        <h2 className="text-4xl font-bold text-white mb-2">My Service Bookings</h2>
        <p className="text-gray-400 mb-8">Track and manage your car service appointments</p>

        {/* Status Filter */}
        <div className="flex flex-wrap gap-3 mb-8">
          {["all", "pending", "confirmed", "in-progress", "completed", "cancelled"].map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-5 py-2 rounded-lg font-semibold transition capitalize text-sm ${
                statusFilter === status
                  ? "bg-blue-600 text-white"
                  : "bg-slate-800/50 text-gray-300 hover:bg-slate-700/50"
              }`}
            >
              {status === "all" ? "All Bookings" : status}
            </button>
          ))}
        </div>

        {/* Bookings List */}
        {loading ? (
          <div className="text-center text-gray-400 py-12">Loading bookings...</div>
        ) : filteredBookings.length > 0 ? (
          <div className="space-y-4">
            {filteredBookings.map((booking) => (
              <div
                key={booking._id}
                className="bg-slate-800/40 border border-slate-700/50 rounded-2xl p-6 hover:border-slate-600/50 transition"
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-2xl font-bold text-white mb-1">
                      {booking.service?.name || "Service"}
                    </h3>
                    <p className="text-gray-400 text-sm">Provider: {booking.provider?.name || "N/A"}</p>
                    <div className="flex gap-4 text-sm text-gray-400 mt-1">
                      <span>📅 {new Date(booking.date).toLocaleDateString()}</span>
                      <span>⏰ {booking.time}</span>
                    </div>
                    {booking.vehicleDetails && (
                      <p className="text-gray-500 text-sm mt-1">
                        🚗 {booking.vehicleDetails.model} — {booking.vehicleDetails.registrationNumber}
                      </p>
                    )}
                  </div>
                  <div className="text-right">
                    <p className="text-green-400 text-xl font-bold">₹{booking.totalPrice || booking.service?.price || 0}</p>
                    <span className={`inline-block mt-2 px-4 py-1 rounded-full text-sm font-semibold border capitalize ${getStatusColor(booking.status)}`}>
                      {booking.status}
                    </span>
                  </div>
                </div>

                <div className="flex gap-4">
                  {(booking.status === "pending" || booking.status === "confirmed") && (
                    <button
                      onClick={() => cancelBooking(booking._id)}
                      className="flex-1 bg-red-600/20 border border-red-600/50 hover:bg-red-600/40 text-red-400 font-semibold py-2 rounded-lg transition"
                    >
                      Cancel Booking
                    </button>
                  )}
                  {booking.status === "completed" && (
                    <button
                      onClick={() => setReviewModal({ isOpen: true, booking: booking, rating: 5, comment: "", submitting: false })}
                      className="flex-1 bg-yellow-600/20 border border-yellow-600/50 hover:bg-yellow-600/40 text-yellow-400 font-semibold py-2 rounded-lg transition"
                    >
                      Leave a Review ⭐
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center text-gray-400 py-12">
            <p className="text-xl mb-4">No bookings found</p>
            <button
              onClick={() => navigate("/user/services")}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold transition"
            >
              Book a Service
            </button>
          </div>
        )}
      </div>

      {/* Review Modal */}
      {reviewModal.isOpen && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 px-4 backdrop-blur-sm">
          <div className="bg-slate-800 rounded-3xl p-8 max-w-md w-full border border-slate-700 shadow-2xl transition-all">
            <h3 className="text-2xl font-bold text-white mb-2">Rate your service</h3>
            <p className="text-blue-400 font-bold text-lg mb-6">{reviewModal.booking?.service?.name}</p>

            <div className="space-y-5 mb-8">
              <div>
                <label className="block text-gray-300 text-sm font-medium mb-3">Your Rating (1-5) ⭐</label>
                <div className="flex justify-between items-center bg-slate-900/50 px-4 py-2 rounded-lg border border-slate-600/50">
                  <input
                    type="range"
                    min="1"
                    max="5"
                    step="1"
                    value={reviewModal.rating}
                    onChange={(e) => setReviewModal({ ...reviewModal, rating: parseInt(e.target.value) })}
                    className="w-full accent-yellow-400 cursor-pointer"
                  />
                  <span className="ml-4 font-bold text-xl text-yellow-400">{reviewModal.rating}</span>
                </div>
              </div>

              <div>
                <label className="block text-gray-300 text-sm font-medium mb-1">Feedback (Optional)</label>
                <textarea
                  placeholder="Tell us how the service was..."
                  value={reviewModal.comment}
                  onChange={(e) => setReviewModal({ ...reviewModal, comment: e.target.value })}
                  rows={4}
                  className="w-full px-4 py-3 rounded-xl bg-slate-700/50 border border-slate-600 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 resize-none transition"
                />
              </div>
            </div>

            <div className="flex gap-4">
              <button
                onClick={() => setReviewModal({ isOpen: false, booking: null, rating: 5, comment: "", submitting: false })}
                className="flex-1 px-4 py-3 rounded-xl border border-slate-600 text-gray-300 hover:text-white hover:bg-slate-700 transition font-medium"
              >
                Cancel
              </button>
              <button
                onClick={submitReview}
                disabled={reviewModal.submitting}
                className="flex-1 px-4 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white font-bold transition shadow-lg shadow-blue-500/25 disabled:opacity-50"
              >
                {reviewModal.submitting ? "Submitting..." : "Submit Review"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default MyBookings;