import "dotenv/config";
import express from "express";
import employeesRouter from "./src/routes/employees.routes.js";
import assetsRouter from "./src/routes/assets.routes.js";
import subscriptionRouter from "./src/routes/subscription.routes.js";
import dashboardRouter from "./src/routes/dashboard.routes.js";
import errorMiddleware from "./src/middlewares/errors.middlewares.js";
import ApiError from "./src/utils/Api-error.js";
// import { pool, db } from "./src/db/database.js";    => connection check done

const PORT = process.env.PORT || 5000;
// console.log(process.env.DATABASE_URL);          => loading the env var check

const app = express();

//middlewares
app.use(express.json());
app.use("/employees", employeesRouter);
app.use("/assets", assetsRouter);
app.use("/subscriptions", subscriptionRouter);
app.use("/dashboard", dashboardRouter);


//Routes
// 1. Root Route
app.get("/", (req, res) => {
    return res.status(200).json({
        message: "PayAssured API is running"
    });
});

app.use((req, res, next) => next(new ApiError(404, "Route not found")));
app.use(errorMiddleware);


//DB connection working
// pool.query("SELECT NOW()")
// .then((result) => {
//     console.log("Database connection successful", result.rows[0]);
// })
// .catch((err) => {
//     console.error("Error connecting to the database", err);
// });


app.listen(PORT, () => {
    console.log(`Server is listening on PORT ${PORT}`);
});