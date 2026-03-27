import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { charitiesTable, userCharitySelectionsTable } from "@workspace/db";
import { eq, like, and, sql } from "drizzle-orm";

const router: IRouter = Router();

router.get("/charities", async (req, res) => {
  const { search, category } = req.query;
  let query = db.select({
    id: charitiesTable.id,
    name: charitiesTable.name,
    description: charitiesTable.description,
    category: charitiesTable.category,
    imageUrl: charitiesTable.imageUrl,
    website: charitiesTable.website,
    totalRaised: charitiesTable.totalRaised,
    isActive: charitiesTable.isActive,
    supporterCount: sql<number>`(SELECT COUNT(*) FROM user_charity_selections WHERE charity_id = ${charitiesTable.id})`,
  }).from(charitiesTable).where(eq(charitiesTable.isActive, true));

  const charities = await query;

  let filtered = charities;
  if (search) {
    const s = String(search).toLowerCase();
    filtered = filtered.filter(c => c.name.toLowerCase().includes(s) || c.description.toLowerCase().includes(s));
  }
  if (category) {
    filtered = filtered.filter(c => c.category === String(category));
  }

  res.json(filtered.map(c => ({
    ...c,
    totalRaised: parseFloat(c.totalRaised as string),
    supporterCount: Number(c.supporterCount),
  })));
});

router.get("/charities/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const [charity] = await db.select().from(charitiesTable).where(eq(charitiesTable.id, id));
  if (!charity) {
    res.status(404).json({ error: "Charity not found" });
    return;
  }
  res.json({ ...charity, totalRaised: parseFloat(charity.totalRaised as string), supporterCount: null });
});

export default router;
