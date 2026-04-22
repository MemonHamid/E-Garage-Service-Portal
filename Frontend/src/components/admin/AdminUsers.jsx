import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

function AdminUsers() {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterRole, setFilterRole] = useState("all");
  const [loading, setLoading] = useState(true);
  const [adminName, setAdminName] = useState("Admin");

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) { navigate("/admin"); return; }

      fetch("http://localhost:3000/api/auth/me", { headers: { Authorization: `Bearer ${token}` } })
        .then(res => res.json())
        .then(data => setAdminName(data.user?.name || "Admin"))
        .catch(() => {});

      const res = await fetch("http://localhost:3000/api/users", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.ok) {
        const data = await res.json();
        const fetchedUsers = data.users || (Array.isArray(data) ? data : []);
        setUsers(fetchedUsers.filter(u => u.role !== "admin"));
      } else {
        toast.error("Failed to load users ❌");
      }
    } catch {
      toast.error("Server error ❌");
    } finally {
      setLoading(false);
    }
  };

  const filteredUsers = users.filter((u) => {
    const matchesSearch = (u.name || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (u.email || "").toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = filterRole === "all" || u.role === filterRole;
    return matchesSearch && matchesRole;
  });

  const toggleUserStatus = async (id) => {
    const userToUpdate = users.find(u => u._id === id);
    if (!userToUpdate) return;

    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`http://localhost:3000/api/users/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ isActive: userToUpdate.isActive === false ? true : false }),
      });

      if (res.ok) {
        setUsers(users.map((u) => (u._id === id ? { ...u, isActive: u.isActive === false ? true : false } : u)));
        toast.success("User status updated ✅");
      } else {
        toast.error("Failed to update status ❌");
      }
    } catch {
      toast.error("Server error ❌");
    }
  };

  const deleteUser = async (id) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`http://localhost:3000/api/users/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.ok) {
        setUsers(users.filter((u) => u._id !== id));
        toast.success("User deleted ✅");
      } else {
        toast.error("Delete failed ❌");
      }
    } catch {
      toast.error("Server error ❌");
    }
  };

  const logout = () => {
    localStorage.clear();
    navigate("/admin");
  };

  const getRoleColor = (role) => {
    switch (role) {
      case "admin":
        return "bg-red-900/30 text-red-400";
      case "provider":
        return "bg-blue-900/30 text-blue-400";
      case "user":
        return "bg-green-900/30 text-green-400";
      default:
        return "bg-gray-900/30 text-gray-400";
    }
  };

  const getStatusColor = (isActive) => {
    return isActive !== false ? "bg-green-900/30 text-green-400" : "bg-red-900/30 text-red-400";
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
          <button onClick={() => navigate("/admin/bookings")} className="w-full text-left px-4 py-3 rounded-xl text-gray-400 hover:bg-slate-800/50 hover:text-white transition">📋 Bookings</button>
          <button onClick={() => navigate("/admin/users")} className="w-full text-left px-4 py-3 rounded-xl bg-purple-600/20 border border-purple-500/30 text-purple-400 font-semibold transition">👥 Users</button>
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

        {/* Header */}
        <div className="mb-8">
          <h2 className="text-4xl font-bold text-white mb-2">All Users</h2>
          <p className="text-gray-400">Total Users: {users.length} | Active: {users.filter((u) => u.isActive !== false).length}</p>
        </div>

        {/* Search and Filter */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          <input
            type="text"
            placeholder="Search by name or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="bg-slate-800/50 border border-slate-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition"
          />
          <select
            value={filterRole}
            onChange={(e) => setFilterRole(e.target.value)}
            className="bg-slate-800/50 border border-slate-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-blue-500 transition"
          >
            <option value="all">All Roles</option>
            <option value="user">Users</option>
            <option value="provider">Providers</option>
          </select>
        </div>

        {/* Users List */}
        {loading ? (
          <div className="text-center text-gray-400 py-12">Loading users...</div>
        ) : (
          <div className="space-y-4">
            {filteredUsers.length > 0 ? (
              filteredUsers.map((user) => (
                <div
                  key={user._id}
                  className="bg-slate-800/40 border border-slate-700/50 rounded-2xl p-6 hover:border-blue-500/50 transition"
                >
                  <div className="grid grid-cols-1 md:grid-cols-6 gap-4 items-center">

                    <div>
                      <p className="text-gray-400 text-sm">Name</p>
                      <p className="text-white font-semibold">{user.name}</p>
                    </div>

                    <div>
                      <p className="text-gray-400 text-sm">Email</p>
                      <p className="text-white text-sm break-all">{user.email}</p>
                    </div>

                    <div>
                      <p className="text-gray-400 text-sm">Phone</p>
                      <p className="text-white font-semibold">{user.phone || "N/A"}</p>
                    </div>

                    <div>
                      <p className="text-gray-400 text-sm">City</p>
                      <p className="text-white">{user.city || "N/A"}</p>
                    </div>

                    <div>
                      <div className="flex gap-2 flex-wrap">
                        <span className={`px-3 py-1 rounded-lg text-xs font-semibold ${getRoleColor(user.role)}`}>
                          {user.role ? user.role.charAt(0).toUpperCase() + user.role.slice(1) : "User"}
                        </span>
                        <span className={`px-3 py-1 rounded-lg text-xs font-semibold ${getStatusColor(user.isActive !== false)}`}>
                          {user.isActive !== false ? "Active" : "Inactive"}
                        </span>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => toggleUserStatus(user._id)}
                        className={`flex-1 ${user.isActive !== false ? "bg-orange-600 hover:bg-orange-700" : "bg-green-600 hover:bg-green-700"} text-white px-3 py-2 rounded-lg text-sm font-semibold transition`}
                      >
                        {user.isActive !== false ? "Deactivate" : "Activate"}
                      </button>
                      <button
                        onClick={() => deleteUser(user._id)}
                        className="flex-1 bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded-lg text-sm font-semibold transition"
                      >
                        Delete
                      </button>
                    </div>

                  </div>
                </div>
              ))
            ) : (
              <div className="text-center text-gray-400 py-12">
                <p className="text-xl">No users found</p>
              </div>
            )}
          </div>
        )}

      </div>
      </main>
    </div>
  );
}

export default AdminUsers;