import { pgTable, serial, varchar, timestamp, pgEnum, date, decimal, integer, text, index, boolean } from "drizzle-orm/pg-core";

export const employmentStatusEnum = pgEnum("employment_status", [
    "Active",
    "Inactive",
  ]);

export const assetCategoryEnum = pgEnum("asset_category", [
    "Laptop",
    "Desktop",
    "Mobile Phone",
    "Monitor",
    "Networking Equipment",
    "Accessories",
    "Other",
]);

export const assetStatusEnum = pgEnum("asset_status", [
    "Available",
    "Assigned",
    "Under Maintenance",
    "Retired",
]);

export const subscriptionCategoryEnum = pgEnum("subscription_category", [
    "Productivity Software",
    "Cloud Infrastructure",
    "Artificial Intelligence",
    "Developer Tools",
    "Security",
    "Domain and Hosting",
    "Communication",
    "Other",
]);

export const billingCycleEnum = pgEnum("billing_cycle", [
    "Monthly",
    "Quarterly",
    "Half-Yearly",
    "Yearly",
]);

export const subscriptionStatusEnum = pgEnum("subscription_status", [
    "Active",
    "Expired",
    "Cancelled",
]);

export const employeesTable = pgTable('employees', {
    id: serial('id').primaryKey(),
    employee_id: varchar('employee_id', { length: 255 }).notNull().unique(),
    employee_name: varchar('employee_name', { length: 255 }).notNull(),
    email: varchar('email', { length: 255 }).notNull().unique(),
    department: varchar('department', { length: 255 }).notNull(),
    employment_status: employmentStatusEnum('employment_status').default('Active').notNull(),
    created_at: timestamp('created_at').notNull().defaultNow(),
    updated_at: timestamp('updated_at').$onUpdate(() => new Date()).notNull(),
});

export const assetsTable = pgTable('assets', {
    id: serial('id').primaryKey(),
    asset_code: varchar('asset_code', { length: 255 }).notNull().unique(),
    asset_name: varchar('asset_name', { length: 255 }).notNull(),
    asset_category: assetCategoryEnum('asset_category').notNull(),
    brand: varchar('brand', { length: 255 }).notNull(),
    model: varchar('model', { length: 255 }).notNull(),
    serial_number: varchar('serial_number', { length: 255 }).notNull(),
    purchase_date: date('purchase_date').notNull(),
    purchase_price: decimal('purchase_price', { precision: 12, scale: 2 }).notNull(),
    warranty_expiry_date: date('warranty_expiry_date').notNull(),
    asset_status: assetStatusEnum('asset_status').default('Available').notNull(),
    assigned_employee_id: integer('assigned_employee_id').references(() => employeesTable.id),
    notes: text('notes'),
    created_at: timestamp('created_at').notNull().defaultNow(),
    updated_at: timestamp('updated_at').notNull().defaultNow().$onUpdate(() => new Date()),
}, (table) => ([
    index('assets_category_idx').on(table.asset_category),
    index('assets_status_idx').on(table.asset_status),
    index('assets_assigned_employee_idx').on(table.assigned_employee_id),
]));

export const subscriptionsTable = pgTable('subscriptions', {
    id: serial('id').primaryKey(),
    subscription_name: varchar('subscription_name', { length: 255 }).notNull(),
    service_provider: varchar('service_provider', { length: 255 }).notNull(),
    subscription_category: subscriptionCategoryEnum('subscription_category').notNull(),
    subscription_cost: decimal('subscription_cost', { precision: 12, scale: 2 }).notNull(),
    billing_cycle: billingCycleEnum('billing_cycle').notNull(),
    subscription_start_date: date('subscription_start_date').notNull(),
    next_renewal_date: date('next_renewal_date').notNull(),
    total_licenses: integer('total_licenses').notNull(),
    used_licenses: integer('used_licenses').notNull(),
    subscription_status: subscriptionStatusEnum('subscription_status').default('Active').notNull(),
    auto_renewal: boolean('auto_renewal').default(false).notNull(),
    notes: text('notes'),
    created_at: timestamp('created_at').notNull().defaultNow(),
    updated_at: timestamp('updated_at').notNull().defaultNow().$onUpdate(() => new Date()),
}, (table) => ([
    index('subscriptions_status_idx').on(table.subscription_status),
    index('subscriptions_billing_cycle_idx').on(table.billing_cycle),
    index('subscriptions_category_idx').on(table.subscription_category),
    index('subscriptions_next_renewal_idx').on(table.next_renewal_date),
]));
