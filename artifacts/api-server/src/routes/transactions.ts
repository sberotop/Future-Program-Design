import { Router } from "express";
import { db } from "@workspace/db";
import { transactionsTable, pagesTable, employeesTable } from "@workspace/db/schema";
import { eq, sql } from "drizzle-orm";

const router = Router();

const enrichTransaction = async (t: typeof transactionsTable.$inferSelect) => {
  let pageName = null;
  let employeeName = null;
  if (t.pageId) {
    const [page] = await db.select({ name: pagesTable.name }).from(pagesTable).where(eq(pagesTable.id, t.pageId));
    pageName = page?.name;
  }
  if (t.employeeId) {
    const [emp] = await db.select({ name: employeesTable.name }).from(employeesTable).where(eq(employeesTable.id, t.employeeId));
    employeeName = emp?.name;
  }
  return { ...t, amount: Number(t.amount), pageName, employeeName };
};

router.get("/", async (req, res) => {
  try {
    const { pageId, type } = req.query;
    let transactions;
    if (pageId) {
      transactions = await db.select().from(transactionsTable)
        .where(eq(transactionsTable.pageId, parseInt(pageId as string)))
        .orderBy(transactionsTable.createdAt);
    } else {
      transactions = await db.select().from(transactionsTable).orderBy(transactionsTable.createdAt);
    }
    const enriched = await Promise.all(transactions.map(enrichTransaction));
    res.json(enriched.reverse());
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch transactions" });
  }
});

router.post("/", async (req, res) => {
  try {
    const { pageId, orderId, employeeId, type, amount, paidTo, description } = req.body;

    const [transaction] = await db.insert(transactionsTable).values({
      pageId: pageId || null,
      orderId: orderId || null,
      employeeId: employeeId || null,
      type,
      amount: String(amount),
      paidTo: paidTo || null,
      description,
    }).returning();

    if (pageId) {
      if (type === "income") {
        await db.update(pagesTable).set({
          totalIncome: sql`total_income + ${amount}`,
          balance: sql`balance + ${amount}`,
        }).where(eq(pagesTable.id, pageId));
      } else if (["expense", "payment", "salary", "loan"].includes(type)) {
        await db.update(pagesTable).set({
          totalExpenses: sql`total_expenses + ${amount}`,
          balance: sql`balance - ${amount}`,
        }).where(eq(pagesTable.id, pageId));
      } else if (type === "loan_repayment") {
        await db.update(pagesTable).set({
          totalIncome: sql`total_income + ${amount}`,
          balance: sql`balance + ${amount}`,
        }).where(eq(pagesTable.id, pageId));
      }
    }

    res.status(201).json(await enrichTransaction(transaction));
  } catch (err) {
    res.status(500).json({ error: "Failed to create transaction" });
  }
});

export default router;
