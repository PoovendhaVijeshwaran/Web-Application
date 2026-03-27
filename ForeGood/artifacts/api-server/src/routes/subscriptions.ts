import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { subscriptionsTable, userProfilesTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

const PRICES = {
  monthly: 9.99,
  yearly: 99.99,
};

router.get("/subscriptions/my", async (req, res) => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const [sub] = await db.select().from(subscriptionsTable).where(eq(subscriptionsTable.userId, req.user.id));
  if (!sub) {
    res.json({
      id: 0,
      userId: req.user.id,
      plan: "none",
      status: "inactive",
      cancelAtPeriodEnd: false,
      priceMonthly: PRICES.monthly,
      priceYearly: PRICES.yearly,
      currentPeriodStart: null,
      currentPeriodEnd: null,
      stripeSubscriptionId: null,
      stripeCustomerId: null,
    });
    return;
  }
  res.json({
    ...sub,
    priceMonthly: PRICES.monthly,
    priceYearly: PRICES.yearly,
    currentPeriodStart: sub.currentPeriodStart?.toISOString() ?? null,
    currentPeriodEnd: sub.currentPeriodEnd?.toISOString() ?? null,
  });
});

router.post("/subscriptions/checkout", async (req, res) => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const { plan } = req.body;
  if (!plan || !["monthly", "yearly"].includes(plan)) {
    res.status(400).json({ error: "Invalid plan" });
    return;
  }

  const now = new Date();
  const periodEnd = new Date(now);
  if (plan === "monthly") {
    periodEnd.setMonth(periodEnd.getMonth() + 1);
  } else {
    periodEnd.setFullYear(periodEnd.getFullYear() + 1);
  }

  const [existing] = await db.select().from(subscriptionsTable).where(eq(subscriptionsTable.userId, req.user.id));
  if (existing) {
    await db.update(subscriptionsTable).set({
      plan,
      status: "active",
      currentPeriodStart: now,
      currentPeriodEnd: periodEnd,
      cancelAtPeriodEnd: false,
      updatedAt: new Date(),
    }).where(eq(subscriptionsTable.userId, req.user.id));
  } else {
    await db.insert(subscriptionsTable).values({
      userId: req.user.id,
      plan,
      status: "active",
      currentPeriodStart: now,
      currentPeriodEnd: periodEnd,
    });
  }

  await db.insert(userProfilesTable).values({ userId: req.user.id, subscriptionStatus: "active" })
    .onConflictDoUpdate({ target: userProfilesTable.userId, set: { subscriptionStatus: "active", updatedAt: new Date() } });

  res.json({ url: null, sessionId: null, message: "Subscription activated successfully" });
});

router.post("/subscriptions/cancel", async (req, res) => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const [sub] = await db.select().from(subscriptionsTable).where(eq(subscriptionsTable.userId, req.user.id));
  if (!sub) {
    res.status(404).json({ error: "No subscription found" });
    return;
  }
  await db.update(subscriptionsTable).set({
    status: "cancelled",
    cancelAtPeriodEnd: true,
    updatedAt: new Date(),
  }).where(eq(subscriptionsTable.userId, req.user.id));

  await db.update(userProfilesTable).set({ subscriptionStatus: "cancelled", updatedAt: new Date() })
    .where(eq(userProfilesTable.userId, req.user.id));

  const [updated] = await db.select().from(subscriptionsTable).where(eq(subscriptionsTable.userId, req.user.id));
  res.json({
    ...updated,
    priceMonthly: 9.99,
    priceYearly: 99.99,
    currentPeriodStart: updated.currentPeriodStart?.toISOString() ?? null,
    currentPeriodEnd: updated.currentPeriodEnd?.toISOString() ?? null,
  });
});

export default router;
