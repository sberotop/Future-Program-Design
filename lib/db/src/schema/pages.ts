import { pgTable, serial, text, boolean, numeric, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const pagesTable = pgTable("pages", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  type: text("type").notNull().default("page"),
  phone: text("phone"),
  whatsappNumber: text("whatsapp_number"),
  autoSendEnabled: boolean("auto_send_enabled").notNull().default(false),
  whatsappTemplate: text("whatsapp_template"),
  balance: numeric("balance", { precision: 12, scale: 2 }).notNull().default("0"),
  totalIncome: numeric("total_income", { precision: 12, scale: 2 }).notNull().default("0"),
  totalExpenses: numeric("total_expenses", { precision: 12, scale: 2 }).notNull().default("0"),
  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertPageSchema = createInsertSchema(pagesTable).omit({ id: true, createdAt: true, balance: true, totalIncome: true, totalExpenses: true });
export type InsertPage = z.infer<typeof insertPageSchema>;
export type Page = typeof pagesTable.$inferSelect;
