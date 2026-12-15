import { pgTable, serial, varchar, timestamp, pgEnum } from "drizzle-orm/pg-core";

export const employmentStatusEnum = pgEnum("employment_status", [
    "Active",
    "Inactive",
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
})