import mongoose from 'mongoose';

const cartSchema = new mongoose.Schema({
    consumerId:{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    products: [{
        product:{
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Product',
            required: true
        },
        variant: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'ProductVariant',
            required: false
        },
        quantity: {
            type: Number,
            required: true
        }
    }]
}, { timestamps: true });

export const Cart = mongoose.model('Cart', cartSchema);