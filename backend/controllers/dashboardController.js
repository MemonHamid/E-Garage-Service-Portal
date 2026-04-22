import User from "../models/User.js";
import Booking from "../models/Booking.js";
import Service from "../models/Service.js";

export const getAdminDashboardStats = async (req, res) => {
  try {
    // 1. Total Users (filtering by role "user")
    const totalUsers = await User.countDocuments({ role: "user" });

    // 2. Total Providers (optional, but good for a complete dashboard)
    const totalProviders = await User.countDocuments({ role: "provider" });

    // 3. Total Bookings
    const totalBookings = await Booking.countDocuments();

    // 4. Total Services
    const totalServices = await Service.countDocuments();

    // 5. Pending Bookings
    const pendingBookings = await Booking.countDocuments({ status: "pending" });

    // 4. Total Revenue (Sum of totalPrice where payment is "paid")
    const revenueResult = await Booking.aggregate([
      { $match: { paymentStatus: "paid" } },
      { $group: { _id: null, totalRevenue: { $sum: "$totalPrice" } } }
    ]);
    const totalRevenue = revenueResult.length > 0 ? revenueResult[0].totalRevenue : 0;

    // 5. Recent 5 Bookings for the dashboard table
    const recentBookings = await Booking.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .select("-vehicleDetails") // exclude heavy details if not needed
      .populate("user", "name email")
      .populate("provider", "name email");

    res.status(200).json({
      totalUsers,
      totalProviders,
      totalBookings,
      totalRevenue,
      recentBookings,
      totalServices,
      pendingBookings
    });
  } catch (error) {
    console.error("Dashboard API Error:", error);
    res.status(500).json({ msg: "Server error while fetching dashboard stats" });
  }
};