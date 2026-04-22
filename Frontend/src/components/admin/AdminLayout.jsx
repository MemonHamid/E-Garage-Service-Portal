import { useNavigate } from "react-router-dom";

function AdminLayout({ children }) {
  const navigate = useNavigate();

  const logout = () => {
    localStorage.removeItem("token");
    navigate("/admin");
  };

  return (
    <div className="flex h-screen">

      {/* SIDEBAR */}
      <div className="w-64 bg-black text-white p-5">
        <h2 className="text-xl font-bold mb-6">🔧 Admin</h2>

        <ul className="space-y-3">
          <li onClick={() => navigate("/admin/dashboard")} className="cursor-pointer hover:text-yellow-400">Dashboard</li>
          <li onClick={() => navigate("/admin/services")} className="cursor-pointer hover:text-yellow-400">Services</li>
          <li onClick={() => navigate("/admin/bookings")} className="cursor-pointer hover:text-yellow-400">Bookings</li>
          <li onClick={() => navigate("/admin/users")} className="cursor-pointer hover:text-yellow-400">Users</li>
        </ul>

        <button
          onClick={logout}
          className="mt-10 bg-red-500 px-3 py-1 rounded w-full"
        >
          Logout
        </button>
      </div>

      {/* MAIN */}
      <div className="flex-1 bg-gray-100">

        {/* NAVBAR */}
        <div className="bg-white shadow p-4 flex justify-between">
          <h1 className="font-bold">Admin Panel</h1>
          <span>Welcome Admin 👋</span>
        </div>

        {/* PAGE CONTENT */}
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

export default AdminLayout;