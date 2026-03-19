import { pgTable, serial, text, numeric, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { pagesTable } from "./pages";
import { ordersTable } from "./orders";
import { employeesTable } from "./employees";

export const transactionsTable = pgTable("transactions", {
  id: serial("id").primaryKey(),
  pageId: integer("page_id").references(() => pagesTable.id),
  orderId: integer("order_id").references(() => ordersTable.id),
  employeeId: integer("employee_id").references(() => employeesTable.id),
  type: text("type").notNull(),
  amount: numeric("amount", { precision: 12, scale: 2 }).notNull(),
  paidTo: text("paid_to"),
  description: text("description"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertTransactionSchema = createInsertSchema(transactionsTable).omit({ id: true, createdAt: true });
export type InsertTransaction = z.infer<typeof insertTransactionSchema>;
export type Transaction = typeof transactionsTable.$inferSelect;
