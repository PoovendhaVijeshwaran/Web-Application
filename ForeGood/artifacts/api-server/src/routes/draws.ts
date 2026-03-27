import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { drawsTable, drawEntriesTable, usersTable, golfScoresTable, subscriptionsTable } from "@workspace/db";
import { eq, desc, and, sql } from "drizzle-orm";

const router: IRouter = Router();

function generateDrawNumbers(): number[] {
  const numbers = new Set<number>();
  while (numbers.size < 5) {
    numbers.add(Math.floor(Math.random() * 45) + 1);
  }
  return Array.from(numbers).sort((a, b) => a - b);
}

function getUserNumbers(scores: number[]): number[] {
  if (scores.length === 0) return generateDrawNumbers();
  const base = scores.slice(0, 5);
  while (base.length < 5) base.push(Math.floor(Math.random() * 45) + 1);
  const numbers = base.map(s => ((s - 1) % 45) + 1);
  const unique = Array.from(new Set(numbers));
  while (unique.length < 5) {
    const n = Math.floor(Math.random() * 45) + 1;
    if (!unique.includes(n)) unique.push(n);
  }
  return unique.slice(0, 5).sort((a, b) => a - b);
}

router.get("/draws", async (req, res) => {
  const draws = await db.select().from(drawsTable).orderBy(desc(drawsTable.createdAt));
  res.json(draws.map(d => ({
    ...d,
    jackpotAmount: parseFloat(d.jackpotAmount as string),
    prizePool: parseFloat(d.prizePool as string),
    rolloverAmount: parseFloat(d.rolloverAmount as string),
    publishedAt: d.publishedAt?.toISOString() ?? null,
    createdAt: d.createdAt.toISOString(),
    totalEntries: null,
  })));
});

router.get("/draws/current", async (req, res) => {
  const [draw] = await db.select().from(drawsTable)
    .where(eq(drawsTable.status, "open"))
    .orderBy(desc(drawsTable.createdAt))
    .limit(1);
  if (!draw) {
    const [latest] = await db.select().from(drawsTable).orderBy(desc(drawsTable.createdAt)).limit(1);
    if (!latest) {
      res.json(null);
      return;
    }
    res.json({
      ...latest,
      jackpotAmount: parseFloat(latest.jackpotAmount as string),
      prizePool: parseFloat(latest.prizePool as string),
      rolloverAmount: parseFloat(latest.rolloverAmount as string),
      publishedAt: latest.publishedAt?.toISOString() ?? null,
      createdAt: latest.createdAt.toISOString(),
      totalEntries: null,
    });
    return;
  }
  const [{ count }] = await db.select({ count: sql<number>`COUNT(*)` }).from(drawEntriesTable).where(eq(drawEntriesTable.drawId, draw.id));
  res.json({
    ...draw,
    jackpotAmount: parseFloat(draw.jackpotAmount as string),
    prizePool: parseFloat(draw.prizePool as string),
    rolloverAmount: parseFloat(draw.rolloverAmount as string),
    publishedAt: draw.publishedAt?.toISOString() ?? null,
    createdAt: draw.createdAt.toISOString(),
    totalEntries: Number(count),
  });
});

router.get("/draws/my-entries", async (req, res) => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const entries = await db.select().from(drawEntriesTable)
    .where(eq(drawEntriesTable.userId, req.user.id))
    .orderBy(desc(drawEntriesTable.createdAt));
  res.json(entries.map(e => ({
    ...e,
    prizeAmount: e.prizeAmount ? parseFloat(e.prizeAmount as string) : null,
    createdAt: e.createdAt.toISOString(),
    user: null,
  })));
});

router.get("/draws/:id/results", async (req, res) => {
  const id = parseInt(req.params.id);
  const entries = await db.select({
    entry: drawEntriesTable,
    user: usersTable,
  }).from(drawEntriesTable)
    .leftJoin(usersTable, eq(drawEntriesTable.userId, usersTable.id))
    .where(and(eq(drawEntriesTable.drawId, id), eq(drawEntriesTable.isWinner, true)));

  res.json(entries.map(({ entry, user }) => ({
    ...entry,
    prizeAmount: entry.prizeAmount ? parseFloat(entry.prizeAmount as string) : null,
    createdAt: entry.createdAt.toISOString(),
    user: user ? { id: user.id, firstName: user.firstName, lastName: user.lastName, email: user.email, profileImage: user.profileImageUrl } : null,
  })));
});

export default router;
