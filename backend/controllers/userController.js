import User from "../models/User.js";

// Get all users and providers
export const getAllUsers = async (req, res) => {
  try {
    // Optional: Allow filtering by role if ?role=provider is passed in the URL
    const query = req.query.role ? { role: req.query.role } : {};
    const users = await User.find(query).select("-password").sort({ createdAt: -1 });
    
    res.status(200).json({ users });
  } catch (error) {
    console.error("Fetch users error:", error);
    res.status(500).json({ msg: "Server error while fetching users" });
  }
};