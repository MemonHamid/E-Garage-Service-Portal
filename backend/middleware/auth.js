import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Provider from "../models/Provider.js";

export const authenticate = async (req, res, next) => {
  try {
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
      console.log("\x1b[31m❌ No Token Found\x1b[0m");
      return res.status(401).json({ msg: "Not authorized to access this route" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || "fallback_secret");
    
    // Support both 'id' and '_id' depending on how the token was signed
    const userId = decoded.id || decoded._id || decoded.userId;
    
    // Fetch from User collection first, if not found then check Provider collection
    req.user = (await User.findById(userId)) || (await Provider.findById(userId));

    if (!req.user) {
      console.log("\x1b[33m⚠️ User database me nahi mila, using token payload as fallback.\x1b[0m");
      // Crash se bachane ke liye aur role check pass karne ke liye token ka data use kar lein
      req.user = decoded; 
    }
    
    next();
  } catch (error) {
    console.error("\x1b[31m❌ Authentication Error:\x1b[0m", error.message);
    return res.status(401).json({ msg: "Not authorized to access this route" });
  }
};

export const authorize = (...roles) => {
  return (req, res, next) => {
    // Agar user me role hi na ho
    if (!req.user || !req.user.role) {
      console.log("\x1b[31m❌ Authorization Error: Role is missing!\x1b[0m");
      return res.status(403).json({ msg: "Not authorized to this route" });
    }

    // Role check ko case-insensitive banane ke liye (e.g. "Provider" == "provider")
    const userRole = req.user.role.toLowerCase();
    const allowedRoles = roles.map(r => r.toLowerCase());

    if (!allowedRoles.includes(userRole)) {
      console.log(`\x1b[31m❌ Blocked! User role '${userRole}' is not in allowed roles: [${allowedRoles.join(", ")}]\x1b[0m`);
      return res.status(403).json({ msg: "Not authorized to this route" });
    }
    
    next();
  };
};
