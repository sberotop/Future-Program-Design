import { Router } from "express";
import { db } from "@workspace/db";
import { ordersTable, pagesTable, transactionsTable } from "@workspace/db/schema";
import { eq, and, gte, lte, sql } from "drizzle-orm";

const router = Router();

function generateOrderNumber(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  const rand = Math.floor(Math.random() * 9000) + 1000;
  return `ORD-${year}${month}${day}-${rand}`;
}

async function enrichOrder(order: any) {
  let pageName = null;
  if (order.pageId) {
    const [page] = await db.select({ name: pagesTable.name }).from(pagesTable).where(eq(pagesTable.id, order.pageId));
    pageName = page?.name;
  }
  return {
    ...order,
    amount: Number(order.amount),
    pageName,
  };
}

router.get("/", async (req, res) => {
  try {
    const { pageId, status, serviceType, country } = req.query;
    let query = db.select().from(ordersTable);
    const conditions: any[] = [];

    if (pageId) conditions.push(eq(ordersTable.pageId, parseInt(pageId as string)));
    if (status) conditions.push(eq(ordersTable.status, status as string));
    if (serviceType) conditions.push(eq(ordersTable.serviceType, serviceType as string));
    if (country) conditions.push(eq(ordersTable.country, country as string));

    const orders = conditions.length > 0
      ? await db.select().from(ordersTable).where(and(...conditions)).orderBy(ordersTable.createdAt)
      : await db.select().from(ordersTable).orderBy(ordersTable.createdAt);

    const enriched = await Promise.all(orders.map(enrichOrder));
    res.json(enriched.reverse());
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch orders" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [order] = await db.select().from(ordersTable).where(eq(ordersTable.id, id));
    if (!order) return res.status(404).json({ error: "Order not found" });
    res.json(await enrichOrder(order));
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch order" });
  }
});

router.post("/", async (req, res) => {
  try {
    const { clientName, clientPhone, pageId, serviceType, animalType, country, amount, paymentMethod, notes, bookingDate, executionDate } = req.body;
    const orderNumber = generateOrderNumber();

    const { beneficiaryName } = req.body;
    const [order] = await db.insert(ordersTable).values({
      orderNumber,
      clientName,
      clientPhone,
      pageId: pageId || null,
      serviceType: serviceType || "sadaqa",
      animalType: animalType || "sheep",
      country: country || "السودان",
      amount: String(amount || 0),
      paymentMethod: paymentMethod || "cash",
      status: "new",
      beneficiaryName: beneficiaryName || null,
      notes,
      bookingDate,
      executionDate,
    }).returning();

    if (pageId && amount) {
      await db.insert(transactionsTable).values({
        pageId,
        orderId: order.id,
        type: "income",
        amount: String(amount),
        description: `طلب جديد #${orderNumber} - ${clientName}`,
      });
      await db.update(pagesTable).set({
        totalIncome: sql`total_income + ${amount}`,
        balance: sql`balance + ${amount}`,
      }).where(eq(pagesTable.id, pageId));
    }

    res.status(201).json(await enrichOrder(order));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to create order" });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { clientName, clientPhone, pageId, serviceType, animalType, country, amount, paymentMethod, status, notes, bookingDate, executionDate } = req.body;

    const { beneficiaryName } = req.body;
    const [order] = await db.update(ordersTable).set({
      clientName,
      clientPhone,
      pageId: pageId || null,
      serviceType,
      animalType,
      country,
      amount: amount !== undefined ? String(amount) : undefined,
      paymentMethod,
      status,
      beneficiaryName: beneficiaryName ?? undefined,
      notes,
      bookingDate,
      executionDate,
    }).where(eq(ordersTable.id, id)).returning();

    if (!order) return res.status(404).json({ error: "Order not found" });
    res.json(await enrichOrder(order));
  } catch (err) {
    res.status(500).json({ error: "Failed to update order" });
  }
});

router.patch("/:id/status", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { status } = req.body;
    const [order] = await db.update(ordersTable).set({ status }).where(eq(ordersTable.id, id)).returning();
    if (!order) return res.status(404).json({ error: "Order not found" });
    res.json(await enrichOrder(order));
  } catch (err) {
    res.status(500).json({ error: "Failed to update status" });
  }
});

router.post("/:id/upload-design", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { url } = req.body;
    const [order] = await db.update(ordersTable).set({ designUrl: url }).where(eq(ordersTable.id, id)).returning();
    if (!order) return res.status(404).json({ error: "Order not found" });
    res.json(await enrichOrder(order));
  } catch (err) {
    res.status(500).json({ error: "Failed to upload design" });
  }
});

router.post("/:id/upload-video", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { url } = req.body;
    const [order] = await db.update(ordersTable).set({
      videoUrl: url,
      status: "video_uploaded",
    }).where(eq(ordersTable.id, id)).returning();
    if (!order) return res.status(404).json({ error: "Order not found" });
    res.json(await enrichOrder(order));
  } catch (err) {
    res.status(500).json({ error: "Failed to upload video" });
  }
});

router.post("/:id/upload-receipt", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { url } = req.body;
    const [order] = await db.update(ordersTable).set({ receiptUrl: url }).where(eq(ordersTable.id, id)).returning();
    if (!order) return res.status(404).json({ error: "Order not found" });
    res.json(await enrichOrder(order));
  } catch (err) {
    res.status(500).json({ error: "Failed to upload receipt" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.delete(ordersTable).where(eq(ordersTable.id, id));
    res.json({ success: true, message: "Order deleted" });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete order" });
  }
});

export default router;
