import express from "express";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import dotenv from 'dotenv';
import cors from "cors";
import {  requestLogger,} from "./middlewares/request-logger.middleware";
import userRoutes from "./modules/users/user.routes";
import { errorMiddleware } from "./middlewares/error.middleware";
import authRoutes from "./modules/auth/auth.routes";
import auditRoutes from "./modules/audit/audit.routes";
import  rbacRouters  from "./modules/rbac/rbac.routes";
import workspaceRoutes from "./modules/workspace/workspace.routes"
import rojectRoutes from "./modules/project/project.routes"
import taskRoutes from "./modules/task/task.routes";
import commentRoutes from "./modules/comment/comment.routes";
import notificationRoutes from "./modules/notification/notification.routes";
dotenv.config();
const app = express();
app.use(cors());
app.use(helmet());
app.use(express.json());
app.use(cookieParser());

app.use(requestLogger);
app.get('/', (req, res) => {
  res.send('Hello, World!, this is the backend server for the project management app.');
});

app.use("/api/v1/auth",authRoutes);
app.use("/api/v1/users", userRoutes);
app.use("/api/v1/audits",auditRoutes)
app.use("/api/v1/rbac",rbacRouters);
app.use("/api/v1/workspaces",workspaceRoutes);
app.use("/api/v1/projects",rojectRoutes)
app.use("/api/v1/tasks", taskRoutes);
app.use("/api/v1/comments", commentRoutes);
app.use("/api/v1/notifications", notificationRoutes);

app.use(errorMiddleware);

export default app;