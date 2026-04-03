import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { requireAuth, optionalAuth, AuthRequest } from "../lib/auth";

export const postsRouter = Router();

const createPostSchema = z.object({
  title: z.string().max(300).optional(),
  content: z.string().min(1).max(10000),
  imageUrl: z.string().url().optional(),
  hubId: z.string().optional(),
});

// Create post
postsRouter.post("/", requireAuth, async (req: AuthRequest, res) => {
  try {
    const body = createPostSchema.parse(req.body);

    if (body.hubId) {
      const hub = await prisma.hateHub.findUnique({
        where: { id: body.hubId },
      });
      if (!hub) {
        res.status(404).json({ error: "Hate Hub not found" });
        return;
      }
    }

    const post = await prisma.post.create({
      data: {
        title: body.title,
        content: body.content,
        imageUrl: body.imageUrl,
        authorId: req.userId!,
        hubId: body.hubId,
      },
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
    });

    res.status(201).json({ post });
  } catch (err) {
    if (err instanceof z.ZodError) {
      res.status(400).json({ error: "Validation failed", details: err.errors });
      return;
    }
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Get single post
postsRouter.get("/:id", optionalAuth, async (req: AuthRequest, res) => {
  try {
    const post = await prisma.post.findUnique({
      where: { id: req.params.id },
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
        comments: {
          where: { parentId: null },
          include: {
            author: {
              select: {
                id: true,
                username: true,
                displayName: true,
                avatarUrl: true,
              },
            },
            replies: {
              include: {
                author: {
                  select: {
                    id: true,
                    username: true,
                    displayName: true,
                    avatarUrl: true,
                  },
                },
              },
              orderBy: { createdAt: "asc" },
            },
          },
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!post) {
      res.status(404).json({ error: "Post not found" });
      return;
    }

    let hatedByMe = false;
    if (req.userId) {
      const hate = await prisma.hate.findUnique({
        where: {
          userId_postId: { userId: req.userId, postId: post.id },
        },
      });
      hatedByMe = !!hate;
    }

    res.json({ post: { ...post, hatedByMe } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Delete post
postsRouter.delete("/:id", requireAuth, async (req: AuthRequest, res) => {
  try {
    const post = await prisma.post.findUnique({
      where: { id: req.params.id },
    });
    if (!post) {
      res.status(404).json({ error: "Post not found" });
      return;
    }
    if (post.authorId !== req.userId) {
      res.status(403).json({ error: "Not authorized" });
      return;
    }

    await prisma.post.delete({ where: { id: req.params.id } });
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Hate / unhate a post
postsRouter.post("/:id/hate", requireAuth, async (req: AuthRequest, res) => {
  try {
    const postId = req.params.id;
    const userId = req.userId!;

    const post = await prisma.post.findUnique({ where: { id: postId } });
    if (!post) {
      res.status(404).json({ error: "Post not found" });
      return;
    }

    const existing = await prisma.hate.findUnique({
      where: { userId_postId: { userId, postId } },
    });

    if (existing) {
      await prisma.hate.delete({ where: { id: existing.id } });
      const count = await prisma.hate.count({ where: { postId } });
      res.json({ hated: false, hateCount: count });
    } else {
      await prisma.hate.create({ data: { userId, postId } });
      const count = await prisma.hate.count({ where: { postId } });
      res.json({ hated: true, hateCount: count });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Add comment to post
postsRouter.post(
  "/:id/comments",
  requireAuth,
  async (req: AuthRequest, res) => {
    try {
      const { content, parentId } = z
        .object({
          content: z.string().min(1).max(5000),
          parentId: z.string().optional(),
        })
        .parse(req.body);

      const post = await prisma.post.findUnique({
        where: { id: req.params.id },
      });
      if (!post) {
        res.status(404).json({ error: "Post not found" });
        return;
      }

      const comment = await prisma.comment.create({
        data: {
          content,
          authorId: req.userId!,
          postId: req.params.id,
          parentId,
        },
        include: {
          author: {
            select: {
              id: true,
              username: true,
              displayName: true,
              avatarUrl: true,
            },
          },
        },
      });

      res.status(201).json({ comment });
    } catch (err) {
      if (err instanceof z.ZodError) {
        res
          .status(400)
          .json({ error: "Validation failed", details: err.errors });
        return;
      }
      console.error(err);
      res.status(500).json({ error: "Internal server error" });
    }
  }
);
