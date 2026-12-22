
require("dotenv").config();

const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { PrismaClient } = require("@prisma/client");

const app = express();
const prisma = new PrismaClient();

app.use(express.json());

const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET || JWT_SECRET.length < 32) {
    throw new Error("Configure a strong JWT_SECRET in .env");
}

const publicFields = {
    id: true,
    name: true,
    email: true,
    age: true,
    role: true,
    createdAt: true
};

// Home route
app.get("/", (req, res) => {
    res.send("User Authentication API is running!");
});

// User registration
app.post("/register", async (req, res) => {
    try {
        const { name, email, age, password } = req.body;

        if (
            typeof name !== "string" || !name.trim() ||
            typeof email !== "string" ||
            !Number.isInteger(age) || age < 0 ||
            typeof password !== "string"
        ) {
            return res.status(400).json({
                message: "All fields are required and must be valid"
            });
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return res.status(400).json({
                message: "Invalid email address"
            });
        }

        if (password.length < 8 ||
            Buffer.byteLength(password, "utf8") > 72) {
            return res.status(400).json({
                message: "Password must have at least 8 characters and at most 72 bytes"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const user = await prisma.user.create({
            data: {
                name: name.trim(),
                email: email.trim().toLowerCase(),
                age,
                password: hashedPassword,
                role: "USER"
            },
            select: publicFields
        });

        res.status(201).json({
            message: "User registered successfully",
            user
        });

    } catch (error) {
        if (error.code === "P2002") {
            return res.status(409).json({
                message: "Email already exists"
            });
        }

        res.status(500).json({
            message: "Registration failed"
        });
    }
});

// User login
app.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (typeof email !== "string" ||
            typeof password !== "string") {
            return res.status(400).json({
                message: "Email and password are required"
            });
        }

        const user = await prisma.user.findUnique({
            where: {
                email: email.trim().toLowerCase()
            }
        });

        if (!user ||
            Buffer.byteLength(password, "utf8") > 72 ||
            !(await bcrypt.compare(password, user.password))) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const token = jwt.sign(
            { id: user.id },
            JWT_SECRET,
            {
                algorithm: "HS256",
                expiresIn: process.env.JWT_EXPIRES_IN || "1h"
            }
        );

        res.status(200).json({
            message: "Login successful",
            token,
            role: user.role
        });

    } catch (error) {
        res.status(500).json({
            message: "Login failed"
        });
    }
});

// JWT authentication middleware
async function authenticate(req, res, next) {
    const header = req.headers.authorization || "";

    if (!header.startsWith("Bearer ")) {
        return res.status(401).json({
            message: "Access token required"
        });
    }

    let decoded;

    try {
        decoded = jwt.verify(
            header.slice(7),
            JWT_SECRET,
            { algorithms: ["HS256"] }
        );
    } catch (error) {
        return res.status(401).json({
            message: "Invalid or expired token"
        });
    }

    try {
        const user = await prisma.user.findUnique({
            where: { id: decoded.id },
            select: publicFields
        });

        if (!user) {
            return res.status(401).json({
                message: "User not found"
            });
        }

        req.user = user;
        next();

    } catch (error) {
        res.status(500).json({
            message: "Authentication failed"
        });
    }
}

// Role-based authorization
function authorize(...roles) {
    return (req, res, next) => {
        if (!roles.includes(req.user.role)) {
            return res.status(403).json({
                message: "Access denied"
            });
        }

        next();
    };
}

// Protected profile route
app.get("/profile", authenticate, (req, res) => {
    res.status(200).json({
        message: "Profile accessed successfully",
        user: req.user
    });
});

// Admin route
app.get(
    "/admin",
    authenticate,
    authorize("ADMIN", "OWNER"),
    (req, res) => {
        res.status(200).json({
            message: "Welcome to Admin Dashboard"
        });
    }
);

// Owner route
app.get(
    "/owner",
    authenticate,
    authorize("OWNER"),
    (req, res) => {
        res.status(200).json({
            message: "Welcome to Owner Dashboard"
        });
    }
);

// Retrieve all users - Admin and Owner only
app.get(
    "/users",
    authenticate,
    authorize("ADMIN", "OWNER"),
    async (req, res) => {
        try {
            const users = await prisma.user.findMany({
                select: publicFields
            });

            res.status(200).json(users);

        } catch (error) {
            res.status(500).json({
                message: "Failed to retrieve users"
            });
        }
    }
);

// Invalid routes
app.use((req, res) => {
    res.status(404).json({
        message: "Route not found"
    });
});

// Start server
async function startServer() {
    try {
        await prisma.$connect();

        console.log("MySQL database connected successfully!");

        app.listen(PORT, "127.0.0.1", () => {
            console.log(
                `Server running at http://localhost:${PORT}`
            );
        });

    } catch (error) {
        console.error("Database connection failed:", error.code);
        process.exit(1);
    }
}

startServer();
