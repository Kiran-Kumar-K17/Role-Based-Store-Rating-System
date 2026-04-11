import { prisma } from "../config/database.js";
import { storeSchema } from "../utils/validationSchemas.js";

// Get all stores (with filters and sorting)
const getAllStores = async (req, res) => {
  try {
    const { search, sortBy = "name", sortOrder = "asc" } = req.query;

    let whereClause = {};

    if (search) {
      whereClause = {
        OR: [
          { name: { contains: search, mode: "insensitive" } },
          { address: { contains: search, mode: "insensitive" } },
        ],
      };
    }

    const stores = await prisma.store.findMany({
      where: whereClause,
      include: {
        ratings: {
          select: {
            rating: true,
            userId: true,
          },
        },
        owner: {
          select: {
            name: true,
            email: true,
          },
        },
      },
    });

    // Calculate average rating for each store
    let storesWithRating = stores.map((store) => {
      const ratings = store.ratings.map((r) => r.rating);
      const averageRating =
        ratings.length > 0
          ? ratings.reduce((a, b) => a + b, 0) / ratings.length
          : 0;

      // Get user's rating if logged in
      let userRating = null;
      if (req.user) {
        const userRatingObj = store.ratings.find(
          (r) => r.userId === req.user.id,
        );
        userRating = userRatingObj ? userRatingObj.rating : null;
      }

      return {
        id: store.id,
        name: store.name,
        email: store.email,
        address: store.address,
        ownerName: store.owner.name,
        averageRating: Number(averageRating.toFixed(1)),
        totalRatings: ratings.length,
        userRating: userRating,
        createdAt: store.createdAt,
      };
    });

    // Apply sorting after calculating ratings
    if (sortBy === "rating") {
      // Sort by average rating
      storesWithRating.sort((a, b) => {
        if (sortOrder === "desc") {
          return b.averageRating - a.averageRating;
        } else {
          return a.averageRating - b.averageRating;
        }
      });
    } else if (sortBy === "name") {
      // Sort by name
      storesWithRating.sort((a, b) => {
        if (sortOrder === "desc") {
          return b.name.localeCompare(a.name);
        } else {
          return a.name.localeCompare(b.name);
        }
      });
    } else if (sortBy === "createdAt") {
      // Sort by creation date
      storesWithRating.sort((a, b) => {
        if (sortOrder === "desc") {
          return new Date(b.createdAt) - new Date(a.createdAt);
        } else {
          return new Date(a.createdAt) - new Date(b.createdAt);
        }
      });
    }

    res.json(storesWithRating);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};

// Get single store
const getStoreById = async (req, res) => {
  try {
    const store = await prisma.store.findUnique({
      where: { id: parseInt(req.params.id) },
      include: {
        ratings: {
          include: {
            user: {
              select: {
                name: true,
                email: true,
              },
            },
          },
        },
        owner: true,
      },
    });

    if (!store) {
      return res.status(404).json({ error: "Store not found" });
    }

    // Calculate average rating
    const ratings = store.ratings.map((r) => r.rating);
    const averageRating =
      ratings.length > 0
        ? ratings.reduce((a, b) => a + b, 0) / ratings.length
        : 0;

    const storeWithRating = {
      ...store,
      averageRating: Number(averageRating.toFixed(1)),
      totalRatings: ratings.length,
    };

    res.json(storeWithRating);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};

// Create store (admin only)
const createStore = async (req, res) => {
  try {
    const validation = storeSchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({ error: validation.error.errors });
    }

    const { name, email, address, ownerId } = validation.data;

    // Verify owner exists and has STORE_OWNER role
    if (ownerId) {
      const owner = await prisma.user.findUnique({
        where: { id: ownerId },
      });

      if (!owner) {
        return res.status(400).json({ error: "Owner not found" });
      }

      if (owner.role !== "STORE_OWNER") {
        return res.status(400).json({ error: "User must be a Store Owner" });
      }
    }

    const store = await prisma.store.create({
      data: {
        name,
        email,
        address,
        ownerId: ownerId || req.user.id,
        createdBy: req.user.id,
      },
    });

    res.status(201).json(store);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
};

export { getAllStores, getStoreById, createStore };
