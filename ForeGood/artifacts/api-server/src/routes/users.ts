import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { usersTable, userProfilesTable, charitiesTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

router.get("/users/me", async (req, res) => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const user = req.user;
  const [profile] = await db.select().from(userProfilesTable).where(eq(userProfilesTable.userId, user.id));
  let charity = null;
  if (profile?.selectedCharityId) {
    const [c] = await db.select().from(charitiesTable).where(eq(charitiesTable.id, profile.selectedCharityId));
    charity = c || null;
  }
  res.json({
    id: user.id,
    username: (user as any).username,
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    profileImage: user.profileImage,
    role: profile?.role ?? "user",
    subscriptionStatus: profile?.subscriptionStatus ?? null,
    selectedCharityId: profile?.selectedCharityId ?? null,
    donationPercentage: parseFloat(profile?.donationPercentage ?? "10"),
    selectedCharity: charity ? {
      ...charity,
      totalRaised: parseFloat(charity.totalRaised as string),
      supporterCount: null,
    } : null,
    createdAt: (user as any).createdAt ?? new Date().toISOString(),
  });
});

router.patch("/users/me", async (req, res) => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const user = req.user;
  const { firstName, lastName, email } = req.body;
  await db.update(usersTable).set({
    firstName: firstName ?? undefined,
    lastName: lastName ?? undefined,
    email: email ?? undefined,
    updatedAt: new Date(),
  }).where(eq(usersTable.id, user.id));

  const [updated] = await db.select().from(usersTable).where(eq(usersTable.id, user.id));
  const [profile] = await db.select().from(userProfilesTable).where(eq(userProfilesTable.userId, user.id));

  res.json({
    id: updated.id,
    firstName: updated.firstName,
    lastName: updated.lastName,
    email: updated.email,
    profileImage: updated.profileImageUrl,
    role: profile?.role ?? "user",
    subscriptionStatus: profile?.subscriptionStatus ?? null,
    selectedCharityId: profile?.selectedCharityId ?? null,
    donationPercentage: parseFloat(profile?.donationPercentage ?? "10"),
    selectedCharity: null,
    createdAt: updated.createdAt.toISOString(),
  });
});

router.post("/users/me/charity", async (req, res) => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const user = req.user;
  const { charityId } = req.body;
  if (!charityId) {
    res.status(400).json({ error: "charityId is required" });
    return;
  }
  const [profile] = await db.select().from(userProfilesTable).where(eq(userProfilesTable.userId, user.id));
  if (!profile) {
    await db.insert(userProfilesTable).values({ userId: user.id, selectedCharityId: charityId });
  } else {
    await db.update(userProfilesTable).set({ selectedCharityId: charityId, updatedAt: new Date() }).where(eq(userProfilesTable.userId, user.id));
  }
  const [charity] = await db.select().from(charitiesTable).where(eq(charitiesTable.id, charityId));
  res.json({
    id: user.id,
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    profileImage: user.profileImage,
    role: profile?.role ?? "user",
    subscriptionStatus: profile?.subscriptionStatus ?? null,
    selectedCharityId: charityId,
    donationPercentage: parseFloat(profile?.donationPercentage ?? "10"),
    selectedCharity: charity ? { ...charity, totalRaised: parseFloat(charity.totalRaised as string), supporterCount: null } : null,
    createdAt: new Date().toISOString(),
  });
});

router.patch("/users/me/donation-percentage", async (req, res) => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const user = req.user;
  const { percentage } = req.body;
  if (percentage === undefined || percentage < 10) {
    res.status(400).json({ error: "Minimum donation percentage is 10%" });
    return;
  }
  const [profile] = await db.select().from(userProfilesTable).where(eq(userProfilesTable.userId, user.id));
  if (!profile) {
    await db.insert(userProfilesTable).values({ userId: user.id, donationPercentage: String(percentage) });
  } else {
    await db.update(userProfilesTable).set({ donationPercentage: String(percentage), updatedAt: new Date() }).where(eq(userProfilesTable.userId, user.id));
  }
  res.json({
    id: user.id,
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    profileImage: user.profileImage,
    role: profile?.role ?? "user",
    subscriptionStatus: profile?.subscriptionStatus ?? null,
    selectedCharityId: profile?.selectedCharityId ?? null,
    donationPercentage: percentage,
    selectedCharity: null,
    createdAt: new Date().toISOString(),
  });
});

export default router;
