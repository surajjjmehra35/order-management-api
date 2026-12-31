import { z } from "zod";

export const createOrderSchema = z.object({
  items: z.array(
    z.object({
      product_name: z.string().min(1),
      quantity: z.number().int().positive(),
      price: z.number().nonnegative()
    })
  ).min(1)
});

export const updateOrderSchema = createOrderSchema;

export const updateOrderStatusSchema = z.object({
  status: z.enum(["paid", "shipped"])
});