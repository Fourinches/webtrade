const express = require('express');
const router = express.Router();
const Order = require('../models/order.model');
const Product = require('../models/product.model');
const { protect } = require('../middleware/auth.middleware');

// ... “创建订单”和“获取我的订单”的路由保持不变 ...
router.post('/', protect, async (req, res) => { /* ... */ });
router.get('/myorders', protect, async (req, res) => { /* ... */ });


// --- 新增：退货 (删除订单) 路由 ---
router.delete('/:id', protect, async (req, res) => {
    try {
        const orderId = req.params.id;

        // 1. 查找订单
        const order = await Order.findById(orderId);

        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }

        // 2. 验证该订单是否属于当前登录用户
        if (order.buyer.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized to return this order' });
        }

        // 3. 找到订单对应的商品，并将其状态恢复为 'available'
        await Product.findByIdAndUpdate(order.product, { status: 'available' });

        // 4. 从数据库中删除该订单记录
        await Order.deleteOne({ _id: orderId });

        res.json({ message: 'Return successful, order has been removed.' });

    } catch (error) {
        console.error('Error processing return:', error);
        res.status(500).json({ message: 'Server error during return process' });
    }
});


module.exports = router;