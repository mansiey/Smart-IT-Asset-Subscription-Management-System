import { db } from "./../db/database.js";
import { employeesTable } from "./../db/schema.js";
import { eq, ilike } from "drizzle-orm";
import ApiError from "./../utils/Api-error.js";

const ALLOWED_FIELDS = [
    "employee_id",
    "employee_name",
    "email",
    "department",
    "employment_status",
];

const REQUIRED_FIELDS = [
    "employee_id",
    "employee_name",
    "email",
    "department",
];

const pickEmployeeFields = (payload) => {
    if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
        ApiError.badRequest("Employee payload must be an object");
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
        if (!fields[field] || String(fields[field]).trim() === "") {
            ApiError.badRequest(`${field} is required`);
        }
    }
};

const validateStatus = (status) => {
    if (status !== undefined && status !== "Active" && status !== "Inactive") {
        ApiError.badRequest("employment_status must be Active or Inactive");
    }
};

const findByEmployeeId = async (employee_id) => {
    const [employee] = await db
        .select()
        .from(employeesTable)
        .where(eq(employeesTable.employee_id, employee_id));

    return employee;
};

const findByEmail = async (email) => {
    const [employee] = await db
        .select()
        .from(employeesTable)
        .where(eq(employeesTable.email, email));

    return employee;
};

const createEmployee = async (payload) => {
    const fields = pickEmployeeFields(payload);
    requireFields(fields);
    validateStatus(fields.employment_status);

    if (await findByEmployeeId(fields.employee_id)) {
        ApiError.conflict(`Employee with the employee_id ${fields.employee_id} already exists`);
    }

    if (await findByEmail(fields.email)) {
        ApiError.conflict(`Employee with the email ${fields.email} already exists`);
    }

    const [newEmployee] = await db.insert(employeesTable).values({
        ...fields,
        updated_at: new Date(),
    }).returning();

    return newEmployee;
};

const getEmployees = async (department) => {
    if (department) {
        return db
            .select()
            .from(employeesTable)
            .where(ilike(employeesTable.department, department));
    }

    return db.select().from(employeesTable);
};

const getEmployeeById = async (employee_id) => {
    const employee = await findByEmployeeId(employee_id);

    if (!employee) {
        ApiError.notfound(`Employee with ID ${employee_id} was not found`);
    }

    return employee;
};

const updateEmployee = async (employee_id, payload) => {
    const existingEmployee = await getEmployeeById(employee_id);
    const fields = pickEmployeeFields(payload);

    if (Object.keys(fields).length === 0) {
        ApiError.badRequest("No valid fields provided to update");
    }

    validateStatus(fields.employment_status);

    if (fields.employee_id && fields.employee_id !== existingEmployee.employee_id) {
        if (await findByEmployeeId(fields.employee_id)) {
            ApiError.conflict(`Employee ID ${fields.employee_id} already exists`);
        }
    }

    if (fields.email && fields.email !== existingEmployee.email) {
        if (await findByEmail(fields.email)) {
            ApiError.conflict(`Employee with the email ${fields.email} already exists`);
        }
    }

    const [updatedEmployee] = await db
        .update(employeesTable)
        .set({
            ...fields,
            updated_at: new Date(),
        })
        .where(eq(employeesTable.employee_id, employee_id))
        .returning();

    return updatedEmployee;
};

export {
    createEmployee,
    getEmployees,
    getEmployeeById,
    updateEmployee
};
