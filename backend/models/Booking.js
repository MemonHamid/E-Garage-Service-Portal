import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: [true, "User is required"]
  },
  service: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Service",
    required: [true, "Service is required"]
  },
  provider: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: [true, "Provider is required"]
  },
  date: {
    type: Date,
    required: [true, "Booking date is required"],
    validate: {
      validator: function(date) {
        return date >= new Date();
      },
      message: "Booking date cannot be in the past"
    }
  },
  time: {
    type: String,
    required: [true, "Booking time is required"],
    validate: {
      validator: function(time) {
        return /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/.test(time);
      },
      message: "Time must be in HH:MM format"
    }
  },
  status: {
    type: String,
    enum: ["pending", "confirmed", "in-progress", "completed", "cancelled"],
    default: "pending"
  },
  notes: {
    type: String,
    trim: true,
    maxlength: [500, "Notes cannot exceed 500 characters"]
  },
  totalPrice: {
    type: Number,
    required: true,
    min: [0, "Total price cannot be negative"]
  },
  paymentStatus: {
    type: String,
    enum: ["pending", "paid", "refunded"],
    default: "pending"
  },
  vehicleDetails: {
    model: { type: String, required: true },
    registrationNumber: { type: String, required: true }
  }
}, {
  timestamps: true
});

// Index for faster queries
bookingSchema.index({ user: 1, date: -1 });
bookingSchema.index({ provider: 1, date: -1 });
bookingSchema.index({ status: 1, date: -1 });

// Prevent double booking for same provider at same time
bookingSchema.pre("save", async function(next) {
  if (this.isNew || this.isModified("date") || this.isModified("time") || this.isModified("provider")) {
    const existingBooking = await mongoose.model("Booking").findOne({
      provider: this.provider,
      date: this.date,
      time: this.time,
      status: { $in: ["pending", "confirmed", "in-progress"] },
      _id: { $ne: this._id }
    });

    if (existingBooking) {
      const error = new Error("Provider is already booked at this time");
      error.statusCode = 409;
      return next(error);
    }
  }
  next();
});

const Booking = mongoose.model("Booking", bookingSchema);

export default Booking;