import { Request, Response } from "express";

import {
  createOrder,
  getAllOrders,
  getSingleOrder,
  updateOrder,
  cancelOrder,
  updateOrderStatus
} from "../services/order.service";

const handleError = (res: Response, error: unknown) => {
  console.error("ORDER SERVICE ERROR:", error);
  const message = error instanceof Error
    ? error.message
    : "Internal server error";

  const errorCode = (error as { code?: string })?.code;

  if (errorCode === "22P02") {
    return res.status(400).json({
      message: "Invalid ID format"
    });
  }

  if (message.includes("not found")) {
    return res.status(404).json({ message });
  }

  if (message.includes("Cannot transition")) {
    return res.status(409).json({ message });
  }

  return res.status(500).json({
    message: "Internal server error"
  });
};

const getOrderId = (id: string | string[]) =>
  Array.isArray(id) ? id[0] ?? "" : id;

export const create = async (req: Request, res: Response) => {
  try {
    const order = await createOrder(req.user!.id, req.body.items);

    return res.status(201).json({
      message: "Order created successfully",
      order
    });
  } catch (error) {
    return handleError(res, error);
  }
};

export const getAll = async (req: Request, res: Response) => {
  try {
    const orders = await getAllOrders(req.user!.id);
    return res.status(200).json({ orders });
  } catch (error) {
    return handleError(res, error);
  }
};

export const getOne = async (req: Request, res: Response) => {
  try {
    const order = await getSingleOrder(
      getOrderId(req.params.id),
      req.user!.id
    );

    return res.status(200).json({ order });
  } catch (error) {
    return handleError(res, error);
  }
};

export const update = async (req: Request, res: Response) => {
  try {
    const order = await updateOrder(
      getOrderId(req.params.id),
      req.user!.id,
      req.body.items
    );

    return res.status(200).json({
      message: "Order updated successfully",
      order
    });
  } catch (error) {
    return handleError(res, error);
  }
};

export const cancel = async (req: Request, res: Response) => {
  try {
    const order = await cancelOrder(
      getOrderId(req.params.id),
      req.user!.id
    );

    return res.status(200).json({
      message: "Order cancelled successfully",
      order
    });
  } catch (error) {
    return handleError(res, error);
  }
};

export const updateStatus = async (
  req: Request,
  res: Response
) => {
  try {
    const order = await updateOrderStatus(
      getOrderId(req.params.id),
      req.user!.id,
      req.body.status
    );

    return res.status(200).json({
      message: "Order status updated successfully",
      order
    });
  } catch (error) {
    return handleError(res, error);
  }
};