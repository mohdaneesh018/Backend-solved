import express, { json } from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./src/config/db.js";
import User from "./src/models/user.js";

dotenv.config();
connectDB();

const app = express();

const PORT = process.env.PORT || 5000;


app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
    res.send("Server Running");
});


// Register  

app.post("/register", async (req, res) => {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
        return res.status(400).json({
            message: "All fields are required"
        });
    }

    const userExist = await User.findOne({ email });

    if (userExist) {
        return res.status(400).json({
            message: "User Already Exists"
        });
    }

    await User.create({
        name,
        email,
        password
    });

    res.status(201).json({
        message: "User Registered Successfully"
    });
});



// Login
app.post("/login", async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({
            message: "All fields are required"
        });
    };

    const userExist = await User.findOne({ email });

    if (!userExist) {
        return res.status(400).json({
            message: "USer not found"
        });
    };

    if (userExist.password !== password) {
        return res.status(400).json({
            message: "Invalid Credentials"
        });
    };

    res.status(200).json({
        message: "User Login Successfully"
    });
});


app.listen(PORT, () => {
    console.log(`Server Running on Port ${PORT}`);
})