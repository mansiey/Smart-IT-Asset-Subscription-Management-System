import { db } from "./../db/database.js";
import { assetsTable, subscriptionsTable } from "./../db/schema.js";

const IST = "Asia/Kolkata";

const todayInIST = () => {
    return new Intl.DateTimeFormat("en-CA", {
        timeZone: IST,
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    }).format(new Date());
};

const addDaysToDateString = (dateString, days) => {
    const [year, month, day] = dateString.split("-").map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));
    date.setUTCDate(date.getUTCDate() + days);

    const yyyy = date.getUTCFullYear();
    const mm = String(date.getUTCMonth() + 1).padStart(2, "0");
    const dd = String(date.getUTCDate()).padStart(2, "0");

    return `${yyyy}-${mm}-${dd}`;
};

const isWithinNextDays = (value, start, end) => {
    if (!value) {
        return false;
    }

    const date = String(value).slice(0, 10);
    return date >= start && date <= end;
};

const monthlyEquivalent = (cost, billingCycle) => {
    const amount = Number(cost) || 0;

    if (billingCycle === "Monthly") {
        return amount;
    }

    if (billingCycle === "Quarterly") {
        return amount / 3;
    }

    if (billingCycle === "Half-Yearly") {
        return amount / 6;
    }

    return amount / 12;
};

const annualEquivalent = (cost, billingCycle) => {
    const amount = Number(cost) || 0;

    if (billingCycle === "Monthly") {
        return amount * 12;
    }

    if (billingCycle === "Quarterly") {
        return amount * 4;
    }

    if (billingCycle === "Half-Yearly") {
        return amount * 2;
    }

    return amount;
};

const unusedLicenseMonthlyCost = (subscription) => {
    const total = Number(subscription.total_licenses) || 0;
    const used = Number(subscription.used_licenses) || 0;

    if (total <= 0) {
        return 0;
    }

    const unused = Math.max(total - used, 0);
    return monthlyEquivalent(subscription.subscription_cost, subscription.billing_cycle) * (unused / total);
};

const getSummary = async () => {
    const [assets, subscriptions] = await Promise.all([
        db.select().from(assetsTable),
        db.select().from(subscriptionsTable),
    ]);

    const today = todayInIST();
    const in30Days = addDaysToDateString(today, 30);
    const activeSubscriptions = subscriptions.filter((item) => item.subscription_status === "Active");

    const assignedAssets = assets.filter((item) => item.asset_status === "Assigned").length;
    const availableAssets = assets.filter((item) => item.asset_status === "Available").length;
    const maintenanceAssets = assets.filter((item) => item.asset_status === "Under Maintenance").length;
    const totalPurchaseValue = assets.reduce((sum, item) => sum + (Number(item.purchase_price) || 0), 0);

    const monthlyExpenses = activeSubscriptions.reduce(
        (sum, item) => sum + monthlyEquivalent(item.subscription_cost, item.billing_cycle),
        0
    );
    const annualExpenses = activeSubscriptions.reduce(
        (sum, item) => sum + annualEquivalent(item.subscription_cost, item.billing_cycle),
        0
    );

    const renewingSoon = activeSubscriptions.filter((item) =>
        isWithinNextDays(item.next_renewal_date, today, in30Days)
    );
    const warrantyExpiring = assets.filter(
        (item) =>
            item.asset_status !== "Retired" &&
            isWithinNextDays(item.warranty_expiry_date, today, in30Days)
    );

    const unusedLicenses = activeSubscriptions.reduce((sum, item) => {
        const total = Number(item.total_licenses) || 0;
        const used = Number(item.used_licenses) || 0;
        return sum + Math.max(total - used, 0);
    }, 0);

    const unusedLicenseCost = activeSubscriptions.reduce(
        (sum, item) => sum + unusedLicenseMonthlyCost(item),
        0
    );

    return {
        timezone: IST,
        as_of_date: today,
        window_end_date: in30Days,
        total_it_assets: assets.length,
        assigned_assets: assignedAssets,
        available_assets: availableAssets,
        assets_under_maintenance: maintenanceAssets,
        total_it_asset_purchase_value: totalPurchaseValue,
        active_software_subscriptions: activeSubscriptions.length,
        estimated_monthly_subscription_expenses: monthlyExpenses,
        estimated_annual_subscription_expenses: annualExpenses,
        subscriptions_renewing_within_30_days: renewingSoon.length,
        assets_with_warranty_expiring_within_30_days: warrantyExpiring.length,
        total_unused_software_licenses: unusedLicenses,
        estimated_monthly_unused_license_cost: unusedLicenseCost,
    };
};

