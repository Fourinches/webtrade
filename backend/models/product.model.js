const mongoose = require('mongoose');

const BidSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    username: { type: String },
    amount: { type: Number, required: true },
    timestamp: { type: Date, default: Date.now },
});

const ProductSchema = new mongoose.Schema({
    name: { type: String, required: true },
    description: { type: String, required: true },
    category: { type: String, required: true },
    purchaseType: { type: String, enum: ['fixed', 'auction'], required: true },
    price: { type: Number, required: true },
    currentBid: { type: Number },
    bids: [BidSchema],
    auctionEndTime: { type: Date },
    seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    status: { type: String, default: 'available' },
}, { timestamps: true });

module.exports = mongoose.model('Product', ProductSchema);