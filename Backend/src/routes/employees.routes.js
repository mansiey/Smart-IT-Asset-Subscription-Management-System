import { Router } from "express";
import EmployeesController from "./../controllers/employees.controller.js";

const employeesController = new EmployeesController();

const employeesRouter = Router();

employeesRouter.post("/", employeesController.handleCreateEmployee.bind(employeesController));

export default employeesRouter;