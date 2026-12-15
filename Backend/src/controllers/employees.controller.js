import { createEmployee, getEmployees, getEmployeeById, updateEmployee } from "./../services/employees.services.js";
import APIResponses from "./../utils/Api-response.js";



class EmployeesController {
    async handleCreateEmployee(req, res, next) {
        try {
            const newEmployee = await createEmployee(req.body);

            return APIResponses.created(
                res,
                "Employee created successfully",
                newEmployee
            );

        } catch (error) {
            return next(error);
        }
    }


    async handleGetEmployees(req, res, next) {
        try {
            const { department } = req.query;
            const employees = await getEmployees(department);

            return APIResponses.ok(
                res,
                "Employees retrieved successfully",
                employees
            );

        } catch (error) {
            return next(error);
        }
    }


    async handleGetEmployeeById(req, res, next) {
        try {
            const { employee_id } = req.params;

            const employee = await getEmployeeById(employee_id);

            return APIResponses.ok(
                res,
                "Employee retrieved successfully",
                employee
            );

        } catch (error) {
            return next(error);
        }
    }


    async handleUpdateEmployee(req, res, next) {
        try {
            const { employee_id } = req.params;

            const updatedEmployee = await updateEmployee(
                employee_id,
                req.body
            );

            return APIResponses.ok(
                res,
                "Employee updated successfully",
                updatedEmployee
            );

        } catch (error) {
            return next(error);
        }
    }

}


export default new EmployeesController();