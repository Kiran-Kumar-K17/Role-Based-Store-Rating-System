import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import app from "./src/app.js";
import { testConnection } from "./src/config/database.js";
import { PrismaClient } from "@prisma/client";
dotenv.config();

const prisma = new PrismaClient();
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  const isConnected = await testConnection();

  if (!isConnected) {
    console.error("Failed to connect to database. Server will not start.");
    process.exit(1);
  }

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`Environment: ${process.env.NODE_ENV || "development"}`);
  });
};

startServer();
