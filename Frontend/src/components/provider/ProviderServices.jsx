import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

function ProviderServices() {
  const navigate = useNavigate();
  const [services, setServices] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [newService, setNewService] = useState({
    name: "", description: "", price: "", duration: "", category: "",
  });
  const [providerName, setProviderName] = useState("Provider");
  const [providerId, setProviderId] = useState(null);

  useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) { navigate("/provider"); return; }
      
      // Fetch my profile to get ID
      let myId = null;
      const meRes = await fetch("http://localhost:3000/api/auth/me", { headers: { Authorization: `Bearer ${token}` } });
      if (meRes.ok) {
        const meData = await meRes.json();
        setProviderName(meData.user?.name || "Provider");
        myId = meData.user?._id || meData.user?.id;
        setProviderId(myId);
      }

      // Fetch all services and filter my own
      const res = await fetch("http://localhost:3000/api/services?limit=100");
      const data = await res.json();
      const allServices = data.services || [];
      
      // Show only services created by this provider
      setServices(allServices.filter(s => s.createdBy?._id === myId || s.createdBy === myId));
    } catch {
      toast.error("Failed to load services ❌");
    } finally {
      setLoading(false);
    }
  };

  const filteredServices = services.filter((s) =>
    (s?.name || "").toLowerCase().includes((searchTerm || "").toLowerCase())
  );

  const deleteService = async (id) => {
    if(!window.confirm("Are you sure you want to delete this service?")) return;
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`http://localhost:3000/api/services/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        toast.success("Service deleted ✅");
        setServices(services.filter((s) => s._id !== id));
      } else {
        const data = await res.json();
        toast.error(data.msg || "Delete failed ❌");
      }
    } catch {
      toast.error("Server error ❌");
    }
  };

  const addService = async () => {
    if (!newService.name || !newService.description || !newService.price || !newService.duration || !newService.category) {
      toast.error("Please fill all fields ❌");
      return;
    }
    try {
      const token = localStorage.getItem("token");
      const res = await fetch("http://localhost:3000/api/services", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ 
          ...newService, 
          price: Number(newService.price), 
          duration: Number(newService.duration), 
          createdBy: providerId 
        }),
      });
      const data = await res.json();
      if (res.ok) {
        toast.success("Service added ✅");
        const addedSvc = data.service || data;
        setServices([addedSvc, ...services]);
        setNewService({ name: "", description: "", price: "", duration: "", category: "" });
        setShowModal(false);
        fetchServices(); // Refresh to get proper populated data
      } else {
        toast.error(data.msg || "Failed to add service ❌");
      }
    } catch {
      toast.error("Server error ❌");
    }
  };

  const logout = () => { localStorage.clear(); navigate("/provider"); };

  return (
    <div className="flex h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 overflow-hidden">

      {/* Sidebar */}
      <aside className="w-64 bg-slate-900/50 backdrop-blur-md border-r border-slate-700/50 flex flex-col h-full z-50">
        <div className="p-6 border-b border-slate-700/50">
          <h1 className="text-2xl font-bold text-white tracking-wide truncate">🔧 {providerName}</h1>
          <p className="text-orange-400 text-xs mt-1 font-semibold uppercase tracking-wider">Provider Panel</p>
        </div>
        <div className="flex-1 py-6 px-4 space-y-3 overflow-y-auto">
          <button onClick={() => navigate("/provider/dashboard")} className="w-full text-left px-4 py-3 rounded-xl text-gray-400 hover:bg-slate-800/50 hover:text-white transition">📊 Dashboard</button>
          <button onClick={() => navigate("/provider/services")} className="w-full text-left px-4 py-3 rounded-xl bg-orange-600/20 border border-orange-500/30 text-orange-400 font-semibold transition">🚗 My Services</button>
        </div>
        <div className="p-6 border-t border-slate-700/50">
          <button onClick={logout} className="w-full bg-red-600/20 border border-red-600/50 hover:bg-red-600/40 text-red-400 font-semibold px-4 py-3 rounded-xl transition">
            🚪 Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 h-full overflow-y-auto relative">
        <div className="max-w-7xl mx-auto px-6 py-12">

        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-4xl font-bold text-white">My Services</h2>
            <p className="text-gray-400">Total: {services.length}</p>
          </div>
          <button onClick={() => setShowModal(true)} className="bg-orange-600 hover:bg-orange-700 text-white px-6 py-3 rounded-lg font-semibold transition shadow-lg hover:shadow-orange-600/20">
            + Add New Service
          </button>
        </div>

        <div className="mb-8">
          <input type="text" placeholder="Search my services..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full bg-slate-800/50 border border-slate-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-orange-500 transition" />
        </div>

        {loading ? (
          <div className="text-center text-gray-400 py-12">Loading services...</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredServices.length > 0 ? filteredServices.map((service) => (
              <div key={service._id} className="bg-slate-800/40 border border-slate-700/50 rounded-2xl p-6 hover:border-orange-500/50 transition">
                <div className="mb-4">
                  <h3 className="text-xl font-bold text-white">{service.name}</h3>
                  <p className="text-gray-400 text-sm">{service.category}</p>
                  <p className="text-gray-500 text-xs mt-1 line-clamp-2">{service.description}</p>
                </div>
                <div className="space-y-2 mb-6">
                  <div className="flex justify-between"><span className="text-gray-400">Price:</span><span className="text-green-400 font-bold">₹{service.price}</span></div>
                  <div className="flex justify-between"><span className="text-gray-400">Duration:</span><span className="text-blue-400">{service.duration} mins</span></div>
                  <div className="flex justify-between"><span className="text-gray-400">Status:</span><span className={service.isActive ? "text-green-400" : "text-red-400"}>{service.isActive ? "Active" : "Inactive"}</span></div>
                </div>
                <button onClick={() => deleteService(service._id)} className="w-full bg-red-600/20 border border-red-600/50 hover:bg-red-600/40 text-red-400 px-4 py-2 rounded-lg font-semibold transition">Delete</button>
              </div>
            )) : (
              <div className="col-span-full text-center text-gray-400 py-12"><p className="text-xl">You haven't added any services yet.</p></div>
            )}
          </div>
        )}
      </div>
      </main>

      {/* Add Service Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl p-8 max-w-md w-full shadow-2xl">
            <h3 className="text-2xl font-bold text-white mb-6">Add New Service</h3>
            <div className="space-y-4 mb-6">
              <input type="text" placeholder="Service Name" value={newService.name} onChange={(e) => setNewService({ ...newService, name: e.target.value })} className="w-full bg-slate-800/50 border border-slate-600 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-orange-500" />
              <textarea placeholder="Description" value={newService.description} onChange={(e) => setNewService({ ...newService, description: e.target.value })} rows={2} className="w-full bg-slate-800/50 border border-slate-600 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-orange-500 resize-none" />
              <input type="number" placeholder="Price (₹)" value={newService.price} onChange={(e) => setNewService({ ...newService, price: e.target.value })} className="w-full bg-slate-800/50 border border-slate-600 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-orange-500" />
              <input type="number" placeholder="Duration (minutes)" value={newService.duration} onChange={(e) => setNewService({ ...newService, duration: e.target.value })} className="w-full bg-slate-800/50 border border-slate-600 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-orange-500" />
              <input type="text" placeholder="Category (e.g., Washing, Repair)" value={newService.category} onChange={(e) => setNewService({ ...newService, category: e.target.value })} className="w-full bg-slate-800/50 border border-slate-600 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-orange-500" />
            </div>
            <div className="flex gap-4">
              <button onClick={() => setShowModal(false)} className="flex-1 bg-slate-800 border border-slate-700 hover:bg-slate-700 text-white px-4 py-3 rounded-lg transition">Cancel</button>
              <button onClick={addService} className="flex-1 bg-orange-600 hover:bg-orange-700 text-white px-4 py-3 rounded-lg font-semibold transition">Add Service</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ProviderServices;