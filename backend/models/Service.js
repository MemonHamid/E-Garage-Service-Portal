import mongoose from "mongoose";

const serviceSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, "Service name is required"],
    trim: true,
    maxlength: [100, "Service name cannot exceed 100 characters"]
  },
  description: {
    type: String,
    required: [true, "Service description is required"],
    trim: true,
    maxlength: [500, "Description cannot exceed 500 characters"]
  },
  price: {
    type: Number,
    required: [true, "Price is required"],
    min: [0, "Price cannot be negative"]
  },
  duration: {
    type: Number,
    required: [true, "Duration is required"],
    min: [15, "Duration must be at least 15 minutes"],
    max: [480, "Duration cannot exceed 8 hours"]
  },
  category: {
    type: String,
    required: [true, "Category is required"]
  },
  image: {
    type: String,
    default: ""
  },
  isActive: {
    type: Boolean,
    default: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  }
}, {
  timestamps: true
});

// Index for faster queries
serviceSchema.index({ category: 1, isActive: 1 });
serviceSchema.index({ name: "text", description: "text" });

const Service = mongoose.model("Service", serviceSchema);

export default Service;