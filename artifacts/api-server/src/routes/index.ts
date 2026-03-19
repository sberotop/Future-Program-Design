import { Router, type IRouter } from "express";
import healthRouter from "./health";
import pagesRouter from "./pages";
import ordersRouter from "./orders";
import transactionsRouter from "./transactions";
import usersRouter from "./users";
import employeesRouter from "./employees";
import dashboardRouter from "./dashboard";
import reportsRouter from "./reports";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/pages", pagesRouter);
router.use("/orders", ordersRouter);
router.use("/transactions", transactionsRouter);
router.use("/users", usersRouter);
router.use("/employees", employeesRouter);
router.use("/dashboard", dashboardRouter);
router.use("/reports", reportsRouter);

export default router;
