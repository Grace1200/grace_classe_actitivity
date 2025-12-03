// create server express
const express = require('express');
const dotenv = require('dotenv');
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

dotenv.config();

const app = express();
const cors = require('cors');
const authRoutes = require('./routes/authRoutes');
const todoRoutes = require('./routes/todoRoutes');

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

async function initDatabase() {
    const host = process.env.DB_HOST || '127.0.0.1';
    const user = process.env.DB_USER || 'root';
    const password = process.env.DB_PASS || '';
    const port = process.env.DB_PORT ? Number(process.env.DB_PORT) : 3306;
    const sqlPath = path.join(__dirname, 'db', 'schema.sql');

    if (!fs.existsSync(sqlPath)) {
        console.warn('No schema.sql found at', sqlPath);
        return;
    }

    const sql = fs.readFileSync(sqlPath, 'utf8');
    const connection = await mysql.createConnection({ host, user, password, port, multipleStatements: true });
    try {
        await connection.query(sql);
        console.log('Database initialized/verified');
    } finally {
        await connection.end();
    }
}

(async () => {
    try {
        await initDatabase();
    } catch (err) {
        console.error('Database init failed:', err.message || err);
    }

    const { db } = require('./config/db.js');

    // db connection
    db.getConnection((err) => {
        if (err) {
            console.error('Error connecting to the database:', err);
        } else {
            console.log('Database connected successfully');
        }
    });

    // routes and end points
    app.get('/', (req, res) => {
        res.send('welcome to dse backend API!');
    });

    // Auth routes
    app.use('/api/auth', authRoutes);

    // Todo routes
    app.use('/api/todos', todoRoutes);

    const PORT = process.env.PORT || 3000;
    app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
    });
})();
