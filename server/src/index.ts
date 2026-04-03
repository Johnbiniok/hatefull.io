import express from "express";
import cors from "cors";
import { authRouter } from "./routes/auth";
import { postsRouter } from "./routes/posts";
import { hubsRouter } from "./routes/hubs";
import { usersRouter } from "./routes/users";
import { feedRouter } from "./routes/feed";

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({ origin: "http://localhost:5173", credentials: true }));
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", name: "hatefull.io API" });
});

app.use("/api/auth", authRouter);
app.use("/api/posts", postsRouter);
app.use("/api/hubs", hubsRouter);
app.use("/api/users", usersRouter);
app.use("/api/feed", feedRouter);

app.listen(PORT, () => {
  console.log(`hatefull.io API running on http://localhost:${PORT}`);
});
