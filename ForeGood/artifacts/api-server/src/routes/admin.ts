import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import {
  usersTable, userProfilesTable, subscriptionsTable, charitiesTable,
  drawsTable, drawEntriesTable, winnersTable, golfScoresTable
} from "@workspace/db";
import { eq, desc, like, sql, and, ilike } from "drizzle-orm";

const ADMIN_EMAIL = "vijeshkumar0504@gmail.com";

const router: IRouter = Router();

function adminOnly(req: any, res: any, next: any) {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  if (req.user.email !== ADMIN_EMAIL) {
    res.status(403).json({ error: "Forbidden: Admin access only" });
    return;
  }
  next();
}

function generateDrawNumbers(): number[] {
  const numbers = new Set<number>();
  while (numbers.size < 5) {
    numbers.add(Math.floor(Math.random() * 45) + 1);
  }
  return Array.from(numbers).sort((a, b) => a - b);
}

function countMatches(userNums: number[], winningNums: number[]): number {
  return userNums.filter(n => winningNums.includes(n)).length;
}

router.get("/admin/users", adminOnly, async (req, res) => {
  const page = parseInt(String(req.query.page ?? "1"));
  const limit = parseInt(String(req.query.limit ?? "20"));
  const search = req.query.search ? String(req.query.search) : null;
  const offset = (page - 1) * limit;

  const allUsers = await db.select({
    user: usersTable,
    profile: userProfilesTable,
  }).from(usersTable)
    .leftJoin(userProfilesTable, eq(usersTable.id, userProfilesTable.userId))
    .limit(limit)
    .offset(offset);

  const [{ total }] = await db.select({ total: sql<number>`COUNT(*)` }).from(usersTable);

  res.json({
    users: allUsers.map(({ user, profile }) => ({
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      profileImage: user.profileImageUrl,
      role: profile?.role ?? "user",
      subscriptionStatus: profile?.subscriptionStatus ?? null,
      selectedCharityId: profile?.selectedCharityId ?? null,
      donationPercentage: parseFloat(profile?.donationPercentage ?? "10"),
      selectedCharity: null,
      createdAt: user.createdAt.toISOString(),
    })),
    total: Number(total),
    page,
    limit,
  });
});

router.patch("/admin/users/:id", adminOnly, async (req, res) => {
  const { id } = req.params;
  const { role, subscriptionStatus } = req.body;

  if (role || subscriptionStatus) {
    const [profile] = await db.select().from(userProfilesTable).where(eq(userProfilesTable.userId, id));
    if (!profile) {
      await db.insert(userProfilesTable).values({ userId: id, role: role ?? "user", subscriptionStatus: subscriptionStatus ?? null });
    } else {
      await db.update(userProfilesTable).set({
        role: role ?? profile.role,
        subscriptionStatus: subscriptionStatus ?? profile.subscriptionStatus,
        updatedAt: new Date(),
      }).where(eq(userProfilesTable.userId, id));
    }
  }

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, id));
  const [profile] = await db.select().from(userProfilesTable).where(eq(userProfilesTable.userId, id));

  res.json({
    id: user.id,
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    profileImage: user.profileImageUrl,
    role: profile?.role ?? "user",
    subscriptionStatus: profile?.subscriptionStatus ?? null,
    selectedCharityId: profile?.selectedCharityId ?? null,
    donationPercentage: parseFloat(profile?.donationPercentage ?? "10"),
    selectedCharity: null,
    createdAt: user.createdAt.toISOString(),
  });
});

router.get("/admin/users/:id/scores", adminOnly, async (req, res) => {
  const { id } = req.params;
  const scores = await db.select().from(golfScoresTable)
    .where(eq(golfScoresTable.userId, id))
    .orderBy(desc(golfScoresTable.playedAt));
  res.json(scores.map(s => ({
    id: s.id,
    score: s.score,
    playedAt: s.playedAt.toISOString(),
    notes: s.notes ?? null,
  })));
});

