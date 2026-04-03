import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { requireAuth, optionalAuth, AuthRequest } from "../lib/auth";

export const usersRouter = Router();

// Get user profile
usersRouter.get("/:username", optionalAuth, async (req: AuthRequest, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { username: req.params.username },
      select: {
        id: true,
        username: true,
        displayName: true,
        bio: true,
        avatarUrl: true,
        createdAt: true,
        _count: { select: { posts: true, hates: true } },
      },
    });

    if (!user) {
      res.status(404).json({ error: "User not found" });
      return;
    }

    res.json({ user });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Get user's posts
usersRouter.get("/:username/posts", optionalAuth, async (req: AuthRequest, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { username: req.params.username },
    });
    if (!user) {
      res.status(404).json({ error: "User not found" });
      return;
    }

    const cursor = req.query.cursor as string | undefined;
    const take = 20;

    const posts = await prisma.post.findMany({
      where: { authorId: user.id },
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

// Update own profile
usersRouter.patch("/me/profile", requireAuth, async (req: AuthRequest, res) => {
  try {
    const body = z
      .object({
        displayName: z.string().min(1).max(50).optional(),
        bio: z.string().max(300).optional(),
        avatarUrl: z.string().url().optional().nullable(),
      })
      .parse(req.body);

    const user = await prisma.user.update({
      where: { id: req.userId },
      data: body,
      select: {
        id: true,
        email: true,
        username: true,
        displayName: true,
        bio: true,
        avatarUrl: true,
      },
    });

    res.json({ user });
  } catch (err) {
    if (err instanceof z.ZodError) {
      res.status(400).json({ error: "Validation failed", details: err.errors });
      return;
    }
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});
