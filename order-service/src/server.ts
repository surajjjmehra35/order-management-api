import express from "express";
import cors from "cors";
import helmet from "helmet";
import dotenv from "dotenv";

import orderRoutes from "./routes/order.routes";

dotenv.config();

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());

app.get("/health", (req, res) => {
  res.status(200).json({
    message: "Order Service is running"
  });
});

app.use("/api/orders", orderRoutes);

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`Order Service running on port ${PORT}`);
});