import express from "express";
import passport from "passport";
import ProductManager from "../productManager.js";
import ProductModel from "../models/products.model.js";
import { authorization } from "../middlewares/auth.middleware.js";

const productsRouter = express.Router();
const productManager = new ProductManager(ProductModel);

productsRouter.get("/", async (req, res) => {
    try {
        const { limit = 10, page = 1, category, sort, status } = req.query;
        const data = (await productManager.getProducts(limit, page, category, sort, status)).productos;
        const productos = data.docs;
        delete data.docs;
        return res.status(200).json({ status: "success", payload: productos, message: "Lista de productos", ...data });
    } catch (error) {
        return res.status(500).json({ status: "error", message: error.message });
    }
});

productsRouter.get("/:pid", async (req, res) => {
    try {
        const pid = req.params.pid;
        const { encontrado } = await productManager.getProductsByPid(pid);
        return res.status(200).json({ status: "success", payload: encontrado, message: `Producto con PID: ${pid}` });
    } catch (error) {
        if (error.message.includes("No se encontró")) {
            return res.status(404).json({ status: "error", message: error.message });
        }
        return res.status(500).json({ status: "error", message: error.message });
    }
});

productsRouter.post("/", 
    passport.authenticate('current', { session: false }), 
    authorization('admin'), 
    async (req, res) => {
    try {
        const io = req.app.get("socketio");
        const productoNuevo = (await productManager.addProduct(req.body)).product;
        const { productos } = await productManager.getProducts();
        io.emit("productos", productos);
        return res.status(201).json({ status: "success", payload: productoNuevo, message: "Producto Agregado" });
    } catch (error) {
        if (error.message.includes("Todos los campos") || error.message.includes("ya existe")) {
            return res.status(400).json({ status: "error", message: error.message });
        }
        return res.status(500).json({ status: "error", message: error.message });
    }
});

productsRouter.put("/:pid", 
    passport.authenticate('current', { session: false }), 
    authorization('admin'), 
    async (req, res) => {
    try {
        const pid = req.params.pid;
        const update = req.body;
        const io = req.app.get("socketio");
        const productoActualizado = (await productManager.updateProduct(pid, update)).updateP;
        const { productos } = await productManager.getProducts();
        io.emit("productos", productos);
        return res.status(200).json({ status: "success", payload: productoActualizado, message: `Producto Actualizado: ${productoActualizado.title}` });
    } catch (error) {
        if (error.message.includes("validar actualizaciones") || error.message.includes("objeto válido")) {
            return res.status(400).json({ status: "error", message: error.message });
        } else if (error.message.includes("No se encontró ningun producto")) {
            return res.status(404).json({ status: "error", message: error.message });
        }
        return res.status(500).json({ status: "error", message: error.message });
    }
});

productsRouter.delete("/:pid", 
    passport.authenticate('current', { session: false }), 
    authorization('admin'), 
    async (req, res) => {
    try {
        const pid = req.params.pid;
        const io = req.app.get("socketio");
        const productoEliminado = (await productManager.deleteProduct(pid)).deleteP;
        const { productos } = await productManager.getProducts();
        io.emit("productos", productos);
        return res.status(200).json({ status: "success", payload: productoEliminado, message: "Producto Eliminado" });
    } catch (error) {
        if (error.message.includes("No se pudo eliminar") || error.message.includes("No se encontró")) {
            return res.status(404).json({ status: "error", message: error.message });
        }
        return res.status(500).json({ status: "error", message: error.message });
    }
});

export default productsRouter;