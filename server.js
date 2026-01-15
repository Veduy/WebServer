const express = require('express');
const cors = require('cors');
const { Sequelize, DataTypes } = require('sequelize');

const app = express();
const port = 3000;

// Enable CORS for all routes
app.use(cors());

// Sequelize configuration
const sequelize = new Sequelize('membership', 'root', 'qweasd123', {
    host: '127.0.0.1',
    dialect: 'mysql',
    logging: false
});

// User model definition
const User = sequelize.define('User', {
    user_id: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
    },
    passwd: {
        type: DataTypes.STRING,
        allowNull: false
    },
    name: {
        type: DataTypes.STRING,
        allowNull: false
    }
}, {
    tableName: 'users'
});

// Login API (GET)
app.get('/api/login', async (req, res) => {
    const { user_id, passwd } = req.query;

    if (!user_id || !passwd) {
        return res.status(400).json({ result: false, message: 'Missing user_id or passwd' });
    }

    try {
        // findOrCreate: 계정이 없으면 새로 생성 (이름은 user_id와 동일하게 설정)
        const [user, created] = await User.findOrCreate({
            where: { user_id: user_id },
            defaults: {
                passwd: passwd,
                name: user_id // 이름을 user_id와 동일하게 설정
            }
        });

        // 만약 이미 계정이 있는 경우, 비밀번호가 맞는지 확인
        if (!created && user.passwd !== passwd) {
            return res.json({
                result: false,
                message: 'Incorrect password'
            });
        }

        res.json({
            name: user.name,
            result: true,
            message: created ? 'New user created and logged in' : 'Login successful'
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ result: false, message: 'Internal server error' });
    }
});

// Database sync and server start
async function startServer() {
    try {
        await sequelize.authenticate();
        console.log('Database connected.');

        await sequelize.sync(); // This creates the table if it doesn't exist

        // Seed test user if not exists
        const [user, created] = await User.findOrCreate({
            where: { user_id: 'testuser' },
            defaults: {
                passwd: 'testpassword',
                name: '홍길동'
            }
        });

        if (created) {
            console.log('Test user created.');
        }

        app.listen(port, () => {
            console.log(`Server is running at http://localhost:${port}`);
        });
    } catch (error) {
        console.error('Unable to connect to the database:', error);
    }
}

startServer();
