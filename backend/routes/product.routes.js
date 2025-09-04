const express = require('express');
const router = express.Router();
const Product = require('../models/product.model');
const { protect } = require('../middleware/auth.middleware');

// Get all products
router.get('/', async (req, res) => {
    const products = await Product.find({ status: 'available' }).populate('seller', 'username');
    res.json(products);
});

// Get single product
router.get('/:id', async (req, res) => {
    const product = await Product.findById(req.params.id).populate('seller', 'username').populate('bids.user', 'username');
    if (product) {
        res.json(product);
    } else {
        res.status(404).json({ message: 'Product not found' });
    }
});

// Create a product
router.post('/', protect, async (req, res) => {
    const { name, description, category, purchaseType, price, auctionEndTime } = req.body;
    const productData = {
        name,
        description,
        category,
        purchaseType,
        price,
        seller: req.user._id,
    };
    if (purchaseType === 'auction') {
        productData.currentBid = price;
        productData.auctionEndTime = auctionEndTime;
    }
    const product = new Product(productData);
    const createdProduct = await product.save();
    res.status(201).json(createdProduct);
});

// Place a bid on a product
router.post('/:id/bid', protect, async (req, res) => {
    const { amount } = req.body;
    const product = await Product.findById(req.params.id);

    if (product && product.purchaseType === 'auction') {
        if (new Date() > new Date(product.auctionEndTime)) {
            return res.status(400).json({ message: 'Auction has ended' });
        }
        if (amount <= product.currentBid) {
            return res.status(400).json({ message: 'Bid must be higher than current bid' });
        }
        const bid = {
            user: req.user._id,
            username: req.user.username,
            amount,
        };
        product.bids.push(bid);
        product.currentBid = amount;
        const updatedProduct = await product.save();
        res.json(updatedProduct);
    } else {
        res.status(404).json({ message: 'Product not found or not an auction item' });
    }
});

// Delete a product (only by seller)
router.delete('/:id', protect, async (req, res) => {
    const product = await Product.findById(req.params.id);
    if (product) {
        if (product.seller.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized' });
        }
        await Product.deleteOne({ _id: req.params.id });
        res.json({ message: 'Product removed' });
    } else {
        res.status(404).json({ message: 'Product not found' });
    }
});

module.exports = router;