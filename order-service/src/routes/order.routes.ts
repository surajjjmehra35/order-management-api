import { Router } from "express";

import {
  create,
  getAll,
  getOne,
  update,
  cancel
} from "../controllers/order.controller";

import { authenticate } from "../middleware/auth.middleware";
import { validate } from "../middleware/validate";
import { updateStatus } from "../controllers/order.controller";

import {
  createOrderSchema,
  updateOrderSchema,
  updateOrderStatusSchema
} from "../validators/order.validator";

const router = Router();

router.use(authenticate);

router.post("/", validate(createOrderSchema), create);
router.get("/", getAll);
router.get("/:id", getOne);
router.put("/:id", validate(updateOrderSchema), update);
router.patch("/:id/cancel", cancel);
router.patch(
  "/:id/status",
  validate(updateOrderStatusSchema),
  updateStatus
);

export default router;