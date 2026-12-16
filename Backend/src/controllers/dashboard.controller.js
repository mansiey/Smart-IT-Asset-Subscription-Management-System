import { getSummary, getExpenses, getUpcomingRenewals } from "./../services/dashboard.services.js";
import APIResponses from "./../utils/Api-response.js";

class DashboardController {
    async handleGetSummary(req, res, next) {
        try {
            const summary = await getSummary();

            return APIResponses.ok(
                res,
                "Dashboard summary retrieved successfully",
                summary
            );
        } catch (error) {
            return next(error);
        }
    }

    async handleGetExpenses(req, res, next) {
        try {
            const expenses = await getExpenses();

            return APIResponses.ok(
                res,
                "Dashboard expenses retrieved successfully",
                expenses
            );
        } catch (error) {
            return next(error);
        }
    }

    async handleGetUpcomingRenewals(req, res, next) {
        try {
            const upcoming = await getUpcomingRenewals();

            return APIResponses.ok(
                res,
                "Upcoming renewals retrieved successfully",
                upcoming
            );
        } catch (error) {
            return next(error);
        }
    }
}

export default new DashboardController();
