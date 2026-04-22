import Service from "../models/Service.js";

// Get all services
export const getAllServices = async (req, res) => {
  try {
    const { category, search, page = 1, limit = 10 } = req.query;

    let query = { isActive: true };

    // Filter by category
    if (category) {
      query.category = category;
    }

    // Search by name or description
    if (search) {
      query.$text = { $search: search };
    }

    const services = await Service.find(query)
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Service.countDocuments(query);

    res.json({
      services,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalServices: total,
        hasNext: page * limit < total,
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error("Get services error:", error);
    res.status(500).json({ msg: "Server error while fetching services" });
  }
};

// Get service by ID
export const getServiceById = async (req, res) => {
  try {
    const service = await Service.findById(req.params.id)
      .populate("createdBy", "name email");

    if (!service) {
      return res.status(404).json({ msg: "Service not found" });
    }

    res.json(service);
  } catch (error) {
    console.error("Get service error:", error);
    res.status(500).json({ msg: "Server error while fetching service" });
  }
};

// Create new service
export const createService = async (req, res) => {
  try {
    const { name, description, price, duration, category, image } = req.body;

    if (!name || !description || !price || !duration || !category) {
      return res.status(400).json({ msg: "All required fields must be provided" });
    }

    if (!req.user) {
      return res.status(401).json({ msg: "User authentication required" });
    }

    // Get the user ID safely
    const creatorId = req.user._id || req.user.id || req.user.userId;

    const service = new Service({
      name,
      description,
      price: parseFloat(price),
      duration: parseInt(duration),
      category,
      image,
      createdBy: creatorId
    });

    await service.save();

    await service.populate("createdBy", "name email");

    res.status(201).json(service);
  } catch (error) {
    console.error("Create service error:", error);
    // Extract and send Mongoose Validation errors to the frontend
    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map(val => val.message);
      return res.status(400).json({ msg: messages.join(", ") });
    }
    res.status(500).json({ msg: "Server error while creating service", error: error.message });
  }
};

// Update service
export const updateService = async (req, res) => {
  try {
    const { name, description, price, duration, category, image, isActive } = req.body;

    const service = await Service.findById(req.params.id);

    if (!service) {
      return res.status(404).json({ msg: "Service not found" });
    }

    // Check if user is authorized to update (admin or service creator)
    if (req.user.role !== "admin" && service.createdBy.toString() !== req.user.id) {
      return res.status(403).json({ msg: "Not authorized to update this service" });
    }

    // Update fields
    if (name) service.name = name;
    if (description) service.description = description;
    if (price) service.price = parseFloat(price);
    if (duration) service.duration = parseInt(duration);
    if (category) service.category = category;
    if (image !== undefined) service.image = image;
    if (isActive !== undefined) service.isActive = isActive;

    await service.save();
    await service.populate("createdBy", "name email");

    res.json(service);
  } catch (error) {
    console.error("Update service error:", error);
    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map(val => val.message);
      return res.status(400).json({ msg: messages.join(", ") });
    }
    res.status(500).json({ msg: "Server error while updating service", error: error.message });
  }
};

// Delete service
export const deleteService = async (req, res) => {
  try {
    const service = await Service.findById(req.params.id);

    if (!service) {
      return res.status(404).json({ msg: "Service not found" });
    }

    // Only admin can delete services
    if (req.user.role !== "admin") {
      return res.status(403).json({ msg: "Only admins can delete services" });
    }

    await Service.findByIdAndDelete(req.params.id);

    res.json({ msg: "Service deleted successfully" });
  } catch (error) {
    console.error("Delete service error:", error);
    res.status(500).json({ msg: "Server error while deleting service" });
  }
};

// Get services by provider
export const getServicesByProvider = async (req, res) => {
  try {
    const services = await Service.find({
      createdBy: req.params.providerId,
      isActive: true
    }).sort({ createdAt: -1 });

    res.json(services);
  } catch (error) {
    console.error("Get provider services error:", error);
    res.status(500).json({ msg: "Server error while fetching provider services" });
  }
};