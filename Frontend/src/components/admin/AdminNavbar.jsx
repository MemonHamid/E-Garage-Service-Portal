import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";

function AdminSidebar() {
  const [open, setOpen] = useState(true);
  const navigate = useNavigate();

  const logout = () => {
    localStorage.clear();
    navigate("/admin/login");
  };

  return (
    <div className="bg-black text-white h-screen p-5 w-60">
      <button onClick={() => setOpen(!open)}>☰</button>

      <h2 className="text-xl mt-4">Admin Panel</h2>

      <ul className="mt-5 space-y-4">
        <li><Link to="/admin/dashboard">Dashboard</Link></li>
        <li><Link to="/admin/services">Services</Link></li>
        <li><Link to="/admin/add-service">Add Service</Link></li>
        <li><Link to="/admin/bookings">Bookings</Link></li>
        <li><Link to="/admin/users">Users</Link></li>
      </ul>

      <button onClick={logout} className="mt-10 bg-red-500 px-2 py-1">
        Logout
      </button>
    </div>
  );
}

export default AdminNavbar;