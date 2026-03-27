import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { golfScoresTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";

const router: IRouter = Router();

const MAX_SCORES = 5;

router.get("/scores", async (req, res) => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const scores = await db
    .select()
    .from(golfScoresTable)
    .where(eq(golfScoresTable.userId, req.user.id))
    .orderBy(desc(golfScoresTable.playedAt))
    .limit(MAX_SCORES);

  res.json(scores.map(s => ({
    ...s,
    playedAt: s.playedAt.toISOString(),
    createdAt: s.createdAt.toISOString(),
  })));
});

router.post("/scores", async (req, res) => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const { score, playedAt, course, notes } = req.body;
  if (!score || score < 1 || score > 45) {
    res.status(400).json({ error: "Score must be between 1 and 45" });
    return;
  }
  if (!playedAt) {
    res.status(400).json({ error: "playedAt is required" });
    return;
  }

  const existingScores = await db
    .select()
    .from(golfScoresTable)
    .where(eq(golfScoresTable.userId, req.user.id))
    .orderBy(desc(golfScoresTable.playedAt));

  if (existingScores.length >= MAX_SCORES) {
    const oldest = existingScores[existingScores.length - 1];
    await db.delete(golfScoresTable).where(eq(golfScoresTable.id, oldest.id));
  }

  const [inserted] = await db.insert(golfScoresTable).values({
    userId: req.user.id,
    score: parseInt(String(score)),
    playedAt: new Date(playedAt),
    course: course ?? null,
    notes: notes ?? null,
  }).returning();

  res.status(201).json({
    ...inserted,
    playedAt: inserted.playedAt.toISOString(),
    createdAt: inserted.createdAt.toISOString(),
  });
});

router.delete("/scores/:id", async (req, res) => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const id = parseInt(req.params.id);
  await db.delete(golfScoresTable)
    .where(eq(golfScoresTable.id, id));
  res.json({ success: true });
});

export default router;
