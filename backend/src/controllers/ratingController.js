import { prisma } from "../config/database.js";
import { ratingSchema } from "../utils/validationSchemas.js";

// Submit or update rating
const submitRating = async (req, res) => {
  try {
    const validation = ratingSchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({ error: validation.error.errors });
    }

    const { rating } = validation.data;
    const storeId = parseInt(req.params.storeId);
    const userId = req.user.id;

    // Check if store exists
    const store = await prisma.store.findUnique({
      where: { id: storeId },
    });

    if (!store) {
      return res.status(404).json({ error: "Store not found" });
    }

    // Check if user already rated this store
    const existingRating = await prisma.rating.findUnique({
      where: {
        userId_storeId: {
          userId,
          storeId,
        },
      },
    });

    if (existingRating) {
      return res.status(400).json({
        error: "Rating already exists. Use PUT to update.",
      });
    }

    // Create new rating
    const result = await prisma.rating.create({
      data: {
        rating,
        userId,
        storeId,
      },
    });

    res.status(201).json({ success: true, rating: result });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};

// Update an existing rating
const updateRating = async (req, res) => {
  try {
    const validation = ratingSchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({ error: validation.error.errors });
    }

    const { rating } = validation.data;
    const storeId = parseInt(req.params.storeId);
    const userId = req.user.id;

    // Check if store exists
    const store = await prisma.store.findUnique({
      where: { id: storeId },
    });

    if (!store) {
      return res.status(404).json({ error: "Store not found" });
    }

    // Check if user has an existing rating
    const existingRating = await prisma.rating.findUnique({
      where: {
        userId_storeId: {
          userId,
          storeId,
        },
      },
    });

    if (!existingRating) {
      return res.status(404).json({
        error: "Rating not found. Use POST to submit a rating.",
      });
    }

    // Update existing rating
    const result = await prisma.rating.update({
      where: { id: existingRating.id },
      data: { rating },
    });

    res.json({ success: true, rating: result });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};

// Get user's rating for a store
const getUserRating = async (req, res) => {
  try {
    const storeId = parseInt(req.params.storeId);
    const userId = req.user.id;

    const rating = await prisma.rating.findUnique({
      where: {
        userId_storeId: {
          userId,
          storeId,
        },
      },
    });

    res.json({ rating: rating ? rating.rating : null });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};

// Get all ratings for a store (store owner view)
const getStoreRatings = async (req, res) => {
  try {
    const storeId = parseInt(req.params.storeId);

    // Check if user owns this store
    const store = await prisma.store.findUnique({
      where: { id: storeId },
    });

    if (!store) {
      return res.status(404).json({ error: "Store not found" });
    }

    if (store.ownerId !== req.user.id && req.user.role !== "ADMIN") {
      return res.status(403).json({ error: "Access denied" });
    }

    const ratings = await prisma.rating.findMany({
      where: { storeId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            address: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    const averageRating =
      ratings.length > 0
        ? ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length
        : 0;

    res.json({
      storeName: store.name,
      totalRatings: ratings.length,
      averageRating: Number(averageRating.toFixed(1)),
      ratings: ratings.map((r) => ({
        userName: r.user.name,
        userEmail: r.user.email,
        userAddress: r.user.address,
        rating: r.rating,
        submittedAt: r.createdAt,
      })),
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};

export { submitRating, getUserRating, getStoreRatings, updateRating };
