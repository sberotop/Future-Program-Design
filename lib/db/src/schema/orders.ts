import { pgTable, serial, text, numeric, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { pagesTable } from "./pages";

export const ordersTable = pgTable("orders", {
  id: serial("id").primaryKey(),
  orderNumber: text("order_number").notNull(),
  clientName: text("client_name").notNull(),
  clientPhone: text("client_phone"),
  pageId: integer("page_id").references(() => pagesTable.id),
  serviceType: text("service_type").notNull().default("sadaqa"),
  animalType: text("animal_type").notNull().default("sheep"),
  country: text("country").notNull().default("السودان"),
  amount: numeric("amount", { precision: 12, scale: 2 }).notNull().default("0"),
  paymentMethod: text("payment_method").notNull().default("cash"),
  status: text("status").notNull().default("new"),
  beneficiaryName: text("beneficiary_name"),
  notes: text("notes"),
  receiptUrl: text("receipt_url"),
  designUrl: text("design_url"),
  videoUrl: text("video_url"),
  bookingDate: text("booking_date"),
  executionDate: text("execution_date"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertOrderSchema = createInsertSchema(ordersTable).omit({ id: true, createdAt: true, orderNumber: true });
export type InsertOrder = z.infer<typeof insertOrderSchema>;
export type Order = typeof ordersTable.$inferSelect;
