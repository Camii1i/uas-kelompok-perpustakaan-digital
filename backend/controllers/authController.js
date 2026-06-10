const db = require("../config/db");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
require("dotenv").config();

exports.login = (req, res) => {
    const { email, password } = req.body;

    const sql = `
        SELECT users.*, roles.role_name
        FROM users
        JOIN roles ON users.role_id = roles.id
        WHERE email = ?
    `;

    db.query(sql, [email], async (err, results) => {
        if (err) {
            return res.status(500).json({
                message: "Server Error"
            });
        }

        if (results.length === 0) {
            return res.status(401).json({
                message: "Email tidak ditemukan"
            });
        }

        const user = results[0];

        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!isMatch) {
            return res.status(401).json({
                message: "Password salah"
            });
        }

        const token = jwt.sign(
            {
                id: user.id,
                email: user.email,
                role: user.role_name
            },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        res.status(200).json({
            message: "Login berhasil",
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role_name
            }
        });
    });
};

exports.logout = (req, res) => {
    res.status(200).json({
        message: "Logout berhasil"
    });
};