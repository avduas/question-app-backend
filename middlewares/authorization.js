const db = require('../config/db');
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");

async function login(req, res) {
    try {
        const { user, password } = req.body;

        if (!user || !password) {
            return res.status(400).json({
                error: "Username or password is required",
            });
        }

        const dbUser = await db.oneOrNone(
            `
            SELECT owner_id, password
            FROM pool.users
            WHERE user_name = $1
            `,
            [user]
        );

        if (!dbUser) {
            return res.status(401).json({ error: "Invalid credentials" });
        }

        const isValid = await bcrypt.compare(password, dbUser.password);
        if (!isValid) {
            return res.status(401).json({ error: "Invalid credentials" });
        }

        const token = jwt.sign(
            { owner_id: dbUser.owner_id },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN }
        );

        res.json({
            token,
            owner_id: dbUser.owner_id,
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Server error" });
    }
}



async function register(req, res) {
    try {
        const { user, password } = req.body;

        if (!user || !password) {
            return res.status(400).json({
                error: "Username and password are required",
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const result = await db.one(
            `
            INSERT INTO pool.users (user_name, password)
            VALUES ($1, $2)
            RETURNING owner_id
            `,
            [user, hashedPassword]
        );

        const token = jwt.sign(
            { owner_id: result.owner_id },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN }
        );

        return res.status(201).json({
            owner_id: result.owner_id,
            token
        });

    } catch (err) {
        if (err.code === "23505") {
            return res.status(409).json({
                error: "User already exists",
            });
        }

        console.error(err);
        res.status(500).json({ error: "Server error" });
    }
}

module.exports = {login, register}