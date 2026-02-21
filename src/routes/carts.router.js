import express from "express";
import passport from "passport";
import CartManager from "../cartManager.js";
import CartModel from "../models/carts.model.js";
import  productModel  from "../models/products.model.js";
import  ticketModel  from "../models/ticket.model.js";
import { authorization } from "../middlewares/auth.middleware.js";

const cartsRouter = express.Router();
const cartManager = new CartManager(CartModel);

cartsRouter.get("/", async (req, res) => {
    try {
        const { carritos } = await cartManager.getC();
        return res.status(200).json({ status: "success", payload: carritos });
    } catch (error) {
        return res.status(500).json({ status: "error", message: error.message });
    }
});

cartsRouter.get("/:cid", async (req, res) => {
    try {
        const cid = req.params.cid;
        const { encontrado } = await cartManager.getCID(cid);
        return res.status(200).json({ status: "success", payload: encontrado.products });
    } catch (error) {
        const status = error.message.includes("No se encontró") ? 404 : 500;
        return res.status(status).json({ status: "error", message: error.message });
    }
});

cartsRouter.post("/", async (req, res) => {
    try {
        const { carrito } = await cartManager.addC();
        res.status(201).json({ status: "success", payload: carrito });
    } catch (error) {
        res.status(500).json({ status: "error", message: error.message });
    }
});

cartsRouter.post("/:cid/products/:pid", 
    passport.authenticate('current', { session: false }), 
    authorization('user'), 
    async (req, res) => {
    try {
        const { cid, pid } = req.params;
        const quantity = req.body?.quantity || 1;
        const { carrito } = await cartManager.addProductInCart(cid, pid, quantity);
        res.status(200).json({ status: "success", payload: carrito });
    } catch (error) {
        res.status(500).json({ status: "error", message: error.message });
    }
});

cartsRouter.post("/:cid/purchase", 
    passport.authenticate('current', { session: false }), 
    async (req, res) => {
    try {
        const { cid } = req.params;
        const { encontrado: cart } = await cartManager.getCID(cid);
        
        if (!cart) return res.status(404).json({ status: "error", message: "Carrito no encontrado" });

        let totalAmount = 0;
        const unprocessedProducts = [];

        for (const item of cart.products) {
            const product = await productModel.findById(item.product._id);
            
            if (product && product.stock >= item.quantity) {
                product.stock -= item.quantity;
                await product.save();
                totalAmount += product.price * item.quantity;
            } else {
                unprocessedProducts.push(item.product._id);
            }
        }

        if (totalAmount > 0) {
            await ticketModel.create({
                code: Math.random().toString(36).substring(2, 11).toUpperCase(),
                amount: totalAmount,
                purchaser: req.user.user?.email || req.user.email
            });
        }

        const remainingProducts = cart.products.filter(item => 
            unprocessedProducts.some(id => id.toString() === item.product._id.toString())
        );
        
        await cartManager.updateCart(cid, remainingProducts);

        res.status(200).json({ 
            status: "success", 
            payload: { unprocessedProducts } 
        });
    } catch (error) {
        res.status(500).json({ status: "error", message: error.message });
    }
});

cartsRouter.delete("/:cid/products/:pid", async (req, res) => {
    try {
        const { cid, pid } = req.params;
        const { carrito } = await cartManager.eliminateProduct(cid, pid);
        res.status(200).json({ status: "success", payload: carrito });
    } catch (error) {
        res.status(500).json({ status: "error", message: error.message });
    }
});

cartsRouter.put("/:cid", async (req, res) => {
    try {
        const cid = req.params.cid;
        const { products } = req.body;
        const { carrito } = await cartManager.updateCart(cid, products);
        res.status(200).json({ status: "success", payload: carrito });
    } catch (error) {
        res.status(500).json({ status: "error", message: error.message });
    }
});

cartsRouter.put("/:cid/products/:pid", async (req, res) => {
    try {
        const { cid, pid } = req.params;
        const { quantity } = req.body;
        const { carrito } = await cartManager.updateQuantity(cid, pid, quantity);
        res.status(200).json({ status: "success", payload: carrito });
    } catch (error) {
        res.status(500).json({ status: "error", message: error.message });
    }
});

cartsRouter.delete("/:cid", async (req, res) => {
    try {
        const cid = req.params.cid;
        const { carrito } = await cartManager.deleteProductsCart(cid);
        res.status(200).json({ status: "success", payload: carrito });
    } catch (error) {
        res.status(500).json({ status: "error", message: error.message });
    }
});

export default cartsRouter;