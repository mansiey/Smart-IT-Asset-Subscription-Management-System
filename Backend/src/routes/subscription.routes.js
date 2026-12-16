import { Router } from "express";
import subscriptionController from "./../controllers/subscription.controller.js";

const subscriptionRouter = Router();

subscriptionRouter.post("/", subscriptionController.handleCreateSubscription.bind(subscriptionController));
subscriptionRouter.get("/", subscriptionController.handleGetSubscriptions.bind(subscriptionController));
subscriptionRouter.get("/:id", subscriptionController.handleGetSubscriptionById.bind(subscriptionController));
subscriptionRouter.patch("/:id", subscriptionController.handleUpdateSubscription.bind(subscriptionController));
subscriptionRouter.post("/:id/renew", subscriptionController.handleRenewSubscription.bind(subscriptionController));

export default subscriptionRouter;
