import { Router } from "express";
import { db } from "@workspace/db";
import { ordersTable, pagesTable, transactionsTable } from "@workspace/db/schema";
import { sql, eq } from "drizzle-orm";

const router = Router();

router.get("/stats", async (_req, res) => {
  try {
    const orders = await db.select().from(ordersTable).orderBy(ordersTable.createdAt);
    const pages = await db.select().from(pagesTable);

    const totalOrders = orders.length;
    const newOrders = orders.filter(o => o.status === "new").length;
    const inProgressOrders = orders.filter(o => ["in_progress", "slaughtered", "video_uploaded"].includes(o.status)).length;
    const completedOrders = orders.filter(o => o.status === "delivered").length;
    const totalRevenue = orders.reduce((sum, o) => sum + Number(o.amount), 0);

    const recentOrders = orders.slice(-10).reverse().map(o => ({
      ...o,
      amount: Number(o.amount),
      pageName: pages.find(p => p.id === o.pageId)?.name || null,
    }));

    const serviceTypeMap: Record<string, string> = {
      aqeeqa: "عقيقة",
      sadaqa: "صدقة",
      nadr: "نذر",
      other: "أخرى",
    };

    const statusMap: Record<string, string> = {
      new: "جديد",
      in_progress: "جاري التنفيذ",
      slaughtered: "تم الذبح",
      video_uploaded: "تم رفع الفيديو",
      delivered: "تم التسليم",
    };

    const ordersByServiceType = Object.entries(
      orders.reduce((acc: Record<string, number>, o) => {
        const key = o.serviceType;
        acc[key] = (acc[key] || 0) + 1;
        return acc;
      }, {})
    ).map(([name, value]) => ({ name: serviceTypeMap[name] || name, value }));

    const ordersByCountry = Object.entries(
      orders.reduce((acc: Record<string, number>, o) => {
        acc[o.country] = (acc[o.country] || 0) + 1;
        return acc;
      }, {})
    ).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value).slice(0, 6);

    const ordersByStatus = Object.entries(
      orders.reduce((acc: Record<string, number>, o) => {
        acc[o.status] = (acc[o.status] || 0) + 1;
        return acc;
      }, {})
    ).map(([name, value]) => ({ name: statusMap[name] || name, value }));

    const monthlyRevenueMap: Record<string, { revenue: number; count: number }> = {};
    for (const order of orders) {
      const date = new Date(order.createdAt);
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
      if (!monthlyRevenueMap[key]) monthlyRevenueMap[key] = { revenue: 0, count: 0 };
      monthlyRevenueMap[key].revenue += Number(order.amount);
      monthlyRevenueMap[key].count += 1;
    }
    const monthlyRevenue = Object.entries(monthlyRevenueMap)
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-6)
      .map(([month, data]) => ({ month, ...data }));

    res.json({
      totalOrders,
      newOrders,
      inProgressOrders,
      completedOrders,
      totalRevenue,
      totalPages: pages.length,
      recentOrders,
      ordersByServiceType,
      ordersByCountry,
      ordersByStatus,
      monthlyRevenue,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch dashboard stats" });
  }
});

export default router;
