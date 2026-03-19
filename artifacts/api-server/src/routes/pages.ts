import { Router } from "express";
import { db } from "@workspace/db";
import { pagesTable, ordersTable } from "@workspace/db/schema";
import { eq, sql } from "drizzle-orm";

const router = Router();

router.get("/", async (_req, res) => {
  try {
    const pages = await db.select().from(pagesTable).orderBy(pagesTable.createdAt);
    res.json(pages.map(p => ({
      ...p,
      balance: Number(p.balance),
      totalIncome: Number(p.totalIncome),
      totalExpenses: Number(p.totalExpenses),
    })));
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch pages" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [page] = await db.select().from(pagesTable).where(eq(pagesTable.id, id));
    if (!page) return res.status(404).json({ error: "Page not found" });
    res.json({
      ...page,
      balance: Number(page.balance),
      totalIncome: Number(page.totalIncome),
      totalExpenses: Number(page.totalExpenses),
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch page" });
  }
});

router.get("/:id/summary", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [page] = await db.select().from(pagesTable).where(eq(pagesTable.id, id));
    if (!page) return res.status(404).json({ error: "Page not found" });

    const orders = await db.select().from(ordersTable).where(eq(ordersTable.pageId, id));
    const completedOrders = orders.filter(o => o.status === "delivered").length;
    const pendingOrders = orders.filter(o => o.status !== "delivered").length;

    res.json({
      pageId: page.id,
      pageName: page.name,
      totalIncome: Number(page.totalIncome),
      totalExpenses: Number(page.totalExpenses),
      balance: Number(page.balance),
      ordersCount: orders.length,
      completedOrders,
      pendingOrders,
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch page summary" });
  }
});

router.post("/", async (req, res) => {
  try {
    const { name, type, phone, whatsappNumber, autoSendEnabled, whatsappTemplate, notes } = req.body;
    const [page] = await db.insert(pagesTable).values({
      name,
      type: type || "page",
      phone,
      whatsappNumber,
      autoSendEnabled: autoSendEnabled ?? false,
      whatsappTemplate,
      notes,
    }).returning();
    res.status(201).json({
      ...page,
      balance: Number(page.balance),
      totalIncome: Number(page.totalIncome),
      totalExpenses: Number(page.totalExpenses),
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to create page" });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { name, type, phone, whatsappNumber, autoSendEnabled, whatsappTemplate, notes } = req.body;
    const [page] = await db.update(pagesTable).set({
      name,
      type,
      phone,
      whatsappNumber,
      autoSendEnabled: autoSendEnabled ?? false,
      whatsappTemplate,
      notes,
    }).where(eq(pagesTable.id, id)).returning();
    if (!page) return res.status(404).json({ error: "Page not found" });
    res.json({
      ...page,
      balance: Number(page.balance),
      totalIncome: Number(page.totalIncome),
      totalExpenses: Number(page.totalExpenses),
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to update page" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.delete(pagesTable).where(eq(pagesTable.id, id));
    res.json({ success: true, message: "Page deleted" });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete page" });
  }
});

export default router;
