import { Router } from "express";
import employeesController from "./../controllers/employees.controller.js";

const employeesRouter = Router();

employeesRouter.post("/", employeesController.handleCreateEmployee.bind(employeesController));

employeesRouter.get("/", employeesController.handleGetEmployees.bind(employeesController));
employeesRouter.get("/:employee_id", employeesController.handleGetEmployeeById.bind(employeesController));
employeesRouter.patch("/:employee_id", employeesController.handleUpdateEmployee.bind(employeesController));   

export default employeesRouter;