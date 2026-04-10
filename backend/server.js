import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import app from "./src/app.js";
import { PrismaClient } from "@prisma/client";
dotenv.config();

const prisma = new PrismaClient();
const PORT = process.env.PORT || 5000;

async function testConnection() {
  try {
    await prisma.$connect();
    console.log("Database connected successfully");
  } catch (error) {
    console.error("Database connection failed:", error);
    process.exit(1);
  }
}
testConnection();

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