const getExpenses = async () => {
    const [assets, subscriptions] = await Promise.all([
        db.select().from(assetsTable),
        db.select().from(subscriptionsTable),
    ]);

    const activeSubscriptions = subscriptions.filter((item) => item.subscription_status === "Active");

    const addAmount = (map, key, amount) => {
        map[key] = (map[key] || 0) + amount;
    };

    const expensesByCategory = {};
    const expensesByProvider = {};
    const assetsByCategory = {};
    const assetsByStatus = {};

    for (const item of activeSubscriptions) {
        const monthly = monthlyEquivalent(item.subscription_cost, item.billing_cycle);
        addAmount(expensesByCategory, item.subscription_category, monthly);
        addAmount(expensesByProvider, item.service_provider, monthly);
    }

    for (const item of assets) {
        addAmount(assetsByCategory, item.asset_category, 1);
        addAmount(assetsByStatus, item.asset_status, 1);
    }

    const licenseUtilization = activeSubscriptions.map((item) => {
        const total = Number(item.total_licenses) || 0;
        const used = Number(item.used_licenses) || 0;
        const utilization = total > 0 ? (used / total) * 100 : 0;

        return {
            id: item.id,
            subscription_name: item.subscription_name,
            total_licenses: total,
            used_licenses: used,
            unused_licenses: Math.max(total - used, 0),
            license_utilization: utilization,
            below_50_percent: utilization < 50,
        };
    });

    const toList = (map, nameKey, valueKey) =>
        Object.entries(map).map(([name, value]) => ({
            [nameKey]: name,
            [valueKey]: value,
        }));

    return {
        subscription_expenses_by_category: toList(expensesByCategory, "category", "monthly_equivalent"),
        monthly_equivalent_expenses_by_provider: toList(expensesByProvider, "service_provider", "monthly_equivalent"),
        it_asset_distribution_by_category: toList(assetsByCategory, "category", "count"),
        it_asset_distribution_by_status: toList(assetsByStatus, "status", "count"),
        software_license_utilization: licenseUtilization,
    };
};

const getUpcomingRenewals = async () => {
    const [assets, subscriptions] = await Promise.all([
        db.select().from(assetsTable),
        db.select().from(subscriptionsTable),
    ]);

    const today = todayInIST();
    const in30Days = addDaysToDateString(today, 30);

    const upcoming_renewals = subscriptions
        .filter(
            (item) =>
                item.subscription_status === "Active" &&
                isWithinNextDays(item.next_renewal_date, today, in30Days)
        )
        .map((item) => ({
            id: item.id,
            subscription_name: item.subscription_name,
            service_provider: item.service_provider,
            billing_cycle: item.billing_cycle,
            subscription_cost: Number(item.subscription_cost) || 0,
            next_renewal_date: item.next_renewal_date,
        }));

    const warranty_expiry = assets
        .filter(
            (item) =>
                item.asset_status !== "Retired" &&
                isWithinNextDays(item.warranty_expiry_date, today, in30Days)
        )
        .map((item) => ({
            id: item.id,
            asset_code: item.asset_code,
            asset_name: item.asset_name,
            asset_status: item.asset_status,
            warranty_expiry_date: item.warranty_expiry_date,
        }));

    return {
        timezone: IST,
        as_of_date: today,
        window_end_date: in30Days,
        upcoming_renewals,
        warranty_expiry,
    };
};

export { getSummary, getExpenses, getUpcomingRenewals };
