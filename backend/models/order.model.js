const mongoose = require('mongoose');

const OrderSchema = new mongoose.Schema({
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
    buyer: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    price: { type: Number },
}, { timestamps: true });

module.exports = mongoose.model('Order', OrderSchema);