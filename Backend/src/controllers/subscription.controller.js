import {
    createSubscription,
    getSubscriptions,
    getSubscriptionById,
    updateSubscription,
    renewSubscription,
} from "./../services/subscription.services.js";
import APIResponses from "./../utils/Api-response.js";

class SubscriptionController {
    async handleCreateSubscription(req, res, next) {
        try {
            const created = await createSubscription(req.body);

            return APIResponses.created(
                res,
                "Subscription created successfully",
                created
            );
        } catch (error) {
            return next(error);
        }
    }

    async handleGetSubscriptions(req, res, next) {
        try {
            const subscriptions = await getSubscriptions(req.query);

            return APIResponses.ok(
                res,
                "Subscriptions retrieved successfully",
                subscriptions
            );
        } catch (error) {
            return next(error);
        }
    }

    async handleGetSubscriptionById(req, res, next) {
        try {
            const subscription = await getSubscriptionById(req.params.id);

            return APIResponses.ok(
                res,
                "Subscription retrieved successfully",
                subscription
            );
        } catch (error) {
            return next(error);
        }
    }

    async handleUpdateSubscription(req, res, next) {
        try {
            const updated = await updateSubscription(req.params.id, req.body);

            return APIResponses.ok(
                res,
                "Subscription updated successfully",
                updated
            );
        } catch (error) {
            return next(error);
        }
    }

    async handleRenewSubscription(req, res, next) {
        try {
            const renewed = await renewSubscription(req.params.id);

            return APIResponses.ok(
                res,
                "Subscription renewed successfully",
                renewed
            );
        } catch (error) {
            return next(error);
        }
    }
}

export default new SubscriptionController();
