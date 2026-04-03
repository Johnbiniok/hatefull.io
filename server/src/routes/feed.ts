import { Router } from "express";
import { prisma } from "../lib/prisma";
import { optionalAuth, AuthRequest } from "../lib/auth";

export const feedRouter = Router();

// Global feed — all posts, newest first
feedRouter.get("/", optionalAuth, async (req: AuthRequest, res) => {
  try {
    const cursor = req.query.cursor as string | undefined;
    const take = 20;

    const posts = await prisma.post.findMany({
      include: {
        author: {
          select: {
            id: true,
            username: true,
            displayName: true,
            avatarUrl: true,
          },
        },
        hub: { select: { id: true, name: true, slug: true } },
        _count: { select: { hates: true, comments: true } },
      },
      orderBy: { createdAt: "desc" },
      take: take + 1,
      ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
    });

    const hasMore = posts.length > take;
    const items = hasMore ? posts.slice(0, take) : posts;

    res.json({
      posts: items,
      nextCursor: hasMore ? items[items.length - 1].id : null,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Most hated — posts ranked by hate count
feedRouter.get("/most-hated", optionalAuth, async (req: AuthRequest, res) => {
  try {
    const posts = await prisma.post.findMany({
      include: {
        author: {
          select: {
            id: true,
            username: true,
            displayName: true,
            avatarUrl: true,
          },
        },
        hub: { select: { id: true, name: true, slug: true } },
        _count: { select: { hates: true, comments: true } },
      },
      orderBy: { hates: { _count: "desc" } },
      take: 50,
    });

    res.json({ posts });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});
