import Booking from "../models/Booking.js";
import Service from "../models/Service.js";
import User from "../models/User.js";

// Get user bookings
export const getUserBookings = async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;

    let query = { user: req.user.id };

    if (status) {
      query.status = status;
    }

    const bookings = await Booking.find(query)
      .populate("service", "name price duration category")
      .populate("provider", "name email phone city")
      .sort({ date: -1, time: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Booking.countDocuments(query);

    res.json({
      bookings,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalBookings: total,
        hasNext: page * limit < total,
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error("Get user bookings error:", error);
    res.status(500).json({ msg: "Server error while fetching bookings" });
  }
};

// Get provider bookings
export const getProviderBookings = async (req, res) => {
  try {
    const { page = 1, limit = 10, status, date } = req.query;

    let query = { provider: req.user.id };

    if (status) {
      query.status = status;
    }

    if (date) {
      const startDate = new Date(date);
      const endDate = new Date(startDate);
      endDate.setDate(startDate.getDate() + 1);
      query.date = { $gte: startDate, $lt: endDate };
    }

    const bookings = await Booking.find(query)
      .populate("user", "name email phone city")
      .populate("service", "name price duration category")
      .sort({ date: -1, time: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Booking.countDocuments(query);

    res.json({
      bookings,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalBookings: total,
        hasNext: page * limit < total,
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error("Get provider bookings error:", error);
    res.status(500).json({ msg: "Server error while fetching provider bookings" });
  }
};

// Get all bookings (Admin)
export const getAllBookings = async (req, res) => {
  try {
    const { page = 1, limit = 10, status, provider, user } = req.query;

    let query = {};

    if (status) {
      query.status = status;
    }

    if (provider) {
      query.provider = provider;
    }

    if (user) {
      query.user = user;
    }

    const bookings = await Booking.find(query)
      .populate("user", "name email phone city")
      .populate("service", "name price duration category")
      .populate("provider", "name email phone city")
      .sort({ date: -1, time: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Booking.countDocuments(query);

    res.json({
      bookings,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalBookings: total,
        hasNext: page * limit < total,
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error("Get all bookings error:", error);
    res.status(500).json({ msg: "Server error while fetching all bookings" });
  }
};

// Create booking
export const createBooking = async (req, res) => {
  try {
    const { serviceId, providerId, date, time, notes, vehicleDetails } = req.body;

    if (!serviceId || !providerId || !date || !time || !vehicleDetails) {
      return res.status(400).json({ msg: "All required fields must be provided" });
    }

    // Validate service exists
    const service = await Service.findById(serviceId);
    if (!service || !service.isActive) {
      return res.status(404).json({ msg: "Service not found or inactive" });
    }

    // Validate provider exists and is a provider
    const provider = await User.findById(providerId);
    if (!provider || provider.role !== "provider" || !provider.isActive) {
      return res.status(404).json({ msg: "Provider not found or inactive" });
    }

    // Check if provider offers this service
    if (service.createdBy.toString() !== providerId) {
      return res.status(400).json({ msg: "Provider does not offer this service" });
    }

    const booking = new Booking({
      user: req.user.id,
      service: serviceId,
      provider: providerId,
      date: new Date(date),
      time,
      notes,
      totalPrice: service.price,
      vehicleDetails
    });

    await booking.save();

    await booking.populate([
      { path: "service", select: "name price duration category" },
      { path: "provider", select: "name email phone city" },
      { path: "user", select: "name email phone city" }
    ]);

    res.status(201).json(booking);
  } catch (error) {
    console.error("Create booking error:", error);

    // Handle duplicate booking error
    if (error.code === 11000) {
      return res.status(409).json({ msg: "A booking already exists for this date and time." });
    }

    res.status(500).json({ msg: "Server error while creating booking" });
  }
};

// Update booking status
export const updateBookingStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!status || !["pending", "confirmed", "in-progress", "completed", "cancelled"].includes(status)) {
      return res.status(400).json({ msg: "Valid status is required" });
    }

    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ msg: "Booking not found" });
    }

    // Check authorization
    const isUser = booking.user.toString() === req.user.id;
    const isProvider = booking.provider.toString() === req.user.id;
    const isAdmin = req.user.role === "admin";

    if (!isUser && !isProvider && !isAdmin) {
      return res.status(403).json({ msg: "Not authorized to update this booking" });
    }

    // Business rules for status updates
    if (isUser && !["cancelled"].includes(status)) {
      return res.status(403).json({ msg: "Users can only cancel bookings" });
    }

    if (isProvider && !["confirmed", "in-progress", "completed"].includes(status)) {
      return res.status(403).json({ msg: "Providers can only update to confirmed, in-progress, or completed" });
    }

    booking.status = status;
    await booking.save();

    await booking.populate([
      { path: "service", select: "name price duration category" },
      { path: "provider", select: "name email phone city" },
      { path: "user", select: "name email phone city" }
    ]);

    res.json(booking);
  } catch (error) {
    console.error("Update booking status error:", error);
    res.status(500).json({ msg: "Server error while updating booking status" });
  }
};

// Cancel booking
export const cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ msg: "Booking not found" });
    }

    // Check authorization
    const isUser = booking.user.toString() === req.user.id;
    const isProvider = booking.provider.toString() === req.user.id;
    const isAdmin = req.user.role === "admin";

    if (!isUser && !isProvider && !isAdmin) {
      return res.status(403).json({ msg: "Not authorized to cancel this booking" });
    }

    // Cannot cancel completed bookings
    if (booking.status === "completed") {
      return res.status(400).json({ msg: "Cannot cancel completed bookings" });
    }

    booking.status = "cancelled";
    await booking.save();

    await booking.populate([
      { path: "service", select: "name price duration category" },
      { path: "provider", select: "name email phone city" },
      { path: "user", select: "name email phone city" }
    ]);

    res.json(booking);
  } catch (error) {
    console.error("Cancel booking error:", error);
    res.status(500).json({ msg: "Server error while cancelling booking" });
  }
};

// Delete booking
export const deleteBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ msg: "Booking not found" });
    }

    // Only admin can delete bookings
    if (req.user.role !== "admin") {
      return res.status(403).json({ msg: "Only admins can delete bookings" });
    }

    await Booking.findByIdAndDelete(req.params.id);

    res.json({ msg: "Booking deleted successfully" });
  } catch (error) {
    console.error("Delete booking error:", error);
    res.status(500).json({ msg: "Server error while deleting booking" });
  }
};