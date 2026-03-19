import { Router } from "express";
import { db } from "@workspace/db";
import { ordersTable, pagesTable } from "@workspace/db/schema";
import { eq, and, gte, lte } from "drizzle-orm";

const router = Router();

router.get("/orders", async (req, res) => {
  try {
    const { startDate, endDate, pageId } = req.query;
    const conditions: any[] = [];

    if (pageId) conditions.push(eq(ordersTable.pageId, parseInt(pageId as string)));

    const orders = conditions.length > 0
      ? await db.select().from(ordersTable).where(and(...conditions))
      : await db.select().from(ordersTable);

    const pages = await db.select().from(pagesTable);

    const filtered = orders.filter(o => {
      const date = new Date(o.createdAt);
      if (startDate && date < new Date(startDate as string)) return false;
      if (endDate && date > new Date(endDate as string)) return false;
      return true;
    });

    const serviceTypeMap: Record<string, string> = {
      aqeeqa: "عقيقة",
      sadaqa: "صدقة",
      nadr: "نذر",
      other: "أخرى",
    };

    const animalTypeMap: Record<string, string> = {
      sheep: "خروف",
      goat: "ماعز",
      cow: "عجل",
      other: "أخرى",
    };

    const byServiceType = Object.entries(
      filtered.reduce((acc: Record<string, number>, o) => {
        acc[o.serviceType] = (acc[o.serviceType] || 0) + 1;
        return acc;
      }, {})
    ).map(([name, value]) => ({ name: serviceTypeMap[name] || name, value }));

    const byCountry = Object.entries(
      filtered.reduce((acc: Record<string, number>, o) => {
        acc[o.country] = (acc[o.country] || 0) + 1;
        return acc;
      }, {})
    ).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);

    const byAnimalType = Object.entries(
      filtered.reduce((acc: Record<string, number>, o) => {
        acc[o.animalType] = (acc[o.animalType] || 0) + 1;
        return acc;
      }, {})
    ).map(([name, value]) => ({ name: animalTypeMap[name] || name, value }));

    const totalRevenue = filtered.reduce((sum, o) => sum + Number(o.amount), 0);

    const enrichedOrders = filtered.map(o => ({
      ...o,
      amount: Number(o.amount),
      pageName: pages.find(p => p.id === o.pageId)?.name || null,
    })).reverse();

    res.json({
      totalOrders: filtered.length,
      totalRevenue,
      byServiceType,
      byCountry,
      byAnimalType,
      orders: enrichedOrders,
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to generate report" });
  }
});

export default router;
