import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

// USER
import UserLogin from "./components/user/UserLogin";
import UserSignup from "./components/user/UserSignup";
import UserDashboard from "./components/user/UserDashboard";
import Services from "./components/user/Services";
import MyBookings from "./components/user/MyBookings";
import ContactUs from "./components/user/ContactUs";
import UserProfile from "./components/user/UserProfile";

// ADMIN
import AdminLogin from "./components/admin/AdminLogin";
import AdminSignup from "./components/admin/AdminSignup";
import AdminDashboard from "./components/admin/AdminDashboard";
import AdminServices from "./components/admin/AdminServices";
import AdminBookings from "./components/admin/AdminBookings";
import AdminUsers from "./components/admin/AdminUsers";
import AdminAddService from "./components/admin/AdminAddService";

// PROVIDER
import ProviderLogin from "./components/provider/ProviderLogin";
import ProviderSignup from "./components/provider/ProviderSignUp";
import ProviderDashboard from "./components/provider/ProviderDashboard";
import ProviderServices from "./components/provider/ProviderServices";

function App() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <BrowserRouter>
        <Routes>

          {/* USER */}
          <Route path="/" element={<UserLogin />} />
          <Route path="/signup" element={<UserSignup />} />
          <Route path="/user/dashboard" element={<UserDashboard />} />
          <Route path="/user-dashboard" element={<UserDashboard />} />
          <Route path="/dashboard" element={<UserDashboard />} />
          <Route path="/user/services" element={<Services />} />
          <Route path="/services" element={<Services />} />
          <Route path="/user/bookings" element={<MyBookings />} />
          <Route path="/bookings" element={<MyBookings />} />
          <Route path="/my-bookings" element={<MyBookings />} />
          <Route path="/contact" element={<ContactUs />} />
          <Route path="/user/contact" element={<ContactUs />} />
          <Route path="/user/profile" element={<UserProfile />} />

          {/* ADMIN */}
          <Route path="/admin" element={<AdminLogin />} />
          <Route path="/login-admin" element={<AdminLogin />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin/signup" element={<AdminSignup />} />
          <Route path="/signup-admin" element={<AdminSignup />} />
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin-dashboard" element={<AdminDashboard />} />
          <Route path="/admin/services" element={<AdminServices />} />
          <Route path="/admin/bookings" element={<AdminBookings />} />
          <Route path="/admin/users" element={<AdminUsers />} />
          <Route path="/admin/add-service" element={<AdminAddService />} />

          {/* PROVIDER */}
          <Route path="/provider" element={<ProviderLogin />} />
          <Route path="/login-provider" element={<ProviderLogin />} />
          <Route path="/provider/login" element={<ProviderLogin />} />
          <Route path="/provider/signup" element={<ProviderSignup />} />
          <Route path="/signup-provider" element={<ProviderSignup />} />
          <Route path="/provider/dashboard" element={<ProviderDashboard />} />
          <Route path="/provider-dashboard" element={<ProviderDashboard />} />
          <Route path="/provider/services" element={<ProviderServices />} />

        </Routes>

        {/* ✅ Toast */}
        <ToastContainer
          position="top-right"
          autoClose={2500}
          theme="dark"
        />
      </BrowserRouter>
    </div>
  );
}

export default App;