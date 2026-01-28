import express from "express";
import ProductManager from "../productManager.js";
import ProductModel from "../models/products.model.js";

const productsRouter = express.Router();
const productManager = new ProductManager(ProductModel);

productsRouter.get("/", async (req, res) => {
    try {
      const {limit = 10,page=1, category,sort, status} = req.query
      const data  = (await productManager.getProducts(limit,page,category,sort,status)).productos;
      const productos = data.docs;
      delete data.docs
      return res.status(200).json({ status: "success", payload: productos, mesagge: "Lista de productos" , ...data});
    } catch (error) {
      return res.status(500).json({ status: "error", message: error.message });
    }
  });
  
  productsRouter.get("/:pid", async (req, res) => {
    try {
      const pid = req.params.pid;
      const { encontrado } = await productManager.getProductsByPid(pid);
      return res.status(200).json({ status: "success", payload:encontrado, mesagge: `Producto con PID: ${pid}` });
    } catch (error) {
      if (error.message.includes("No se encontró")) {
        return res.status(404).json({ status: "error", message: error.message });
      }
      return res.status(500).json({ status: "error", message: error.message });
    }
  });
  
  productsRouter.post("/", async (req, res) => {
    try {
      const producto = req.body;
      const io = req.app.get("socketio");
      await productManager.addProduct(producto);
      const { productos } = await productManager.getProducts();
      io.emit("productos", productos);
      return res.status(201).json({ status: "success", payload: producto, message: `Producto Agregado: ${producto.title}` });
    } catch (error) {
      if (error.message.includes("validar producto") || error.message.includes("El producto debe ser un objeto válido")) {
        return res.status(400).json({ status: "error", message: error.message });
      }
      return res.status(500).json({ status: "error", message: error.message });
    }
  });
  
  productsRouter.put("/:pid", async (req, res) => {
    try {
      const pid = req.params.pid;
      const updates = req.body;
      const io = req.app.get("socketio");
      const {productoActualizado} = await productManager.updateProduct(pid, updates);
      const { productos } = await productManager.getProducts();
      io.emit("productos", productos)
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
  
  productsRouter.delete("/:pid", async (req, res) => {
    try {
      const pid = req.params.pid;
      const io = req.app.get("socketio");
      const productoEliminado = (await productManager.deleteProduct(pid)).deleteP;
      const {productos} = await productManager.getProducts();
      io.emit("productos", productos)
      return res.status(200).json({ status: "success", payload: productoEliminado, message: "Producto Eliminado" });
    } catch (error) {
      if (error.message.includes("No se pudo eliminar ningun producto")) {
        return res.status(404).json({ status: "error", message: error.message });
      }
      return res.status(500).json({ status: "error", message: error.message });
    }
  });
  

  export default productsRouter;