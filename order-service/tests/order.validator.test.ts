import { describe, it, expect } from "vitest";
import {
  createOrderSchema,
  updateOrderStatusSchema
} from "../src/validators/order.validator";

describe("Order Validation", () => {
  it("accepts a valid order", () => {
    const result = createOrderSchema.safeParse({
      items: [
        {
          product_name: "Laptop",
          quantity: 1,
          price: 55000
        }
      ]
    });

    expect(result.success).toBe(true);
  });

  it("rejects an order with zero quantity", () => {
    const result = createOrderSchema.safeParse({
      items: [
        {
          product_name: "Laptop",
          quantity: 0,
          price: 55000
        }
      ]
    });

    expect(result.success).toBe(false);
  });

  it("accepts paid as a status", () => {
    expect(
      updateOrderStatusSchema.safeParse({ status: "paid" }).success
    ).toBe(true);
  });

  it("rejects cancelled as a status update", () => {
    expect(
      updateOrderStatusSchema.safeParse({ status: "cancelled" }).success
    ).toBe(false);
  });
});