router.get("/admin/users/:id/subscription", adminOnly, async (req, res) => {
  const { id } = req.params;
  const [sub] = await db.select().from(subscriptionsTable)
    .where(eq(subscriptionsTable.userId, id))
    .orderBy(desc(subscriptionsTable.createdAt))
    .limit(1);
  if (!sub) { res.json(null); return; }
  res.json({
    id: sub.id,
    plan: sub.plan,
    status: sub.status,
    currentPeriodStart: sub.currentPeriodStart?.toISOString() ?? null,
    currentPeriodEnd: sub.currentPeriodEnd?.toISOString() ?? null,
    createdAt: sub.createdAt.toISOString(),
  });
});

router.get("/admin/draws", adminOnly, async (req, res) => {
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

router.post("/admin/draws", adminOnly, async (req, res) => {
  const { month, year, prizePool } = req.body;
  const [draw] = await db.insert(drawsTable).values({
    month,
    year,
    prizePool: String(prizePool),
    jackpotAmount: String(prizePool * 0.4),
    status: "open",
  }).returning();

  const activeUsers = await db.select({ userId: subscriptionsTable.userId }).from(subscriptionsTable)
    .where(eq(subscriptionsTable.status, "active"));

  for (const { userId } of activeUsers) {
    const userScores = await db.select({ score: golfScoresTable.score }).from(golfScoresTable)
      .where(eq(golfScoresTable.userId, userId)).limit(5);
    const scores = userScores.map(s => s.score);
    const numbers = scores.length > 0
      ? (() => {
          const base = scores.map(s => ((s - 1) % 45) + 1);
          const unique = Array.from(new Set(base));
          while (unique.length < 5) {
            const n = Math.floor(Math.random() * 45) + 1;
            if (!unique.includes(n)) unique.push(n);
          }
          return unique.slice(0, 5).sort((a, b) => a - b);
        })()
      : generateDrawNumbers();

    await db.insert(drawEntriesTable).values({
      drawId: draw.id,
      userId,
      numbers: numbers.join(","),
    });
  }

  res.status(201).json({
    ...draw,
    jackpotAmount: parseFloat(draw.jackpotAmount as string),
    prizePool: parseFloat(draw.prizePool as string),
    rolloverAmount: parseFloat(draw.rolloverAmount as string),
    publishedAt: null,
    createdAt: draw.createdAt.toISOString(),
    totalEntries: activeUsers.length,
  });
});

router.post("/admin/draws/:id/run", adminOnly, async (req, res) => {
  const id = parseInt(req.params.id);
  const [draw] = await db.select().from(drawsTable).where(eq(drawsTable.id, id));
  if (!draw) {
    res.status(404).json({ error: "Draw not found" });
    return;
  }

  const winningNums = generateDrawNumbers();
  const winningString = winningNums.join(",");

  const prizePool = parseFloat(draw.prizePool as string);
  const rollover = parseFloat(draw.rolloverAmount as string);
  const totalPool = prizePool + rollover;

  await db.update(drawsTable).set({ winningNumbers: winningString, status: "completed" }).where(eq(drawsTable.id, id));

  const entries = await db.select().from(drawEntriesTable).where(eq(drawEntriesTable.drawId, id));

  const match5: typeof entries = [];
  const match4: typeof entries = [];
  const match3: typeof entries = [];

  for (const entry of entries) {
    const userNums = entry.numbers.split(",").map(Number);
    const matches = countMatches(userNums, winningNums);
    if (matches === 5) match5.push(entry);
    else if (matches === 4) match4.push(entry);
    else if (matches === 3) match3.push(entry);

    if (matches >= 3) {
      await db.update(drawEntriesTable).set({ matchCount: matches, isWinner: true }).where(eq(drawEntriesTable.id, entry.id));
    }
  }

  const insertedWinners = [];
  if (match5.length > 0) {
    const share = (totalPool * 0.4) / match5.length;
    for (const e of match5) {
      const [w] = await db.insert(winnersTable).values({
        drawEntryId: e.id, userId: e.userId, matchType: "5-match",
        prizeAmount: String(share), paymentStatus: "pending",
      }).returning();
      insertedWinners.push(w);
    }
    await db.update(drawsTable).set({ rolloverAmount: "0" }).where(eq(drawsTable.id, id));
  } else {
    await db.update(drawsTable).set({ rolloverAmount: String(totalPool * 0.4) }).where(eq(drawsTable.id, id));
  }

  if (match4.length > 0) {
    const share = (totalPool * 0.35) / match4.length;
    for (const e of match4) {
      const [w] = await db.insert(winnersTable).values({
        drawEntryId: e.id, userId: e.userId, matchType: "4-match",
        prizeAmount: String(share), paymentStatus: "pending",
      }).returning();
      insertedWinners.push(w);
    }
  }
  if (match3.length > 0) {
    const share = (totalPool * 0.25) / match3.length;
    for (const e of match3) {
      const [w] = await db.insert(winnersTable).values({
        drawEntryId: e.id, userId: e.userId, matchType: "3-match",
        prizeAmount: String(share), paymentStatus: "pending",
      }).returning();
      insertedWinners.push(w);
    }
  }

  const [updated] = await db.select().from(drawsTable).where(eq(drawsTable.id, id));
  res.json({
    draw: {
      ...updated,
      jackpotAmount: parseFloat(updated.jackpotAmount as string),
      prizePool: parseFloat(updated.prizePool as string),
      rolloverAmount: parseFloat(updated.rolloverAmount as string),
      publishedAt: null,
      createdAt: updated.createdAt.toISOString(),
    },
    winners: insertedWinners.map(w => ({
      ...w,
      prizeAmount: parseFloat(w.prizeAmount as string),
      createdAt: w.createdAt.toISOString(),
      verifiedAt: null,
      user: null,
      draw: null,
    })),
    winningNumbers: winningString,
  });
});

router.post("/admin/draws/:id/publish", adminOnly, async (req, res) => {
  const id = parseInt(req.params.id);
  const [updated] = await db.update(drawsTable).set({ status: "published", publishedAt: new Date() })
    .where(eq(drawsTable.id, id)).returning();
  res.json({
    ...updated,
    jackpotAmount: parseFloat(updated.jackpotAmount as string),
    prizePool: parseFloat(updated.prizePool as string),
    rolloverAmount: parseFloat(updated.rolloverAmount as string),
    publishedAt: updated.publishedAt?.toISOString() ?? null,
    createdAt: updated.createdAt.toISOString(),
    totalEntries: null,
  });
});

router.get("/admin/charities", adminOnly, async (req, res) => {
  const charities = await db.select().from(charitiesTable).orderBy(desc(charitiesTable.createdAt));
  res.json(charities.map(c => ({
    ...c,
    totalRaised: parseFloat(c.totalRaised as string),
    supporterCount: null,
  })));
});

router.post("/admin/charities", adminOnly, async (req, res) => {
  const { name, description, category, imageUrl, website, isActive } = req.body;
  const [charity] = await db.insert(charitiesTable).values({
    name, description, category,
    imageUrl: imageUrl ?? null,
    website: website ?? null,
    isActive: isActive ?? true,
  }).returning();
  res.status(201).json({ ...charity, totalRaised: parseFloat(charity.totalRaised as string), supporterCount: null });
});

router.patch("/admin/charities/:id", adminOnly, async (req, res) => {
  const id = parseInt(req.params.id);
  const { name, description, category, imageUrl, website, isActive } = req.body;
  const [charity] = await db.update(charitiesTable).set({
    name, description, category,
    imageUrl: imageUrl ?? undefined,
    website: website ?? undefined,
    isActive: isActive ?? undefined,
  }).where(eq(charitiesTable.id, id)).returning();
  res.json({ ...charity, totalRaised: parseFloat(charity.totalRaised as string), supporterCount: null });
});

router.get("/admin/winners", adminOnly, async (req, res) => {
  const winners = await db.select({
    winner: winnersTable,
    user: usersTable,
    draw: drawsTable,
  }).from(winnersTable)
    .leftJoin(usersTable, eq(winnersTable.userId, usersTable.id))
    .leftJoin(drawEntriesTable, eq(winnersTable.drawEntryId, drawEntriesTable.id))
    .leftJoin(drawsTable, eq(drawEntriesTable.drawId, drawsTable.id))
    .orderBy(desc(winnersTable.createdAt));

  res.json(winners.map(({ winner, user, draw }) => ({
    ...winner,
    prizeAmount: parseFloat(winner.prizeAmount as string),
    createdAt: winner.createdAt.toISOString(),
    verifiedAt: winner.verifiedAt?.toISOString() ?? null,
    user: user ? { id: user.id, firstName: user.firstName, lastName: user.lastName, email: user.email } : null,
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

router.post("/admin/winners/:id/verify", adminOnly, async (req, res) => {
  const id = parseInt(req.params.id);
  const { action, rejectionReason } = req.body;
  const now = new Date();
  const paymentStatus = action === "approve" ? "approved" : "rejected";
  const [winner] = await db.update(winnersTable).set({
    paymentStatus,
    verifiedAt: now,
    verifiedBy: req.user!.id,
    rejectionReason: action === "reject" ? rejectionReason : null,
  }).where(eq(winnersTable.id, id)).returning();
  res.json({
    ...winner,
    prizeAmount: parseFloat(winner.prizeAmount as string),
    createdAt: winner.createdAt.toISOString(),
    verifiedAt: winner.verifiedAt?.toISOString() ?? null,
    user: null,
    draw: null,
  });
});

router.get("/admin/analytics", adminOnly, async (req, res) => {
  const [{ totalUsers }] = await db.select({ totalUsers: sql<number>`COUNT(*)` }).from(usersTable);
  const [{ activeSubscriptions }] = await db.select({ activeSubscriptions: sql<number>`COUNT(*)` }).from(subscriptionsTable).where(eq(subscriptionsTable.status, "active"));
  const [{ totalRevenue }] = await db.select({ totalRevenue: sql<number>`COALESCE(SUM(CASE WHEN plan = 'monthly' THEN 9.99 WHEN plan = 'yearly' THEN 99.99 ELSE 0 END), 0)` }).from(subscriptionsTable).where(eq(subscriptionsTable.status, "active"));
  const [{ totalCharityDonations }] = await db.select({ totalCharityDonations: sql<number>`COALESCE(SUM(total_raised), 0)` }).from(charitiesTable);
  const [{ totalDraws }] = await db.select({ totalDraws: sql<number>`COUNT(*)` }).from(drawsTable);
  const [{ totalWinners }] = await db.select({ totalWinners: sql<number>`COUNT(*)` }).from(winnersTable);
  const [{ pendingVerifications }] = await db.select({ pendingVerifications: sql<number>`COUNT(*)` }).from(winnersTable).where(eq(winnersTable.paymentStatus, "pending_verification"));
  const [{ prizePoolBalance }] = await db.select({ prizePoolBalance: sql<number>`COALESCE(SUM(rollover_amount), 0)` }).from(drawsTable);

  const recentUserRows = await db.select({ user: usersTable, profile: userProfilesTable })
    .from(usersTable).leftJoin(userProfilesTable, eq(usersTable.id, userProfilesTable.userId))
    .orderBy(desc(usersTable.createdAt)).limit(5);

  res.json({
    totalUsers: Number(totalUsers),
    activeSubscriptions: Number(activeSubscriptions),
    totalRevenue: parseFloat(String(totalRevenue)),
    totalCharityDonations: parseFloat(String(totalCharityDonations)),
    totalDraws: Number(totalDraws),
    totalWinners: Number(totalWinners),
    pendingVerifications: Number(pendingVerifications),
    prizePoolBalance: parseFloat(String(prizePoolBalance)),
    recentUsers: recentUserRows.map(({ user, profile }) => ({
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      profileImage: user.profileImageUrl,
      role: profile?.role ?? "user",
      subscriptionStatus: profile?.subscriptionStatus ?? null,
      selectedCharityId: profile?.selectedCharityId ?? null,
      donationPercentage: parseFloat(profile?.donationPercentage ?? "10"),
      selectedCharity: null,
      createdAt: user.createdAt.toISOString(),
    })),
  });
});

export default router;
