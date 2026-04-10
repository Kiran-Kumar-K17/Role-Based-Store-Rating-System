import { z } from "zod";

const nameSchema = z
  .string()
  .min(20, "Name must be at least 20 characters")
  .max(60, "Name must not exceed 60 characters");

const addressSchema = z
  .string()
  .max(400, "Address must not exceed 400 characters");

const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(16, "Password must not exceed 16 characters")
  .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
  .regex(
    /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/,
    "Password must contain at least one special character",
  );

const emailSchema = z.string().email("Please enter a valid email address");

const registerSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  address: addressSchema,
  password: passwordSchema,
  role: z.enum(["USER", "STORE_OWNER"]).optional().default("USER"),
});

const adminCreateUserSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  address: addressSchema,
  password: passwordSchema,
  role: z.enum(["ADMIN", "USER", "STORE_OWNER"]),
});

const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Password is required"),
});

const updatePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: passwordSchema,
});

const storeSchema = z.object({
  name: z.string().min(1, "Store name is required").max(100),
  email: emailSchema,
  address: addressSchema,
  ownerId: z.number().optional(), // For admin creating store for owner
});

const ratingSchema = z.object({
  rating: z
    .number()
    .int()
    .min(1, "Rating must be between 1 and 5")
    .max(5, "Rating must be between 1 and 5"),
});

export {
  registerSchema,
  loginSchema,
  updatePasswordSchema,
  storeSchema,
  ratingSchema,
  adminCreateUserSchema,
};
