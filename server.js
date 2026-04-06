const express = require("express");
const db = require("./db");

const app = express();
const PORT = 5000;

app.use(express.json());

// ==========================
// ROLE CHECK MIDDLEWARE
// ==========================
function checkRole(role) {
    return (req, res, next) => {
        const userRole = req.headers.role;

        if (userRole !== role) {
            return res.status(403).json({ message: "Access Denied" });
        }

        next();
    };
}

// ==========================
// HOME
// ==========================
app.get("/", (req, res) => {
    res.send("Finance API Running");
});

// ==========================
// USERS
// ==========================
app.post("/users", (req, res) => {
    const { name, email, role, status } = req.body;

    if (!name || !email) {
        return res.status(400).json({ message: "Invalid input" });
    }

    db.run(
        `INSERT INTO users (name, email, role, status) VALUES (?, ?, ?, ?)`,
        [name, email, role, status],
        function (err) {
            if (err) return res.status(400).json(err);
            res.json({ id: this.lastID });
        }
    );
});

app.get("/users", (req, res) => {
    db.all(`SELECT * FROM users`, [], (err, rows) => {
        if (err) return res.status(500).json(err);
        res.json(rows);
    });
});

// ==========================
// RECORDS
// ==========================
app.post("/records", checkRole("admin"), (req, res) => {
    const { amount, type, category, date, notes } = req.body;

    if (!amount || !type) {
        return res.status(400).json({ message: "Invalid data" });
    }

    db.run(
        `INSERT INTO records (amount, type, category, date, notes)
         VALUES (?, ?, ?, ?, ?)`,
        [amount, type, category, date, notes],
        function (err) {
            if (err) return res.status(400).json(err);
            res.json({ id: this.lastID });
        }
    );
});

app.get("/records", (req, res) => {
    db.all(`SELECT * FROM records`, [], (err, rows) => {
        res.json(rows);
    });
});

// ==========================
// SUMMARY
// ==========================
app.get("/summary/income", (req, res) => {
    db.get(
        `SELECT SUM(amount) as total FROM records WHERE type='income'`,
        [],
        (err, row) => {
            res.json(row);
        }
    );
});

app.get("/summary/expense", (req, res) => {
    db.get(
        `SELECT SUM(amount) as total FROM records WHERE type='expense'`,
        [],
        (err, row) => {
            res.json(row);
        }
    );
});

app.get("/summary/balance", (req, res) => {
    db.get(`
        SELECT 
        (SELECT SUM(amount) FROM records WHERE type='income') -
        (SELECT SUM(amount) FROM records WHERE type='expense')
        AS balance
    `, [], (err, row) => {
        res.json(row);
    });
});

// ==========================
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});