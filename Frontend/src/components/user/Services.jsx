import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

function Services() {
  const [services, setServices] = useState([]);
  const [filteredServices, setFilteredServices] = useState([]);
  const [selectedService, setSelectedService] = useState(null);
  const [bookingForm, setBookingForm] = useState({
    date: "",
    time: "",
    carModel: "",
    carNumber: "",
    notes: "",
  });
  const [paymentMode, setPaymentMode] = useState("online");
  const [loading, setLoading] = useState(true);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [priceRange, setPriceRange] = useState(50000);
  const [sortBy, setSortBy] = useState("none");
  const [razorpayLoaded, setRazorpayLoaded] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchServices();
    loadRazorpay();
  }, []);

  const loadRazorpay = () => {
    if (window.Razorpay) { setRazorpayLoaded(true); return; }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => setRazorpayLoaded(true);
    script.onerror = () => toast.error("Failed to load payment gateway");
    document.body.appendChild(script);
  };

  const fetchServices = async () => {
    try {
      const res = await fetch("http://localhost:3000/api/services");
      const data = await res.json();
      const list = data.services || [];
      setServices(list);
      setFilteredServices(list);
    } catch (err) {
      toast.error("Failed to load services ❌");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let result = services;

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(
        (s) =>
          s.name.toLowerCase().includes(term) ||
          (s.description || "").toLowerCase().includes(term)
      );
    }

    if (categoryFilter !== "All") {
      result = result.filter((s) => s.category === categoryFilter);
    }

    result = result.filter((s) => s.price <= priceRange);

    if (sortBy === "priceAsc") {
      result = [...result].sort((a, b) => a.price - b.price);
    } else if (sortBy === "priceDesc") {
      result = [...result].sort((a, b) => b.price - a.price);
    } else if (sortBy === "durationAsc") {
      result = [...result].sort((a, b) => a.duration - b.duration);
    }

    setFilteredServices(result);
  }, [services, searchTerm, categoryFilter, priceRange, sortBy]);

  const handleBookService = async () => {
    try {
      if (!bookingForm.date || !bookingForm.time || !bookingForm.carModel || !bookingForm.carNumber) {
        return toast.error("Fill all required fields ⚠️");
      }

      const token = localStorage.getItem("token");
      if (!token) { navigate("/"); return; }

      setBookingLoading(true);

      // Step 1: Create the Booking FIRST with "pending" state
      const preBookingRes = await fetch("http://localhost:3000/api/bookings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          serviceId: selectedService._id,
          providerId: selectedService.createdBy?._id || selectedService.createdBy,
          date: bookingForm.date,
          time: bookingForm.time,
          notes: bookingForm.notes,
          vehicleDetails: {
            model: bookingForm.carModel,
            registrationNumber: bookingForm.carNumber,
          },
        }),
      });

      if (!preBookingRes.ok) {
        const errData = await preBookingRes.json();
        setBookingLoading(false);
        return toast.error(errData.msg || "Failed to initiate booking ❌");
      }
      
      const createdBooking = await preBookingRes.json();

      // IF COD SELECTED: Bypass Razorpay entirely and sync to COD Route
      if (paymentMode === "cod") {
        const codRes = await fetch("http://localhost:3000/api/payments/cod", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            amount: selectedService.price,
            bookingId: createdBooking._id
          }),
        });

        if (codRes.ok) {
          toast.success("Service booked! Pay at the garage ✅");
          setSelectedService(null);
          setBookingForm({ date: "", time: "", carModel: "", carNumber: "", notes: "" });
          setPaymentMode("online");
          setTimeout(() => navigate("/user/bookings"), 1000);
        } else {
          toast.error("Failed to record booking internally ❌");
        }
        setBookingLoading(false);
        return;
      }

      // Step 2: Create Razorpay Order linking the bookingId
      const orderRes = await fetch("http://localhost:3000/api/payments/create-order", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          amount: selectedService.price,
          currency: "INR",
          receipt: `receipt_${Date.now()}`,
          bookingId: createdBooking._id // Links the backend tracking
        }),
      });

      if (!orderRes.ok) throw new Error("Failed to create payment order");
      const order = await orderRes.json();

      if (!razorpayLoaded) {
        setBookingLoading(false);
        return toast.error("Payment gateway not loaded ❌");
      }

      // Step 3: Open Razorpay Checkout
      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID || "rzp_test_SbGW4QiEIkCRGq",
        amount: order.amount,
        currency: order.currency,
        name: "eGarage",
        description: `Payment for ${selectedService.name}`,
        order_id: order.id,
        handler: async function (response) {
          try {
            // Step 4: Verify Payment (Backend automatically updates Payment and Booking to matching Paid/Completed stats)
            const verifyRes = await fetch("http://localhost:3000/api/payments/verify", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
              },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });

            if (!verifyRes.ok) {
              return toast.error("Payment verification failed ❌");
            }

            toast.success("Payment successful! Service booked ✅");
            setSelectedService(null);
            setBookingForm({ date: "", time: "", carModel: "", carNumber: "", notes: "" });
            setTimeout(() => navigate("/user/bookings"), 1000);
            
          } catch (err) {
            toast.error("Payment processing failed ❌");
          }
        },
        prefill: { name: "", email: "", contact: "" },
        theme: { color: "#3B82F6" },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      toast.error("Booking failed ❌");
      console.error(err);
    } finally {
      setBookingLoading(false);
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
            <button onClick={() => navigate("/user/services")} className="text-blue-400">
              Services
            </button>
            <button onClick={() => navigate("/user/bookings")} className="text-gray-300 hover:text-white transition">
              My Bookings
            </button>
          </div>
        </div>
      </nav>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-6 py-12">
        <h2 className="text-4xl font-bold text-white mb-2">Available Services</h2>
        <p className="text-gray-400 mb-8">Choose and book your car service</p>

        {/* Search and Filters */}
        <div className="bg-slate-800/40 border border-slate-700/50 rounded-2xl p-6 mb-8 group">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Search */}
            <div className="lg:col-span-1">
              <label className="block text-gray-400 text-sm mb-2">Search Services</label>
              <input
                type="text"
                placeholder="🔍 e.g. Wash, Repair"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-2 rounded-lg bg-slate-700/50 border border-slate-600 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition"
              />
            </div>
            
            {/* Category Filter */}
            <div>
              <label className="block text-gray-400 text-sm mb-2">Service Type</label>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="w-full px-4 py-2 rounded-lg bg-slate-700/50 border border-slate-600 text-white focus:outline-none focus:border-blue-500 transition appearance-none"
              >
                <option value="All">🛠️ All Categories</option>
                {[...new Set(services.map(s => s.category))].map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            {/* Max Price Filter */}
            <div>
              <label className="block text-gray-400 text-sm mb-2">Max Price: ₹{priceRange}</label>
              <input
                type="range"
                min="0"
                max="50000"
                step="500"
                value={priceRange}
                onChange={(e) => setPriceRange(Number(e.target.value))}
                className="w-full accent-blue-500 bg-slate-700 h-2 rounded-lg cursor-pointer mt-2"
              />
            </div>

            {/* Sort Options */}
            <div>
              <label className="block text-gray-400 text-sm mb-2">Sort By</label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full px-4 py-2 rounded-lg bg-slate-700/50 border border-slate-600 text-white focus:outline-none focus:border-blue-500 transition appearance-none"
              >
                <option value="none">⭐ Recommended</option>
                <option value="priceAsc">💰 Price: Low to High</option>
                <option value="priceDesc">💰 Price: High to Low</option>
                <option value="durationAsc">⏱️ Fastest Duration</option>
              </select>
            </div>
          </div>
        </div>

        {/* Services Grid */}
        {loading ? (
          <div className="text-center text-gray-400 py-12">Loading services...</div>
        ) : filteredServices.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredServices.map((service) => (
              <div
                key={service._id}
                className="bg-slate-800/40 border border-slate-700/50 rounded-2xl p-6 hover:border-blue-500/50 transition group"
              >
                <h3 className="text-2xl font-bold text-white mb-2 group-hover:text-blue-400 transition">
                  {service.name}
                </h3>
                <p className="text-gray-400 text-sm mb-2">{service.category}</p>
                <p className="text-gray-500 text-sm mb-4">{service.description}</p>

                <div className="flex justify-between items-center mb-4">
                  <div>
                    <p className="text-gray-500 text-xs">Price</p>
                    <p className="text-2xl font-bold text-green-400">₹{service.price}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-gray-500 text-xs">Duration</p>
                    <p className="text-lg text-blue-300 font-semibold">{service.duration} mins</p>
                  </div>
                </div>

                <button
                  onClick={() => setSelectedService(service)}
                  className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold py-3 rounded-lg transition"
                >
                  Book Now
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center text-gray-400 py-12">
            <p className="text-xl">No services found</p>
          </div>
        )}
      </div>

      {/* Booking Modal */}
      {selectedService && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 px-4">
          <div className="bg-slate-800 rounded-3xl p-8 max-w-md w-full border border-slate-700 max-h-[90vh] overflow-y-auto">
            <h3 className="text-2xl font-bold text-white mb-1">Book {selectedService.name}</h3>
            <p className="text-green-400 font-bold text-xl mb-6">₹{selectedService.price}</p>

            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-gray-300 text-sm font-medium mb-1">Service Date *</label>
                <input
                  type="date"
                  value={bookingForm.date}
                  min={new Date().toISOString().split("T")[0]}
                  onChange={(e) => setBookingForm({ ...bookingForm, date: e.target.value })}
                  className="w-full px-4 py-3 rounded-lg bg-slate-700 border border-slate-600 text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-gray-300 text-sm font-medium mb-1">Preferred Time *</label>
                <input
                  type="time"
                  value={bookingForm.time}
                  onChange={(e) => setBookingForm({ ...bookingForm, time: e.target.value })}
                  className="w-full px-4 py-3 rounded-lg bg-slate-700 border border-slate-600 text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-gray-300 text-sm font-medium mb-1">Car Model *</label>
                <input
                  type="text"
                  placeholder="e.g., Maruti Swift"
                  value={bookingForm.carModel}
                  onChange={(e) => setBookingForm({ ...bookingForm, carModel: e.target.value })}
                  className="w-full px-4 py-3 rounded-lg bg-slate-700 border border-slate-600 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-gray-300 text-sm font-medium mb-1">Car Number *</label>
                <input
                  type="text"
                  placeholder="e.g., MH12AB1234"
                  value={bookingForm.carNumber}
                  onChange={(e) => setBookingForm({ ...bookingForm, carNumber: e.target.value })}
                  className="w-full px-4 py-3 rounded-lg bg-slate-700 border border-slate-600 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-gray-300 text-sm font-medium mb-1">Notes (Optional)</label>
                <textarea
                  placeholder="Any special instructions..."
                  value={bookingForm.notes}
                  onChange={(e) => setBookingForm({ ...bookingForm, notes: e.target.value })}
                  rows={2}
                  className="w-full px-4 py-3 rounded-lg bg-slate-700 border border-slate-600 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 resize-none"
                />
              </div>

              <div>
                 <label className="block text-gray-300 text-sm font-medium mb-2">Payment Mode</label>
                 <div className="flex gap-4">
                   <label className={`flex-1 flex items-center justify-center gap-2 cursor-pointer border rounded-lg py-3 px-4 transition ${paymentMode === 'online' ? 'bg-blue-600/20 border-blue-500 text-blue-400' : 'bg-slate-700 border-slate-600 text-gray-300 hover:bg-slate-600'}`}>
                     <input type="radio" value="online" checked={paymentMode === "online"} onChange={(e) => setPaymentMode(e.target.value)} className="hidden" />
                     💳 Pay Online
                   </label>
                   <label className={`flex-1 flex items-center justify-center gap-2 cursor-pointer border rounded-lg py-3 px-4 transition ${paymentMode === 'cod' ? 'bg-green-600/20 border-green-500 text-green-400' : 'bg-slate-700 border-slate-600 text-gray-300 hover:bg-slate-600'}`}>
                     <input type="radio" value="cod" checked={paymentMode === "cod"} onChange={(e) => setPaymentMode(e.target.value)} className="hidden" />
                     💵 Pay at Garage
                   </label>
                 </div>
              </div>
            </div>

            <div className="flex gap-4">
              <button
                onClick={() => {
                  setSelectedService(null);
                  setBookingForm({ date: "", time: "", carModel: "", carNumber: "", notes: "" });
                  setPaymentMode("online");
                }}
                className="flex-1 px-4 py-3 rounded-lg border border-slate-600 text-white hover:bg-slate-700 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleBookService}
                disabled={bookingLoading}
                className="flex-1 px-4 py-3 rounded-lg bg-green-600 hover:bg-green-700 text-white font-semibold transition disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {bookingLoading ? "Processing..." : paymentMode === "cod" ? `Book Service (Pay ₹${selectedService.price} later)` : `Pay ₹${selectedService.price} & Book`}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Services;