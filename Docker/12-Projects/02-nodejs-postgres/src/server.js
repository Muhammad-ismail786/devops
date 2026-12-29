const express = require("express");
const { Pool } = require("pg");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// PostgreSQL connection
const db = new Pool({
    host: process.env.DB_HOST || "localhost",
    port: process.env.DB_PORT || 5432,
    user: process.env.DB_USER || "postgres",
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME || "appdb"
});

// Health endpoint
app.get("/health", async (req, res) => {
    try {
        await db.query("SELECT 1");

        res.status(200).json({
            status: "healthy",
            database: "connected"
        });
    } catch (error) {
        res.status(503).json({
            status: "unhealthy",
            database: "disconnected"
        });
    }
});

// Home endpoint
app.get("/", (req, res) => {
    res.json({
        message: "Node.js API with PostgreSQL",
        status: "running"
    });
});

// Get users
app.get("/users", async (req, res) => {
    try {
        const result = await db.query(
            "SELECT id, name, email FROM users ORDER BY id"
        );

        res.json(result.rows);
    } catch (error) {
        console.error("Database error:", error.message);
        res.status(500).json({
            error: "Failed to fetch users"
        });
    }
});

// Start server
app.listen(PORT, "0.0.0.0", () => {
    console.log(`API running on port ${PORT}`);
});
