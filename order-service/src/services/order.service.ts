import { pool } from "../config/db";

import {
  calculateOrderTotal,
  canTransitionOrderStatus
} from "../utils/order.rules";

interface OrderItem {
  product_name: string;
  quantity: number;
  price: number;
}

const getOrderDetails = async (orderId: string, userId: string) => {
  const orderResult = await pool.query(
    `SELECT * FROM orders WHERE id = $1 AND user_id = $2`,
    [orderId, userId]
  );

  if (orderResult.rows.length === 0) {
    throw new Error("Order not found");
  }

  const itemsResult = await pool.query(
    `SELECT id, product_name, quantity, price
     FROM order_items WHERE order_id = $1`,
    [orderId]
  );

  return {
    ...orderResult.rows[0],
    items: itemsResult.rows
  };
};

export const createOrder = async (
  userId: string,
  items: OrderItem[]
) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

   const total = calculateOrderTotal(items);

    const orderResult = await client.query(
      `INSERT INTO orders (user_id, total_amount)
       VALUES ($1, $2)
       RETURNING *`,
      [userId, total]
    );

    const order = orderResult.rows[0];

    for (const item of items) {
      await client.query(
        `INSERT INTO order_items
         (order_id, product_name, quantity, price)
         VALUES ($1, $2, $3, $4)`,
        [order.id, item.product_name, item.quantity, item.price]
      );
    }

    await client.query("COMMIT");

    return getOrderDetails(order.id, userId);
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const getAllOrders = async (userId: string) => {
  const result = await pool.query(
    `SELECT id FROM orders
     WHERE user_id = $1
     ORDER BY created_at DESC`,
    [userId]
  );

  return Promise.all(
    result.rows.map((order) => getOrderDetails(order.id, userId))
  );
};

export const getSingleOrder = async (
  orderId: string,
  userId: string
) => {
  return getOrderDetails(orderId, userId);
};

export const updateOrder = async (
  orderId: string,
  userId: string,
  items: OrderItem[]
) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const existing = await client.query(
      `SELECT id FROM orders
       WHERE id = $1 AND user_id = $2 AND status = 'pending'
       FOR UPDATE`,
      [orderId, userId]
    );

    if (existing.rows.length === 0) {
      throw new Error("Pending order not found");
    }

  const total = calculateOrderTotal(items);

    await client.query(
      `UPDATE orders
       SET total_amount = $1, updated_at = NOW()
       WHERE id = $2`,
      [total, orderId]
    );

    await client.query(
      "DELETE FROM order_items WHERE order_id = $1",
      [orderId]
    );

    for (const item of items) {
      await client.query(
        `INSERT INTO order_items
         (order_id, product_name, quantity, price)
         VALUES ($1, $2, $3, $4)`,
        [orderId, item.product_name, item.quantity, item.price]
      );
    }

    await client.query("COMMIT");

    return getOrderDetails(orderId, userId);
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const cancelOrder = async (
  orderId: string,
  userId: string
) => {
  const result = await pool.query(
    `UPDATE orders
     SET status = 'cancelled', updated_at = NOW()
     WHERE id = $1 AND user_id = $2 AND status = 'pending'
     RETURNING id`,
    [orderId, userId]
  );

  if (result.rows.length === 0) {
    throw new Error("Pending order not found");
  }

  return getOrderDetails(orderId, userId);
};

export const updateOrderStatus = async (
  orderId: string,
  userId: string,
  newStatus: "paid" | "shipped"
) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const result = await client.query(
      `SELECT id, status
       FROM orders
       WHERE id = $1 AND user_id = $2
       FOR UPDATE`,
      [orderId, userId]
    );

    if (result.rows.length === 0) {
      throw new Error("Order not found");
    }

    const currentStatus = result.rows[0].status;

    const allowedTransitions: Record<string, string[]> = {
      pending: ["paid"],
      paid: ["shipped"]
    };

   if (!canTransitionOrderStatus(currentStatus, newStatus)) {
  throw new Error(
    `Cannot transition order from ${currentStatus} to ${newStatus}`
  );
}

    await client.query(
      `UPDATE orders
       SET status = $1, updated_at = NOW()
       WHERE id = $2`,
      [newStatus, orderId]
    );

    await client.query("COMMIT");

    return getOrderDetails(orderId, userId);
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};