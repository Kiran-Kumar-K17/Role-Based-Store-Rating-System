import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting database seeding...");

  // Hash passwords
  // Using 10 salt rounds as per your original script
  const adminPassword = await bcrypt.hash("Admin@123", 10);
  const ownerPassword = await bcrypt.hash("Owner@123", 10);
  const userPassword = await bcrypt.hash("User@123", 10);

  // 1. Create Admin User
  const admin = await prisma.user.upsert({
    where: { email: "admin@example.com" },
    update: {},
    create: {
      name: "System Administrator Admin User",
      email: "admin@example.com",
      password: adminPassword,
      address: "123 Admin Street, Administrative City, AC 12345",
      role: "ADMIN",
    },
  });
  console.log(`✅ Admin user created: ${admin.email}`);

  // 2. Create Store Owner
  const storeOwner = await prisma.user.upsert({
    where: { email: "owner@example.com" },
    update: {},
    create: {
      name: "John Store Owner Smith",
      email: "owner@example.com",
      password: ownerPassword,
      address: "456 Owner Avenue, Business District, BD 67890",
      role: "STORE_OWNER",
    },
  });
  console.log(`✅ Store owner created: ${storeOwner.email}`);

  // 3. Create Normal User
  const normalUser = await prisma.user.upsert({
    where: { email: "user@example.com" },
    update: {},
    create: {
      name: "Jane Normal User Doe",
      email: "user@example.com",
      password: userPassword,
      address: "789 User Road, Residential Area, RA 13579",
      role: "USER",
    },
  });
  console.log(`✅ Normal user created: ${normalUser.email}`);

  // 4. Create Sample Stores
  const storeData = [
    {
      id: 1,
      name: "Tech Hub Electronics",
      email: "contact@techhub.com",
      address: "123 Tech Park, CA",
    },
    {
      id: 2,
      name: "Coffee House Deluxe",
      email: "info@coffeehouse.com",
      address: "456 Brew Street, NY",
    },
    {
      id: 3,
      name: "Fashion Boutique",
      email: "sales@fashionboutique.com",
      address: "789 Style Avenue, LA",
    },
  ];

  const createdStores = [];
  for (const store of storeData) {
    const s = await prisma.store.upsert({
      where: { id: store.id },
      update: {},
      create: {
        ...store,
        ownerId: storeOwner.id,
        createdBy: admin.id,
      },
    });
    createdStores.push(s);
    console.log(`✅ Store created: ${s.name}`);
  }

  // 5. Create Sample Ratings
  const ratings = [
    { storeId: createdStores[0].id, rating: 5 },
    { storeId: createdStores[1].id, rating: 4 },
  ];

  for (const r of ratings) {
    const ratingEntry = await prisma.rating.upsert({
      where: {
        userId_storeId: {
          userId: normalUser.id,
          storeId: r.storeId,
        },
      },
      update: {},
      create: {
        rating: r.rating,
        userId: normalUser.id,
        storeId: r.storeId,
      },
    });
    console.log(
      `✅ Rating created: ${ratingEntry.rating} stars for store ID ${r.storeId}`,
    );
  }

  console.log("\n🎉 Database seeding completed successfully!");
  console.log("\n📝 Test Credentials:");
  console.log("Admin: admin@example.com / Admin@123");
  console.log("Store Owner: owner@example.com / Owner@123");
  console.log("Normal User: user@example.com / User@123");
}

main()
  .catch((e) => {
    console.error("❌ Seeding failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
