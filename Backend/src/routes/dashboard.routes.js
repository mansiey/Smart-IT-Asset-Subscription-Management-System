import { Router } from "express";
import dashboardController from "./../controllers/dashboard.controller.js";

const dashboardRouter = Router();

dashboardRouter.get("/summary", dashboardController.handleGetSummary.bind(dashboardController));
dashboardRouter.get("/expenses", dashboardController.handleGetExpenses.bind(dashboardController));
dashboardRouter.get("/upcoming-renewals", dashboardController.handleGetUpcomingRenewals.bind(dashboardController));

export default dashboardRouter;
