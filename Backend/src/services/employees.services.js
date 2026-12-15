import { db } from "./../db/database.js";
import { employeesTable } from "./../db/schema.js";
import { eq } from "drizzle-orm";
import ApiError from "./../utils/Api-error.js";

const createEmployee = async (payload) => {
    const { employee_id } = payload;

    const existingEmployee = await db.select().from(employeesTable).where(eq(employeesTable.employee_id, employee_id));

    if(existingEmployee.length > 0) {
        ApiError.conflict(`Employee with the employee_id ${employee_id} already exists`);
    }

    const [newEmployee] = await db.insert(employeesTable).values(payload).returning();
    return newEmployee;
}

const getEmployees = async () => {
    const employees = await db.select().from(employeesTable);

    return employees;
}

const getEmployeeById = async (employee_id) => {
    const [employee] = await db.select().from(employeesTable).where(eq(employeesTable.employee_id, employee_id));

    return employee;
}

const updateEmployee = async (id, payload) => {
    const [updatedEmployee] = await db.update(employeesTable).set(payload).where(eq(employeesTable.id, id)).returning();

    return updatedEmployee;
}   


export { createEmployee, getEmployees, getEmployeeById, updateEmployee };