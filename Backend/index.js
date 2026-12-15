import "dotenv/config";
import express from "express";

const PORT = process.env.PORT || 5000;

console.log(process.env.DATABASE_URL);

const app = express();
app.use(express.json());


//Routes
// 1. Root Route
app.get("/", (req, res) => {
    return res.status(200).json({
        message: "PayAssured API is running"
    });
});




app.listen(PORT, () => {
    console.log(`Server is listening on PORT ${PORT}`);
});