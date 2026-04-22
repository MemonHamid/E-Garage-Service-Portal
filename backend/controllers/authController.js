import jwt from "jsonwebtoken";
import User from "../models/User.js";
import bcrypt from "bcryptjs";

// Generate JWT Token
const generateToken = (userId, role) => {
  return jwt.sign({ id: userId, role }, process.env.JWT_SECRET || "fallback_secret", {
    expiresIn: "7d",
  });
};

// Register User
export const registerUser = async (req, res) => {
  try {
    const { name, email, password, phone, city, address } = req.body;

    if (!name || !email || !password || !phone || !city) {
      return res.status(400).json({ msg: "All required fields must be provided" });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ msg: "User already exists with this email" });
    }

    // Create new user
    const user = new User({
      name,
      email,
      password,
      phone,
      city,
      address,
      role: "user"
    });

    await user.save();

    const token = generateToken(user._id, user.role);

    res.status(201).json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        city: user.city
      },
    });
  } catch (error) {
    console.error("Registration error:", error);
    res.status(500).json({ msg: error.message || "Server error during registration" });
  }
};

// Login User
export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ msg: "Email and password are required" });
    }

    // Find user by email and include password for comparison
    const user = await User.findOne({ email, role: "user" }).select("+password");
    if (!user) {
      console.log(`User login failed: No user found with email ${email} and role 'user'`);
      return res.status(401).json({ msg: "Invalid credentials" });
    }

    // Check password
    let isPasswordValid = false;
    if (typeof user.comparePassword === "function") {
      isPasswordValid = await user.comparePassword(password);
    } else {
      isPasswordValid = await bcrypt.compare(password, user.password);
    }

    if (!isPasswordValid) {
      console.log(`User login failed: Incorrect password for ${email}`);
      return res.status(401).json({ msg: "Invalid credentials" });
    }

    // Check if user is active
    if (user.isActive === false) {
      console.log(`User login failed: Account is deactivated for ${email}`);
      return res.status(401).json({ msg: "Account is deactivated" });
    }

    const token = generateToken(user._id, user.role);

    res.json({
      token,
      role: user.role,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        city: user.city
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ msg: error.message || "Server error during login" });
  }
};

// Register Provider
export const registerProvider = async (req, res) => {
  try {
    const { name, email, password, phone, city, address } = req.body;

    if (!name || !email || !password || !phone || !city) {
      return res.status(400).json({ msg: "All required fields must be provided" });
    }

    // Check if provider already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ msg: "User already exists with this email" });
    }

    // Create new provider
    const user = new User({
      name,
      email,
      password,
      phone,
      city,
      address,
      role: "provider"
    });

    await user.save();

    const token = generateToken(user._id, user.role);

    res.status(201).json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        city: user.city
      },
    });
  } catch (error) {
    console.error("Provider registration error:", error);
    res.status(500).json({ msg: error.message || "Server error during provider registration" });
  }
};

// Login Provider
export const loginProvider = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ msg: "Email and password are required" });
    }

    // Find provider by email and include password for comparison
    const user = await User.findOne({ email, role: "provider" }).select("+password");
    if (!user) {
      return res.status(401).json({ msg: "Invalid credentials" });
    }

    // Check password
    let isPasswordValid = false;
    if (typeof user.comparePassword === "function") {
      isPasswordValid = await user.comparePassword(password);
    } else {
      isPasswordValid = await bcrypt.compare(password, user.password);
    }

    if (!isPasswordValid) {
      return res.status(401).json({ msg: "Invalid credentials" });
    }

    // Check if provider is active
    if (user.isActive === false) {
      return res.status(401).json({ msg: "Account is deactivated" });
    }

    const token = generateToken(user._id, user.role);

    res.json({
      token,
      role: user.role,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        city: user.city
      }
    });
  } catch (error) {
    console.error("Provider login error:", error);
    res.status(500).json({ msg: error.message || "Server error during provider login" });
  }
};

// Register Admin
export const registerAdmin = async (req, res) => {
  try {
    const { name, email, password, phone, city, address } = req.body;

    if (!name || !email || !password || !phone || !city) {
      return res.status(400).json({ msg: "All required fields must be provided" });
    }

    // Check if admin already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ msg: "User already exists with this email" });
    }

    // Create new admin
    const user = new User({
      name,
      email,
      password,
      phone,
      city,
      address,
      role: "admin"
    });

    await user.save();

    const token = generateToken(user._id, user.role);

    res.status(201).json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        city: user.city
      },
    });
  } catch (error) {
    console.error("Admin registration error:", error);
    res.status(500).json({ msg: error.message || "Server error during admin registration" });
  }
};

// Login Admin
export const loginAdmin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ msg: "Email and password are required" });
    }

    // Find admin by email and include password for comparison
    const user = await User.findOne({ email, role: "admin" }).select("+password");
    if (!user) {
      console.log(`Admin login failed: No admin found with email ${email}`);
      return res.status(401).json({ msg: "Invalid credentials" });
    }

    // Check password
    let isPasswordValid = false;
    if (typeof user.comparePassword === "function") {
      isPasswordValid = await user.comparePassword(password);
    } else {
      isPasswordValid = await bcrypt.compare(password, user.password);
    }

    if (!isPasswordValid) {
      console.log(`Admin login failed: Incorrect password for ${email}`);
      return res.status(401).json({ msg: "Invalid credentials" });
    }

    // Check if admin is active
    if (user.isActive === false) {
      console.log(`Admin login failed: Account is deactivated for ${email}`);
      return res.status(401).json({ msg: "Account is deactivated" });
    }

    const token = generateToken(user._id, user.role);

    res.json({
      token,
      role: user.role,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        city: user.city
      }
    });
  } catch (error) {
    console.error("Admin login error:", error);
    res.status(500).json({ msg: error.message || "Server error during admin login" });
  }
};

// Get Current User
export const getCurrentUser = async (req, res) => {
  try {
    res.json({ user: req.user });
  } catch (error) {
    res.status(500).json({ msg: error.message });
  }
};
