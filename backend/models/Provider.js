import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const providerSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true, select: false },
  role: { type: String, default: "provider" },
  phone: { type: String, required: true },
  city: { type: String, required: true },
  address: { type: String },
  isActive: { type: Boolean, default: true },
  profileImage: { type: String },
  // Providers might have specific fields like this:
  servicesOffered: [{ type: String }] 
}, { timestamps: true });

// Hash password before saving
providerSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Method to compare password
providerSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

export default mongoose.model("Provider", providerSchema);