import express, { json } from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./src/config/db.js";
import User from "./src/models/user.js";
import jwt from "jsonwebtoken";
import auth from "./src/middleware/auth.js";
import bcrypt from "bcrypt";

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

    const hashedPassword = await bcrypt.hash(password, 10);

    await User.create({
        name,
        email,
        password: hashedPassword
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
            message: "User not found"
        });
    };

    const comparedPassword = await bcrypt.compare(password, userExist.password);

    if (!comparedPassword) {
        return res.status(400).json({
            message: "Invalid Credentials"
        });
    };

    const token = jwt.sign(
        { id: userExist._id },
        process.env.JWT_SECRET
    );

    res.status(200).json({
        message: "User Login Successfully",
        token
    });
});




// Profile
app.get("/profile", auth, async (req, res) => {

    const user = await User.findById(req.user.id).select("-password");

    res.status(200).json({
        message: "Welcome to the Profile",
        user
    });
});




// Update Profile
app.put("/profile", auth, async (req, res) => {
    const { name, email } = req.body;

    const user = await User.findByIdAndUpdate(
        req.user.id,
        { name, email },
        { new: true }
    ).select("-password");
    return res.status(200).json({
        message: "Profile Updated Successfully",
        user
    });
});




// Delete Profile
app.delete("/profile", auth, async (req, res) => {
    const user = await User.findByIdAndDelete(req.user.id);
    return res.status(200).json({
        message: "Profile Deleted Successfully",
        user
    });
});


app.listen(PORT, () => {
    console.log(`Server Running on Port ${PORT}`);
})