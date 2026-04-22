import Razorpay from "razorpay";
import crypto from "crypto";
import Payment from "../models/Payment.js";
import Booking from "../models/Booking.js";

let razorpayInstance;
const getRazorpay = () => {
  if (!razorpayInstance) {
    razorpayInstance = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });
  }
  return razorpayInstance;
};

// Create order
export const createOrder = async (req, res) => {
  try {
    const razorpay = getRazorpay();
    const { amount, currency = "INR", receipt, bookingId } = req.body;

    if (!bookingId) {
      return res.status(400).json({ error: "Booking ID is required" });
    }

    const options = {
      amount: amount * 100, // Razorpay expects amount in paisa
      currency,
      receipt,
    };

    const order = await razorpay.orders.create(options);
    
    // Create tracking Payment doc in DB
    await Payment.create({
      booking: bookingId,
      user: req.user._id || req.user.id,
      amount: amount,
      paymentMethod: "card", // Defaulting, can be updated later
      razorpayOrderId: order.id,
      status: "pending"
    });

    res.json(order);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Create Cash On Delivery (COD) order
export const createCodOrder = async (req, res) => {
  try {
    const { amount, bookingId } = req.body;

    if (!bookingId) {
      return res.status(400).json({ error: "Booking ID is required" });
    }

    // Create tracking Payment doc in DB as Cash
    const newPayment = await Payment.create({
      booking: bookingId,
      user: req.user._id || req.user.id,
      amount: amount,
      paymentMethod: "cash",
      status: "pending" // Stays pending until provider collects it.
    });

    res.json({ success: true, message: "COD recorded successfully", payment: newPayment });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Verify payment
export const verifyPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    const sign = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSign = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(sign.toString())
      .digest("hex");

    if (razorpay_signature === expectedSign) {
      // Payment verified successfully
      
      // Update Payment model
      const payment = await Payment.findOneAndUpdate(
        { razorpayOrderId: razorpay_order_id },
        { 
          razorpayPaymentId: razorpay_payment_id,
          status: "completed"
        },
        { new: true }
      );

      // Optionally, update the generic booking model
      if (payment) {
         await Booking.findByIdAndUpdate(payment.booking, { paymentStatus: "paid" });
      }

      res.json({
        success: true,
        message: "Payment verified successfully",
        payment_id: razorpay_payment_id,
        order_id: razorpay_order_id
      });
    } else {
      // Payment verification failed
      await Payment.findOneAndUpdate(
        { razorpayOrderId: razorpay_order_id },
        { status: "failed" }
      );

      res.status(400).json({
        success: false,
        message: "Payment verification failed"
      });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get payment details
export const getPayment = async (req, res) => {
  try {
    const razorpay = getRazorpay();
    const payment = await razorpay.payments.fetch(req.params.id);
    res.json(payment);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};