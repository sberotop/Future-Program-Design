import { Router } from "express";
import { db } from "@workspace/db";
import { employeesTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";

const router = Router();

router.get("/", async (_req, res) => {
  try {
    const employees = await db.select().from(employeesTable).orderBy(employeesTable.name);
    res.json(employees.map(e => ({ ...e, baseSalary: Number(e.baseSalary) })));
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch employees" });
  }
});

router.post("/", async (req, res) => {
  try {
    const { name, role, phone, baseSalary, notes, isActive } = req.body;
    const [emp] = await db.insert(employeesTable).values({
      name,
      role: role || "employee",
      phone: phone || null,
      baseSalary: String(baseSalary || 0),
      notes: notes || null,
      isActive: isActive !== undefined ? isActive : true,
    }).returning();
    res.status(201).json({ ...emp, baseSalary: Number(emp.baseSalary) });
  } catch (err) {
    res.status(500).json({ error: "Failed to create employee" });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { name, role, phone, baseSalary, notes, isActive } = req.body;
    const [emp] = await db.update(employeesTable).set({
      name,
      role,
      phone,
      baseSalary: baseSalary !== undefined ? String(baseSalary) : undefined,
      notes,
      isActive,
    }).where(eq(employeesTable.id, id)).returning();
    if (!emp) return res.status(404).json({ error: "Employee not found" });
    res.json({ ...emp, baseSalary: Number(emp.baseSalary) });
  } catch (err) {
    res.status(500).json({ error: "Failed to update employee" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.delete(employeesTable).where(eq(employeesTable.id, id));
    res.json({ success: true, message: "Employee deleted" });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete employee" });
  }
});

export default router;
