import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema({
  booking: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Booking', 
    required: true 
  },
  user: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  provider: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  rating: { 
    type: Number, 
    required: true, 
    min: 1, 
    max: 5 
  },
  comment: { 
    type: String, 
    trim: true, 
    maxlength: 1000 
  },
}, { timestamps: true });

// Ensure a user can only review a specific booking once
reviewSchema.index({ booking: 1, user: 1 }, { unique: true });

export default mongoose.model("Review", reviewSchema);
