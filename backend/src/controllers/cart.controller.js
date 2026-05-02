import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/apiError.js";
import { ApiResponse } from "../utils/apiResponse.js";
import { Cart } from "../models/cart.model.js";

const createCart = asyncHandler(async (req, res) => {
    const { products } = req.body;

    if (!products || !Array.isArray(products) || products.length === 0) {
        throw new ApiError(400, "Products are required");
    }

    const consumerId = req.consumer?.id;
    if (!consumerId) {
        throw new ApiError(401, "Consumer not authenticated");
    }

    console.log("Creating cart with products:", products);

    const existingCart = await Cart.findOne({ consumerId })
        .populate({
            path: 'products.product',
            model: 'Product'
        })
        .populate({
            path: 'products.variant',
            model: 'ProductVariant'
        });

    if (existingCart) {
        for (const item of products) {
            // Check if product+variant combination already exists
            const existingProduct = existingCart.products.find(
                p => p.product._id.toString() === item.productId && 
                (!item.variantId || p.variant?.toString() === item.variantId)
            );

            if (existingProduct) {
                existingProduct.quantity += Number(item.quantity);
                // Update variant if different
                if (item.variantId && existingProduct.variant?.toString() !== item.variantId) {
                    existingProduct.variant = item.variantId;
                }
            } else {
                existingCart.products.push({
                    product: item.productId,
                    variant: item.variantId || null,
                    quantity: Number(item.quantity)
                });
            }
        }

        await existingCart.save({ validateBeforeSave: false });

        // Return populated cart
        const populatedCart = await Cart.findOne({ consumerId })
            .populate({
                path: 'products.product',
                model: 'Product'
            })
            .populate({
                path: 'products.variant',
                model: 'ProductVariant'
            });

        return res.status(200).json(
            new ApiResponse(200, populatedCart, "Cart updated successfully")
        );
    }

    const newCart = await Cart.create({
        consumerId,
        products: products.map(item => ({
            product: item.productId,
            variant: item.variantId || null,
            quantity: Number(item.quantity)
        }))
    });

    const populatedCart = await Cart.findById(newCart._id)
        .populate({
            path: 'products.product',
            model: 'Product'
        })
        .populate({
            path: 'products.variant',
            model: 'ProductVariant'
        });

    return res.status(201).json(
        new ApiResponse(201, populatedCart, "Cart created successfully")
    );
});

const getCart = asyncHandler(async (req, res) => {
    const consumerId = req.consumer?.id;
    if(!consumerId){
        throw new ApiError(401, "Consumer not authenticated");
    }

    const cart = await Cart.findOne({ consumerId })
        .populate({
            path: 'products.product',
            model: 'Product'
        })
        .populate({
            path: 'products.variant',
            model: 'ProductVariant'
        });
    
    if (!cart) {
        return res.status(404).json(
            new ApiResponse(404, null, "Cart not found")
        );
    }

    return res.status(200).json(
        new ApiResponse(200, cart, "Cart retrieved successfully")
    );
})

const handleQuantity = asyncHandler(async (req, res) => {
    const { productId, quantity } = req.body;

    if (!productId || !quantity) {
        throw new ApiError(400, "Product ID and quantity are required");
    }

    const consumerId = req.consumer?.id;
    if (!consumerId) {
        throw new ApiError(401, "Consumer not authenticated");
    }

    console.log("Updating quantity - ConsumerID:", consumerId, "ProductID:", productId, "Quantity:", quantity);

    const cart = await Cart.findOne({ consumerId });
    if (!cart) {
        console.log("Cart not found for consumer:", consumerId);
        return res.status(404).json(
            new ApiResponse(404, null, "Cart not found")
        );
    }

    console.log("Cart before update:", JSON.stringify(cart.products, null, 2));

    const cartItem = cart.products.find(item => {
        const itemProductId = item.product?.toString() || item.product;
        return itemProductId === productId;
    });
    
    if (!cartItem) {
        console.log("Product not found in cart:", productId);
        return res.status(404).json(
            new ApiResponse(404, null, "Product not found in cart")
        );
    }

    const oldQuantity = cartItem.quantity;
    cartItem.quantity = quantity;
    
    console.log(`Updated quantity from ${oldQuantity} to ${quantity}`);
    
    await cart.save();

    const updatedCart = await Cart.findOne({ consumerId })
        .populate({
            path: 'products.product',
            model: 'Product'
        })
        .populate({
            path: 'products.variant',
            model: 'ProductVariant'
        });

    return res.status(200).json(
        new ApiResponse(200, updatedCart, "Cart quantity updated successfully")
    );
});

const removeItem = asyncHandler(async (req, res) => {
    const { productId } = req.body;

    if (!productId) {
        throw new ApiError(400, "Product ID is required");
    }

    const consumerId = req.consumer?.id;
    if (!consumerId) {
        throw new ApiError(401, "Consumer not authenticated");
    }

    console.log("Removing item - ConsumerID:", consumerId, "ProductID:", productId);

    const cart = await Cart.findOne({ consumerId });
    
    if (!cart) {
        console.log("Cart not found for consumer:", consumerId);
        return res.status(404).json(
            new ApiResponse(404, null, "Cart not found")
        );
    }

    console.log("Cart before removal:", JSON.stringify(cart.products, null, 2));

    const initialLength = cart.products.length;
    
    cart.products = cart.products.filter(item => {
        const itemProductId = item.product?.toString() || item.product;
        const matches = itemProductId !== productId;
        console.log(`Comparing: ${itemProductId} with ${productId} -> ${matches}`);
        return matches;
    });
    
    console.log("Cart after removal:", JSON.stringify(cart.products, null, 2));
    
    if (cart.products.length === initialLength) {
        console.log("No items were removed - product not found");
        return res.status(404).json(
            new ApiResponse(404, null, "Product not found in cart")
        );
    }

    console.log(`Removed ${initialLength - cart.products.length} items from cart`);

    await cart.save();

    const updatedCart = await Cart.findOne({ consumerId })
        .populate({
            path: 'products.product',
            model: 'Product'
        })
        .populate({
            path: 'products.variant',
            model: 'ProductVariant'
        });

    return res.status(200).json(
        new ApiResponse(200, updatedCart, "Item removed from cart successfully")
    );
});


export {
    createCart,
    getCart,
    handleQuantity,
    removeItem
}

