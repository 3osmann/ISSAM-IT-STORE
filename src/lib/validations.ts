import { z } from "zod";

/**
 * Zod validation schemas — shared across server actions, API routes and forms.
 */

export const registerSchema = z
  .object({
    name: z.string().min(2, "Name must be at least 2 characters").max(80),
    email: z.string().email("Invalid email address"),
    password: z.string().min(8, "Password must be at least 8 characters").max(100),
    confirmPassword: z.string(),
    phone: z.string().optional(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email("Invalid email address"),
});

export const resetPasswordSchema = z
  .object({
    token: z.string().min(1),
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const profileSchema = z.object({
  name: z.string().min(2).max(80),
  phone: z.string().optional().nullable(),
  image: z.string().optional().nullable(),
  locale: z.string().optional(),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8, "Password must be at least 8 characters"),
  confirmPassword: z.string(),
}).refine((d) => d.newPassword === d.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

export const addressSchema = z.object({
  fullName: z.string().min(2).max(80),
  addressLine1: z.string().min(3).max(200),
  addressLine2: z.string().optional().nullable(),
  city: z.string().min(2).max(80),
  state: z.string().optional().nullable(),
  country: z.string().min(2).max(80),
  postalCode: z.string().optional().nullable(),
  phone: z.string().optional().nullable(),
  isDefault: z.boolean().optional(),
});

export const checkoutSchema = z.object({
  email: z.string().email(),
  name: z.string().min(2),
  phone: z.string().min(6),
  addressLine1: z.string().min(3),
  addressLine2: z.string().optional().nullable(),
  city: z.string().min(2),
  state: z.string().optional().nullable(),
  country: z.string().min(2).default("Morocco"),
  postalCode: z.string().optional().nullable(),
  shippingMethod: z.string().min(1, "Select a shipping method"),
  paymentMethod: z.enum(["cod", "stripe", "paypal"]),
  couponCode: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
  terms: z.boolean().refine((v) => v === true, "Please accept the terms to continue"),
  saveAddress: z.boolean().optional(),
});

export const reviewSchema = z.object({
  productId: z.string().min(1),
  rating: z.number().int().min(1).max(5),
  title: z.string().min(2).max(120).optional(),
  comment: z.string().min(3).max(1000),
});

export const contactSchema = z.object({
  name: z.string().min(2).max(80),
  email: z.string().email(),
  phone: z.string().optional().nullable(),
  subject: z.string().optional().nullable(),
  message: z.string().min(5).max(2000),
});

export const newsletterSchema = z.object({
  email: z.string().email(),
});

export const projectRequestSchema = z.object({
  name: z.string().min(2).max(80),
  email: z.string().email(),
  phone: z.string().optional().nullable(),
  projectType: z.enum(["website", "mobile", "desktop", "ecommerce", "other"]),
  budget: z.string().optional().nullable(),
  message: z.string().min(5).max(3000),
});

export const productSchema = z.object({
  name: z.string().min(2).max(200),
  slug: z.string().min(2).max(250),
  shortDescription: z.string().optional().nullable(),
  description: z.string().optional().nullable(),
  sku: z.string().min(1).max(60),
  price: z.coerce.number().positive(),
  compareAtPrice: z.coerce.number().positive().optional().nullable(),
  cost: z.coerce.number().positive().optional().nullable(),
  stock: z.coerce.number().int().min(0),
  lowStockThreshold: z.coerce.number().int().min(0).optional(),
  status: z.enum(["DRAFT", "ACTIVE", "INACTIVE"]),
  categoryId: z.string().optional().nullable(),
  brandId: z.string().optional().nullable(),
  isFeatured: z.boolean().optional(),
  isBestSeller: z.boolean().optional(),
  isNewArrival: z.boolean().optional(),
  isFlashDeal: z.boolean().optional(),
  flashDealPrice: z.coerce.number().positive().optional().nullable(),
  warranty: z.string().optional().nullable(),
  seoTitle: z.string().optional().nullable(),
  seoDescription: z.string().optional().nullable(),
  images: z.array(z.object({ url: z.string().url() }).optional()).optional(),
});

export const couponSchema = z.object({
  code: z.string().min(2).max(30),
  type: z.enum(["PERCENTAGE", "FIXED", "FREE_SHIPPING"]),
  value: z.coerce.number().nonnegative(),
  minOrder: z.coerce.number().nonnegative().optional().nullable(),
  maxDiscount: z.coerce.number().nonnegative().optional().nullable(),
  usageLimit: z.coerce.number().int().positive().optional().nullable(),
  isActive: z.boolean().optional(),
  expiresAt: z.coerce.date().optional().nullable(),
});

export const categorySchema = z.object({
  name: z.string().min(2).max(100),
  slug: z.string().min(2).max(120),
  description: z.string().optional().nullable(),
  image: z.string().optional().nullable(),
  icon: z.string().optional().nullable(),
  isFeatured: z.boolean().optional(),
  parentId: z.string().optional().nullable(),
  sortOrder: z.coerce.number().int().optional(),
});

export const brandSchema = z.object({
  name: z.string().min(2).max(100),
  slug: z.string().min(2).max(120),
  logo: z.string().optional().nullable(),
  description: z.string().optional().nullable(),
  isFeatured: z.boolean().optional(),
});

export const pageSchema = z.object({
  title: z.string().min(2).max(200),
  slug: z.string().min(2).max(120),
  content: z.string().optional().nullable(),
  contentHtml: z.string().optional().nullable(),
  isActive: z.boolean().optional(),
  seoTitle: z.string().optional().nullable(),
  seoDescription: z.string().optional().nullable(),
});

export const blogPostSchema = z.object({
  title: z.string().min(2).max(200),
  slug: z.string().min(2).max(120),
  excerpt: z.string().optional().nullable(),
  content: z.string().min(10),
  coverImage: z.string().optional().nullable(),
  author: z.string().optional().nullable(),
  tags: z.array(z.string()).optional(),
  published: z.boolean().optional(),
  categoryId: z.string().optional().nullable(),
  seoTitle: z.string().optional().nullable(),
  seoDescription: z.string().optional().nullable(),
});

export const testimonialSchema = z.object({
  name: z.string().min(2).max(100),
  role: z.string().optional().nullable(),
  content: z.string().min(5).max(500),
  rating: z.coerce.number().int().min(1).max(5).default(5),
  image: z.string().optional().nullable(),
  isActive: z.boolean().optional(),
  sortOrder: z.coerce.number().int().optional(),
});

export const faqSchema = z.object({
  question: z.string().min(3).max(300),
  answer: z.string().min(3).max(2000),
  category: z.string().optional().nullable(),
  isActive: z.boolean().optional(),
  sortOrder: z.coerce.number().int().optional(),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type CheckoutInput = z.infer<typeof checkoutSchema>;
export type ProductInput = z.infer<typeof productSchema>;
export type CouponInput = z.infer<typeof couponSchema>;
