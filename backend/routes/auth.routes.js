const express = require('express');
const router = express.Router();
const User = require('../models/user.model');
const jwt = require('jsonwebtoken');

// 这是一个辅助函数，用于生成Token
const generateToken = (id) => {
    // 关键修复：确保传入的是一个纯粹的字符串
    return jwt.sign({ id: id.toString() }, process.env.JWT_SECRET, {
        expiresIn: '1d' // Token有效期为1天
    });
};

// ... 注册路由的代码保持不变 ...
router.post('/register', async (req, res) => {
    const { username, password } = req.body;
    const userExists = await User.findOne({ username });
    if (userExists) {
        return res.status(400).json({ message: 'User already exists' });
    }
    const user = await User.create({ username, password });
    if (user) {
        res.status(201).json({ message: 'User registered successfully' });
    } else {
        res.status(400).json({ message: 'Invalid user data' });
    }
});

router.post('/login', async (req, res) => {
    const { username, password } = req.body;
    const user = await User.findOne({ username });

    if (user && (await user.matchPassword(password))) {
        // 当我们调用 generateToken 时，user._id 是一个 ObjectId 对象
        // 我们在 generateToken 函数内部用 .toString() 将其转换
        res.json({
            _id: user._id.toString(), // 同样在这里也转换为字符串，保持一致性
            username: user.username,
            token: generateToken(user._id),
        });
    } else {
        res.status(401).json({ message: 'Invalid username or password' });
    }
});

module.exports = router;