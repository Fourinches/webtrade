const jwt = require('jsonwebtoken');
const User = require('../models/user.model');
const mongoose = require('mongoose'); // 引入 mongoose 以便检查 ObjectId

const protect = async (req, res, next) => {
    console.log('\n\n--- 开始新的认证请求 ---');
    console.log(`请求路径: ${req.method} ${req.path}`);

    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
            // --- 步骤 1: 提取 Token ---
            token = req.headers.authorization.split(' ')[1];
            console.log('[步骤 1] 成功从请求头提取到Token:', token);

            if (!token || token === 'null' || token === 'undefined') {
                console.log('错误：提取到的Token是无效的字符串 (null/undefined)。');
                return res.status(401).json({ message: 'Not authorized, invalid token string' });
            }

            // --- 步骤 2: 解码 Token ---
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            console.log('[步骤 2] Token解码成功。解码后的内容 (payload):', decoded);

            // --- 步骤 3: 检查解码后的ID ---
            if (!decoded.id) {
                console.log('错误：解码后的Token中不包含 "id" 字段。');
                return res.status(401).json({ message: 'Not authorized, token payload is invalid' });
            }
            console.log(`[步骤 3] 从Token中获取到的用户ID是: ${decoded.id}`);
            console.log(`       这个ID的数据类型是: ${typeof decoded.id}`);

            // --- 步骤 4: 在数据库中查找用户 ---
            // 关键诊断：确保我们用一个有效的 ObjectId 进行查询
            if (!mongoose.Types.ObjectId.isValid(decoded.id)) {
                console.log('错误：从Token中获取的ID不是一个有效的MongoDB ObjectId。');
                return res.status(401).json({ message: 'Not authorized, invalid user ID format' });
            }

            console.log('[步骤 4] 准备使用此ID在数据库中查找用户...');
            const user = await User.findById(decoded.id).select('-password');

            // --- 步骤 5: 检查查找结果 ---
            if (user) {
                console.log('[步骤 5] 成功在数据库中找到用户:', user.username);
                req.user = user;
                next(); // 认证成功，放行！
            } else {
                console.log('[步骤 5] 错误：数据库中未找到与此ID匹配的用户。');
                res.status(401).json({ message: 'Not authorized, user not found in DB' });
            }

            console.log('--- 认证请求处理完毕 ---');

        } catch (error) {
            console.error('!!!!!!!!!! 在Token验证过程中发生严重异常 !!!!!!!!!!');
            console.error('错误名称:', error.name);
            console.error('错误信息:', error.message);
            res.status(401).json({ message: `Token verification failed: ${error.message}` });
        }
    } else {
        console.log('错误：请求头中没有找到 "Authorization" 或不以 "Bearer " 开头。');
        res.status(401).json({ message: 'Not authorized, no token provided' });
    }
};

module.exports = { protect };