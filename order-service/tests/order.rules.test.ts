import { describe, it, expect } from "vitest";
import {
  calculateOrderTotal,
  canTransitionOrderStatus
} from "../src/utils/order.rules";

describe("Order Business Logic", () => {
  it("calculates the correct order total", () => {
    const items = [
      { product_name: "Laptop", quantity: 1, price: 55000 },
      { product_name: "Mouse", quantity: 2, price: 500 }
    ];

    expect(calculateOrderTotal(items)).toBe(56000);
  });

  it("allows pending to paid", () => {
    expect(canTransitionOrderStatus("pending", "paid")).toBe(true);
  });

  it("allows paid to shipped", () => {
    expect(canTransitionOrderStatus("paid", "shipped")).toBe(true);
  });

  it("does not allow pending to shipped directly", () => {
    expect(canTransitionOrderStatus("pending", "shipped")).toBe(false);
  });

  it("does not allow shipped to paid", () => {
    expect(canTransitionOrderStatus("shipped", "paid")).toBe(false);
  });

  it("does not allow cancelled to paid", () => {
    expect(canTransitionOrderStatus("cancelled", "paid")).toBe(false);
  });
});