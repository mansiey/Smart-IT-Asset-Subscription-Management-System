import { db } from "./../db/database.js";
import { subscriptionsTable } from "./../db/schema.js";
import { eq, and } from "drizzle-orm";
import ApiError from "./../utils/Api-error.js";

const SUBSCRIPTION_CATEGORIES = [
    "Productivity Software",
    "Cloud Infrastructure",
    "Artificial Intelligence",
    "Developer Tools",
    "Security",
    "Domain and Hosting",
    "Communication",
    "Other",
];

const BILLING_CYCLES = ["Monthly", "Quarterly", "Half-Yearly", "Yearly"];
const SUBSCRIPTION_STATUSES = ["Active", "Expired", "Cancelled"];

const ALLOWED_FIELDS = [
    "subscription_name",
    "service_provider",
    "subscription_category",
    "subscription_cost",
    "billing_cycle",
    "subscription_start_date",
    "next_renewal_date",
    "total_licenses",
    "used_licenses",
    "subscription_status",
    "auto_renewal",
    "notes",
];

const REQUIRED_FIELDS = [
    "subscription_name",
    "service_provider",
    "subscription_category",
    "subscription_cost",
    "billing_cycle",
    "subscription_start_date",
    "next_renewal_date",
    "total_licenses",
    "used_licenses",
];

const pickFields = (payload) => {
    if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
        ApiError.badRequest("Subscription payload must be an object");
    }

    const fields = {};

    for (const field of ALLOWED_FIELDS) {
        if (payload[field] !== undefined) {
            fields[field] = payload[field];
        }
    }

    return fields;
};

const requireFields = (fields) => {
    for (const field of REQUIRED_FIELDS) {
        if (fields[field] === undefined || fields[field] === null || String(fields[field]).trim() === "") {
            ApiError.badRequest(`${field} is required`);
        }
    }
};

const validateCategory = (category) => {
    if (category !== undefined && !SUBSCRIPTION_CATEGORIES.includes(category)) {
        ApiError.badRequest(`subscription_category must be one of: ${SUBSCRIPTION_CATEGORIES.join(", ")}`);
    }
};

const validateBillingCycle = (cycle) => {
    if (cycle !== undefined && !BILLING_CYCLES.includes(cycle)) {
        ApiError.badRequest(`billing_cycle must be one of: ${BILLING_CYCLES.join(", ")}`);
    }
};

const validateStatus = (status) => {
    if (status !== undefined && !SUBSCRIPTION_STATUSES.includes(status)) {
        ApiError.badRequest(`subscription_status must be one of: ${SUBSCRIPTION_STATUSES.join(", ")}`);
    }
};

const validateCost = (cost) => {
    if (cost === undefined) {
        return;
    }

    const amount = Number(cost);

    if (Number.isNaN(amount) || amount <= 0) {
        ApiError.badRequest("subscription_cost must be greater than zero");
    }
};

const validateLicenses = (total, used) => {
    if (total !== undefined) {
        const totalCount = Number(total);

        if (!Number.isInteger(totalCount) || totalCount <= 0) {
            ApiError.badRequest("total_licenses must be an integer greater than zero");
        }
    }

    if (used !== undefined) {
        const usedCount = Number(used);

        if (!Number.isInteger(usedCount) || usedCount < 0) {
            ApiError.badRequest("used_licenses must be an integer of zero or more");
        }
    }

    if (total !== undefined && used !== undefined && Number(used) > Number(total)) {
        ApiError.badRequest("used_licenses cannot exceed total_licenses");
    }
};

const validateDates = (startDate, renewalDate) => {
    if (!startDate || !renewalDate) {
        return;
    }

    const start = new Date(startDate);
    const renewal = new Date(renewalDate);

    if (Number.isNaN(start.getTime()) || Number.isNaN(renewal.getTime())) {
        ApiError.badRequest("subscription_start_date and next_renewal_date must be valid dates");
    }

    if (renewal < start) {
        ApiError.badRequest("next_renewal_date cannot be earlier than subscription_start_date");
    }
};

const addCalendarMonths = (dateValue, months) => {
    const source = new Date(dateValue);
    const year = source.getUTCFullYear();
    const month = source.getUTCMonth();
    const day = source.getUTCDate();

    const cursor = new Date(Date.UTC(year, month + months, 1));
    const lastDay = new Date(Date.UTC(cursor.getUTCFullYear(), cursor.getUTCMonth() + 1, 0)).getUTCDate();
    const safeDay = Math.min(day, lastDay);
    const next = new Date(Date.UTC(cursor.getUTCFullYear(), cursor.getUTCMonth(), safeDay));

    const yyyy = next.getUTCFullYear();
    const mm = String(next.getUTCMonth() + 1).padStart(2, "0");
    const dd = String(next.getUTCDate()).padStart(2, "0");

    return `${yyyy}-${mm}-${dd}`;
};

