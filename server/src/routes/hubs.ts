import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { requireAuth, optionalAuth, AuthRequest } from "../lib/auth";

export const hubsRouter = Router();

const createHubSchema = z.object({
  name: z.string().min(2).max(50),
  description: z.string().min(1).max(500),
  iconUrl: z.string().url().optional(),
});

function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

// List all hubs
hubsRouter.get("/", async (_req, res) => {
  try {
    const hubs = await prisma.hateHub.findMany({
      include: {
        owner: {
          select: { id: true, username: true, displayName: true },
        },
        _count: { select: { members: true, posts: true } },
      },
      orderBy: { createdAt: "desc" },
    });
    res.json({ hubs });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Create hub
hubsRouter.post("/", requireAuth, async (req: AuthRequest, res) => {
  try {
    const body = createHubSchema.parse(req.body);
    const slug = slugify(body.name);

    const existing = await prisma.hateHub.findUnique({ where: { slug } });
    if (existing) {
      res.status(409).json({ error: "A hub with a similar name already exists" });
      return;
    }

    const hub = await prisma.hateHub.create({
      data: {
        name: body.name,
        slug,
        description: body.description,
        iconUrl: body.iconUrl,
        ownerId: req.userId!,
        members: {
          create: { userId: req.userId!, role: "ADMIN" },
        },
      },
      include: {
        owner: {
          select: { id: true, username: true, displayName: true },
        },
        _count: { select: { members: true, posts: true } },
      },
    });

    res.status(201).json({ hub });
  } catch (err) {
    if (err instanceof z.ZodError) {
      res.status(400).json({ error: "Validation failed", details: err.errors });
      return;
    }
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Get hub by slug
hubsRouter.get("/:slug", optionalAuth, async (req: AuthRequest, res) => {
  try {
    const hub = await prisma.hateHub.findUnique({
      where: { slug: req.params.slug },
      include: {
        owner: {
          select: { id: true, username: true, displayName: true },
        },
        _count: { select: { members: true, posts: true } },
      },
    });

    if (!hub) {
      res.status(404).json({ error: "Hate Hub not found" });
      return;
    }

    let isMember = false;
    if (req.userId) {
      const membership = await prisma.hubMembership.findUnique({
        where: { userId_hubId: { userId: req.userId, hubId: hub.id } },
      });
      isMember = !!membership;
    }

    res.json({ hub: { ...hub, isMember } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Get posts in a hub
hubsRouter.get(
  "/:slug/posts",
  optionalAuth,
  async (req: AuthRequest, res) => {
    try {
      const hub = await prisma.hateHub.findUnique({
        where: { slug: req.params.slug },
      });
      if (!hub) {
        res.status(404).json({ error: "Hate Hub not found" });
        return;
      }

      const cursor = req.query.cursor as string | undefined;
      const take = 20;

      const posts = await prisma.post.findMany({
        where: { hubId: hub.id },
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
  }
);

// Join / leave hub
hubsRouter.post(
  "/:slug/membership",
  requireAuth,
  async (req: AuthRequest, res) => {
    try {
      const hub = await prisma.hateHub.findUnique({
        where: { slug: req.params.slug },
      });
      if (!hub) {
        res.status(404).json({ error: "Hate Hub not found" });
        return;
      }

      const existing = await prisma.hubMembership.findUnique({
        where: {
          userId_hubId: { userId: req.userId!, hubId: hub.id },
        },
      });

      if (existing) {
        if (existing.role === "ADMIN" && hub.ownerId === req.userId) {
          res.status(400).json({ error: "Hub owner cannot leave" });
          return;
        }
        await prisma.hubMembership.delete({ where: { id: existing.id } });
        res.json({ joined: false });
      } else {
        await prisma.hubMembership.create({
          data: { userId: req.userId!, hubId: hub.id },
        });
        res.json({ joined: true });
      }
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Internal server error" });
    }
  }
);
