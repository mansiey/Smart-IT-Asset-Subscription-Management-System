import ApiError from "../utils/Api-error.js";
import { createEmployee, getEmployees, getEmployeeById, updateEmployee } from "./../services/employees.services.js";

class EmployeesController {
    async handleCreateEmployee(req, res) {
        try {
            const newEmployee = await createEmployee(req.body);

            return APIResponses.created(res,
                "Employee created successfully!",
                newEmployee);

        } catch (error) {
            console.error("Error creating new employee:", error.message);

            return ApiError.internal("Internal server error");
        }
    }
}

export default EmployeesController;