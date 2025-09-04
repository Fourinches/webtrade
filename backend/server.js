// 确保 dotenv 配置在所有代码的最顶端
require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const User = require('./models/user.model');
const Product = require('./models/product.model');
const authRoutes = require('./routes/auth.routes');
const productRoutes = require('./routes/product.routes');
const orderRoutes = require('./routes/order.routes');

const app = express();
app.use(cors());
app.use(express.json());

// --- 数据库填充函数 (带有详细步骤日志) ---
const seedDatabase = async () => {
    try {
        console.log('--- 开始数据库检查 ---');
        const userCount = await User.countDocuments();
        console.log(`[步骤 1] 检查用户数量，结果: ${userCount}`);

        if (userCount === 0) {
            console.log('[步骤 2] 检测到用户为空，开始初始化...');

            // 分步创建用户
            console.log('  -> 准备创建用户...');
            const createdUsers = await User.create([
                { username: 'alice', password: 'password123' },
                { username: 'bob', password: 'password123' },
            ]);
            console.log('  -> 用户创建成功！');

            const alice = createdUsers[0];
            const bob = createdUsers[1];

            // 分步创建商品
            console.log('  -> 准备创建商品...');
            const productsToCreate = [
                {
                    name: '经典旧键盘',
                    description: '一个可靠的机械键盘，有轻微使用痕迹。',
                    category: '电子产品',
                    purchaseType: 'fixed',
                    price: 25.50,
                    seller: alice._id,
                    status: 'available',
                },
                {
                    name: '复古大学卫衣',
                    description: 'L码，80%棉，状态良好。',
                    category: '服装',
                    purchaseType: 'auction',
                    price: 15.00,
                    currentBid: 15.00,
                    auctionEndTime: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
                    seller: bob._id,
                    status: 'available',
                },
                {
                    name: '《Node.js 指南》全套教科书',
                    description: '精装版，最新版本，内部无笔记。',
                    category: '书籍',
                    purchaseType: 'fixed',
                    price: 40.00,
                    seller: alice._id,
                    status: 'available',
                },
            ];

            await Product.insertMany(productsToCreate);
            console.log('  -> 商品创建成功！');
            console.log('[步骤 3] 数据库初始化全部完成！');
        } else {
            console.log('[步骤 2] 检测到已有用户，跳过初始化。');
        }
    } catch (error) {
        // 关键：确保任何错误都会被打印出来
        console.error('!!!!!!!!!! 在初始化过程中发生严重错误 !!!!!!!!!!');
        console.error(error);
    }
};

// --- 数据库连接和服务器启动 ---
mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log(`MongoDB 已连接到: ${process.env.MONGO_URI}`);
        seedDatabase();
    })
    .catch(err => {
        console.error('!!!!!!!!!! MongoDB 连接失败 !!!!!!!!!!');
        console.error(err);
    });

app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`服务器正在端口 ${PORT} 上运行`));