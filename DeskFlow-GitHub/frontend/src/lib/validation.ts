import { z } from "zod";

export const loginSchema = z.object({
  subdomain: z.string().min(3).regex(/^[a-z0-9-]+$/),
  email: z.string().email(),
  password: z.string().min(8),
});

export const registerSchema = z.object({
  companyName: z.string().min(2),
  subdomain: z.string().min(3).regex(/^[a-z0-9-]+$/),
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8),
});

export const ticketSchema = z.object({
  title: z.string().trim().min(3).max(120),
  description: z.string().trim().min(10).max(5000),
  category: z.string().trim().min(2).max(50),
  priority: z.enum(["low", "medium", "high", "urgent"]),
});
