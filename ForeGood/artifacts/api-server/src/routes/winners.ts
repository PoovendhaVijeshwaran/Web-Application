import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { winnersTable, drawEntriesTable, drawsTable, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

router.get("/winners/my", async (req, res) => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const winners = await db.select({
    winner: winnersTable,
    draw: drawsTable,
  }).from(winnersTable)
    .leftJoin(drawEntriesTable, eq(winnersTable.drawEntryId, drawEntriesTable.id))
    .leftJoin(drawsTable, eq(drawEntriesTable.drawId, drawsTable.id))
    .where(eq(winnersTable.userId, req.user.id));

  res.json(winners.map(({ winner, draw }) => ({
    ...winner,
    prizeAmount: parseFloat(winner.prizeAmount as string),
    createdAt: winner.createdAt.toISOString(),
    verifiedAt: winner.verifiedAt?.toISOString() ?? null,
    user: null,
    draw: draw ? {
      ...draw,
      jackpotAmount: parseFloat(draw.jackpotAmount as string),
      prizePool: parseFloat(draw.prizePool as string),
      rolloverAmount: parseFloat(draw.rolloverAmount as string),
      publishedAt: draw.publishedAt?.toISOString() ?? null,
      createdAt: draw.createdAt.toISOString(),
    } : null,
  })));
});

router.post("/winners/:id/claim", async (req, res) => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const id = parseInt(req.params.id);
  const { proofUrl } = req.body;
  if (!proofUrl) {
    res.status(400).json({ error: "proofUrl is required" });
    return;
  }
  const [winner] = await db.select().from(winnersTable).where(eq(winnersTable.id, id));
  if (!winner || winner.userId !== req.user.id) {
    res.status(404).json({ error: "Winner not found" });
    return;
  }
  await db.update(winnersTable).set({ proofUrl, paymentStatus: "pending_verification" }).where(eq(winnersTable.id, id));
  const [updated] = await db.select().from(winnersTable).where(eq(winnersTable.id, id));
  res.json({
    ...updated,
    prizeAmount: parseFloat(updated.prizeAmount as string),
    createdAt: updated.createdAt.toISOString(),
    verifiedAt: updated.verifiedAt?.toISOString() ?? null,
    user: null,
    draw: null,
  });
});

export default router;
