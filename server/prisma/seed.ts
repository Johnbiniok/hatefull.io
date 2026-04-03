import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("password123", 10);

  const alice = await prisma.user.upsert({
    where: { email: "alice@hatefull.io" },
    update: {},
    create: {
      email: "alice@hatefull.io",
      username: "alice",
      displayName: "Alice Hater",
      passwordHash,
      bio: "Professional hater. I hate everything equally.",
    },
  });

  const bob = await prisma.user.upsert({
    where: { email: "bob@hatefull.io" },
    update: {},
    create: {
      email: "bob@hatefull.io",
      username: "bob",
      displayName: "Bob the Builder of Hate",
      passwordHash,
      bio: "Can we hate it? Yes we can!",
    },
  });

  const hub = await prisma.hateHub.upsert({
    where: { slug: "bad-design" },
    update: {},
    create: {
      name: "Bad Design",
      slug: "bad-design",
      description: "A place to hate on terrible design decisions",
      ownerId: alice.id,
    },
  });

  await prisma.hubMembership.upsert({
    where: { userId_hubId: { userId: alice.id, hubId: hub.id } },
    update: {},
    create: { userId: alice.id, hubId: hub.id, role: "ADMIN" },
  });

  await prisma.hubMembership.upsert({
    where: { userId_hubId: { userId: bob.id, hubId: hub.id } },
    update: {},
    create: { userId: bob.id, hubId: hub.id },
  });

  const post1 = await prisma.post.create({
    data: {
      title: "Why does every app need a subscription now?",
      content:
        "I just want to buy software once. Is that too much to ask? Every single app now wants $9.99/month for features that used to be free.",
      authorId: alice.id,
      hubId: hub.id,
    },
  });

  const post2 = await prisma.post.create({
    data: {
      content:
        "Just spent 45 minutes on hold with customer support only to be told to restart my router. I hate this timeline.",
      authorId: bob.id,
    },
  });

  await prisma.hate.create({
    data: { userId: bob.id, postId: post1.id },
  });

  await prisma.comment.create({
    data: {
      content: "THIS. Absolutely hate subscription fatigue.",
      authorId: bob.id,
      postId: post1.id,
    },
  });

  console.log("Seed data created successfully");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
