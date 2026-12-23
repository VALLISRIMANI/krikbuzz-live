const pool = require("../config/db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { z } = require("zod");

// Signup validation
const signupSchema = z.object({
    name: z.string().trim().min(2).max(100),
    email: z.string().trim().email().max(255),
    password: z.string().min(8).max(72)
});

// Login validation
const loginSchema = z.object({
    email: z.string().trim().email().max(255),
    password: z.string().min(1).max(72)
});

// Generate JWT
function generateToken(user) {
    return jwt.sign(
        { role: user.role },
        process.env.JWT_SECRET,
        {
            subject: String(user.id),
            expiresIn: process.env.JWT_EXPIRES_IN || "1d"
        }
    );
}

// POST /api/auth/signup
async function signup(req, res, next) {
    try {
        const validation = signupSchema.safeParse(req.body);

        if (!validation.success) {
            return res.status(400).json({
                message: "Invalid input",
                errors: validation.error.issues.map(
                    issue => ({
                        field: issue.path.join("."),
                        message: issue.message
                    })
                )
            });
        }

        const { name, password } = validation.data;
        const email = validation.data.email.toLowerCase();

        // Check whether user already exists
        const existingUser = await pool.query(
            "SELECT id FROM users WHERE email = $1",
            [email]
        );

        if (existingUser.rows.length > 0) {
            return res.status(409).json({
                message: "Email already registered"
            });
        }

        // Hash password
        const passwordHash = await bcrypt.hash(password, 12);

        // New registrations are always fans.
        // Admin privileges must never be self-assigned.
        const result = await pool.query(
            `INSERT INTO users (name, email, password_hash, role)
             VALUES ($1, $2, $3, $4)
             RETURNING id, name, email, role`,
            [name, email, passwordHash, "fan"]
        );

        const user = result.rows[0];
        const token = generateToken(user);

        return res.status(201).json({
            message: "Registration successful",
            token,
            user
        });

    } catch (error) {
        // Handle duplicate email race condition
        if (error.code === "23505") {
            return res.status(409).json({
                message: "Email already registered"
            });
        }

        next(error);
    }
}

// POST /api/auth/login
async function login(req, res, next) {
    try {
        const validation = loginSchema.safeParse(req.body);

        if (!validation.success) {
            return res.status(400).json({
                message: "Invalid email or password"
            });
        }

        const email = validation.data.email.toLowerCase();
        const { password } = validation.data;

        // Find user
        const result = await pool.query(
            `SELECT id, name, email, password_hash, role
             FROM users
             WHERE email = $1`,
            [email]
        );

        const user = result.rows[0];

        if (!user) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        // Compare entered password with stored hash
        const passwordMatch = await bcrypt.compare(
            password,
            user.password_hash
        );

        if (!passwordMatch) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const token = generateToken(user);

        return res.status(200).json({
            message: "Login successful",
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        next(error);
    }
}

module.exports = {
    signup,
    login
};
