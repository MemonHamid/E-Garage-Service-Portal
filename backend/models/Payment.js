import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema({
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
  amount: { 
    type: Number, 
    required: true 
  },
  paymentMethod: { 
    type: String, 
    enum: ['card', 'upi', 'wallet', 'cash'], 
    default: 'card'
  },
  status: { 
    type: String, 
    enum: ['pending', 'completed', 'failed', 'refunded'], 
    default: 'pending' 
  },
  razorpayOrderId: { 
    type: String, 
    unique: true, 
    sparse: true 
  },
  razorpayPaymentId: {
    type: String,
    unique: true,
    sparse: true
  },
  invoiceUrl: { 
    type: String 
  } // Link to generated digital invoice pdf
}, { timestamps: true });

export default mongoose.model("Payment", paymentSchema);
