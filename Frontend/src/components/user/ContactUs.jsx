import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

function ContactUs() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) {
      return toast.error("Please fill all required fields ⚠️");
    }
    
    setLoading(true);
    
    // API call mock (Aap ise baad me backend se connect kar sakte hain)
    setTimeout(() => {
      toast.success("Message sent successfully! We'll contact you soon. 📩");
      setForm({ name: "", email: "", subject: "", message: "" });
      setLoading(false);
      setTimeout(() => navigate("/user/dashboard"), 1500);
    }, 1500);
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
      <div className="max-w-3xl mx-auto px-6 py-12">
        <div className="mb-10 text-center">
          <h2 className="text-4xl font-bold text-white mb-4">Contact Us 💬</h2>
          <p className="text-gray-400">Have a question or need help? Send us a message!</p>
        </div>

        <div className="bg-slate-800/50 backdrop-blur-xl border border-slate-700/50 rounded-3xl p-8 shadow-2xl">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-gray-300 text-sm font-medium mb-2">Your Name *</label>
                <input type="text" name="name" value={form.name} onChange={handleChange} placeholder="John Doe" className="w-full px-4 py-3 rounded-lg bg-slate-900/50 border border-gray-600 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition" />
              </div>
              <div>
                <label className="block text-gray-300 text-sm font-medium mb-2">Email Address *</label>
                <input type="email" name="email" value={form.email} onChange={handleChange} placeholder="john@example.com" className="w-full px-4 py-3 rounded-lg bg-slate-900/50 border border-gray-600 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition" />
              </div>
            </div>

            <div>
              <label className="block text-gray-300 text-sm font-medium mb-2">Subject</label>
              <input type="text" name="subject" value={form.subject} onChange={handleChange} placeholder="How can we help?" className="w-full px-4 py-3 rounded-lg bg-slate-900/50 border border-gray-600 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition" />
            </div>

            <div>
              <label className="block text-gray-300 text-sm font-medium mb-2">Message *</label>
              <textarea name="message" value={form.message} onChange={handleChange} rows="5" placeholder="Write your message here..." className="w-full px-4 py-3 rounded-lg bg-slate-900/50 border border-gray-600 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition resize-none"></textarea>
            </div>

            <button type="submit" disabled={loading} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg transition active:scale-95 disabled:opacity-50">
              {loading ? "Sending..." : "Send Message 🚀"}
            </button>
          </form>
        </div>
      </div>

    </div>
  );
}

export default ContactUs;