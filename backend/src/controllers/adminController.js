import { prisma } from "../config/database.js";
import { hashPassword } from "../utils/passwordUtils.js";

import {
  adminCreateUserSchema,
  storeSchema,
} from "../utils/validationSchemas.js";

// Dashboard stats
const getDashboardStats = async (req, res) => {
  try {
    const totalUsers = await prisma.user.count();
    const totalStores = await prisma.store.count();
    const totalRatings = await prisma.rating.count();

    res.json({
      totalUsers,
      totalStores,
      totalRatings,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};

// Get all users with filters and sorting
const getAllUsers = async (req, res) => {
  try {
    const { search, role, sortBy = "name", sortOrder = "asc" } = req.query;

    let whereClause = {};

    // Handle role filter separately
    if (role && ["ADMIN", "USER", "STORE_OWNER"].includes(role.toUpperCase())) {
      whereClause.role = role.toUpperCase();
    }

    // Handle text search
    if (search) {
      whereClause.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { email: { contains: search, mode: "insensitive" } },
        { address: { contains: search, mode: "insensitive" } },
      ];
    }

    const users = await prisma.user.findMany({
      where: whereClause,
      select: {
        id: true,
        name: true,
        email: true,
        address: true,
        role: true,
        createdAt: true,
      },
      orderBy: {
        [sortBy]: sortOrder,
      },
    });

    res.json(users);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};

// Get single user with details
const getUserById = async (req, res) => {
  try {
    const userId = parseInt(req.params.id);

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        address: true,
        role: true,
        createdAt: true,
      },
    });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // If user is store owner, get their rating
    let storeRating = null;
    if (user.role === "STORE_OWNER") {
      const stores = await prisma.store.findMany({
        where: { ownerId: userId },
        include: {
          ratings: true,
        },
      });

      storeRating = stores.map((store) => {
        const ratings = store.ratings.map((r) => r.rating);
        const averageRating =
          ratings.length > 0
            ? ratings.reduce((a, b) => a + b, 0) / ratings.length
            : 0;

        return {
          storeName: store.name,
          averageRating: Number(averageRating.toFixed(1)),
          totalRatings: ratings.length,
        };
      });
    }

    res.json({
      ...user,
      storeRating: storeRating,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};

// Create new user (admin only)
const createUser = async (req, res) => {
  try {
    const validation = adminCreateUserSchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({ error: validation.error.errors });
    }

    const { name, email, address, password, role } = validation.data;

    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return res
        .status(400)
        .json({ error: "User already exists with this email" });
    }

    const hashedPassword = await hashPassword(password);

    const user = await prisma.user.create({
      data: {
        name,
        email,
        address,
        password: hashedPassword,
        role,
      },
      select: {
        id: true,
        name: true,
        email: true,
        address: true,
        role: true,
        createdAt: true,
      },
    });

    res.status(201).json(user);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};

// Get all stores (admin view)
const getAllStores = async (req, res) => {
  try {
    const { search, sortBy = "name", sortOrder = "asc" } = req.query;

    let whereClause = {};

    if (search) {
      whereClause = {
        OR: [
          { name: { contains: search, mode: "insensitive" } },
          { email: { contains: search, mode: "insensitive" } },
          { address: { contains: search, mode: "insensitive" } },
        ],
      };
    }

    const stores = await prisma.store.findMany({
      where: whereClause,
      include: {
        owner: {
          select: {
            name: true,
            email: true,
          },
        },
        ratings: true,
      },
      orderBy: {
        [sortBy]: sortOrder,
      },
    });

    const storesWithRating = stores.map((store) => {
      const ratings = store.ratings.map((r) => r.rating);
      const averageRating =
        ratings.length > 0
          ? ratings.reduce((a, b) => a + b, 0) / ratings.length
          : 0;

      return {
        id: store.id,
        name: store.name,
        email: store.email,
        address: store.address,
        ownerName: store.owner.name,
        averageRating: Number(averageRating.toFixed(1)),
        totalRatings: ratings.length,
        createdAt: store.createdAt,
      };
    });

    res.json(storesWithRating);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};

// Create store (admin)
const createStore = async (req, res) => {
  try {
    const validation = storeSchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({ error: validation.error.errors });
    }

    const { name, email, address, ownerId } = validation.data;

    if (!ownerId) {
      return res.status(400).json({ error: "Owner ID is required" });
    }

    const owner = await prisma.user.findUnique({
      where: { id: ownerId },
    });

    if (!owner) {
      return res.status(400).json({ error: "Owner not found" });
    }

    if (owner.role !== "STORE_OWNER") {
      return res.status(400).json({ error: "User must be a Store Owner" });
    }

    const store = await prisma.store.create({
      data: {
        name,
        email,
        address,
        ownerId,
        createdBy: req.user.id,
      },
    });

    res.status(201).json(store);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};

export {
  getDashboardStats,
  getAllUsers,
  getUserById,
  createUser,
  getAllStores,
  createStore,
};