const nextRenewalFromCycle = (currentRenewal, billingCycle) => {
    if (billingCycle === "Monthly") {
        return addCalendarMonths(currentRenewal, 1);
    }

    if (billingCycle === "Quarterly") {
        return addCalendarMonths(currentRenewal, 3);
    }

    if (billingCycle === "Half-Yearly") {
        return addCalendarMonths(currentRenewal, 6);
    }

    return addCalendarMonths(currentRenewal, 12);
};

const withUtilization = (subscription) => {
    const total = Number(subscription.total_licenses);
    const used = Number(subscription.used_licenses);
    const license_utilization = total > 0 ? (used / total) * 100 : 0;

    return {
        ...subscription,
        unused_licenses: total - used,
        license_utilization,
    };
};

const createSubscription = async (payload) => {
    const fields = pickFields(payload);
    requireFields(fields);
    validateCategory(fields.subscription_category);
    validateBillingCycle(fields.billing_cycle);
    validateStatus(fields.subscription_status);
    validateCost(fields.subscription_cost);
    validateLicenses(fields.total_licenses, fields.used_licenses);
    validateDates(fields.subscription_start_date, fields.next_renewal_date);

    if (fields.subscription_status === undefined) {
        fields.subscription_status = "Active";
    }

    const [created] = await db.insert(subscriptionsTable).values({
        ...fields,
        updated_at: new Date(),
    }).returning();

    return withUtilization(created);
};

const getSubscriptions = async (query = {}) => {
    const filters = [];

    if (query.status) {
        filters.push(eq(subscriptionsTable.subscription_status, query.status));
    }

    if (query.billing_cycle) {
        filters.push(eq(subscriptionsTable.billing_cycle, query.billing_cycle));
    }

    if (query.category) {
        filters.push(eq(subscriptionsTable.subscription_category, query.category));
    }

    let statement = db.select().from(subscriptionsTable);

    if (filters.length > 0) {
        statement = statement.where(and(...filters));
    }

    const rows = await statement;
    return rows.map(withUtilization);
};

const getSubscriptionById = async (id) => {
    const numericId = Number(id);

    if (!Number.isInteger(numericId) || String(numericId) !== String(id)) {
        ApiError.badRequest("Invalid subscription id");
    }

    const [subscription] = await db
        .select()
        .from(subscriptionsTable)
        .where(eq(subscriptionsTable.id, numericId));

    if (!subscription) {
        ApiError.notfound(`Subscription ${id} was not found`);
    }

    return withUtilization(subscription);
};

const updateSubscription = async (id, payload) => {
    const existing = await getSubscriptionById(id);
    const fields = pickFields(payload);

    if (Object.keys(fields).length === 0) {
        ApiError.badRequest("No valid fields provided to update");
    }

    validateCategory(fields.subscription_category);
    validateBillingCycle(fields.billing_cycle);
    validateStatus(fields.subscription_status);
    validateCost(fields.subscription_cost);
    validateLicenses(
        fields.total_licenses ?? existing.total_licenses,
        fields.used_licenses ?? existing.used_licenses
    );
    validateDates(
        fields.subscription_start_date ?? existing.subscription_start_date,
        fields.next_renewal_date ?? existing.next_renewal_date
    );

    const [updated] = await db
        .update(subscriptionsTable)
        .set({
            ...fields,
            updated_at: new Date(),
        })
        .where(eq(subscriptionsTable.id, existing.id))
        .returning();

    return withUtilization(updated);
};

const renewSubscription = async (id) => {
    const existing = await getSubscriptionById(id);

    if (existing.subscription_status !== "Active") {
        ApiError.badRequest("Only active subscriptions can be renewed");
    }

    const next_renewal_date = nextRenewalFromCycle(
        existing.next_renewal_date,
        existing.billing_cycle
    );

    const [updated] = await db
        .update(subscriptionsTable)
        .set({
            next_renewal_date,
            updated_at: new Date(),
        })
        .where(eq(subscriptionsTable.id, existing.id))
        .returning();

    return withUtilization(updated);
};

export {
    createSubscription,
    getSubscriptions,
    getSubscriptionById,
    updateSubscription,
    renewSubscription,
};
