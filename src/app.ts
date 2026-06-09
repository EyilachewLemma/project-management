import express from "express";
import cookieParser from "cookie-parser";
import dotenv from 'dotenv';
import cors from "cors";
import userRoutes from "./modules/users/user.routes";
import { errorMiddleware } from "./middlewares/error.middleware";
import authRoutes from "./modules/auth/auth.routes";
dotenv.config();
const app = express();
app.use(cors());

app.use(express.json());

app.use(cookieParser());
app.use(cors());
app.get('/', (req, res) => {
  res.send('Hello, World!, this is the backend server for the project management app.');
});

app.use("/api/v1/auth",authRoutes);
app.use("/api/v1/users", userRoutes);

app.use(errorMiddleware);

export default app;