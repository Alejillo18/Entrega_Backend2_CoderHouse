import express from "express";
import CartManager from "../cartManager.js";
import CartModel from "../models/carts.model.js"

const cartsRouter = express.Router();
const cartManager = new CartManager(CartModel);

cartsRouter.get("/", async (req, res) => {
    try {
      const {carritos} = await cartManager.getC();
      return res.status(200).json({ status: "success", payload: carritos, message: "Lista de carritos" });
    } catch (error) {
      return res.status(500).json({ status: "error", message: error.message });
    }
  });
  
  cartsRouter.get("/:cid", async (req, res) => {
    try {
      const cid = req.params.cid;
      const {encontrado} = await cartManager.getCID(cid);
      return res.status(200).json({ status: "success", payload: encontrado.products, message: "Lista de productos" });
    } catch (error) {
      if(error.message.includes("No se encontró")) return res.status(404).json({status: "error", message: error.message})
      return res.status(500).json({ status: "error", message: error.message });
    }
  });
  
  cartsRouter.post("/", async (req, res) => {
    try {
      const {carrito} = await cartManager.addC();
      return res.status(201).json({ status: "success", payload: carrito, message: "Carrito Vacio Creado" });
    } catch (error) {
      return res.status(500).json({ status: "error", message: "No se pudo crear el carrito" });
    }
  });
  
  cartsRouter.post("/:cid/product/:pid", async (req, res) => {
    try {
      const {cid,pid} = req.params;
      const {quantity = 1} = req.body;
      const carritos = (await cartManager.addProductInCart(cid, pid, quantity)).carritos;
      return res.status(200).json({ status: "success", payload: carritos, message: `Se agrego el producto ${pid} al carrito ${cid}` });
    } catch (error) {
  
    if(error.message.includes("Cantidad")) return res.status(400).json({status: "error", message: error.message})
    if(error.message.includes("No se encontró")) return res.status(404).json({status: "error", message: error.message})
    return res.status(500).json({ status: "error", message: error.message });
    }
  });

//Eliminar un producto del carrito

cartsRouter.delete("/:cid/products/:pid", async (req,res)=>{
  try{
    const {cid, pid} = req.params;
    const {carrito} = await cartManager.eliminateProduct(cid,pid)
    res.status(200).json({status: "success",payload: carrito, message: "Se elimino correctamente el producto del carrito"})
  } 
  catch(error){
    if(error.message.includes("No se encontró")){return res.status(404).json({status: "error", message: error.message})}
    else{
      res.status(500).json({status: "error", message: error.message})
    }
  }
})

//Actualizar el array completo de productos por otro

cartsRouter.put("/:cid", async(req,res)=>{
  try{
    const cid = req.params.cid;
    const {products} = req.body;
    const {carrito} = await cartManager.updateCart(cid,products)
    res.status(200).json({status: "success", payload: carrito, message: "Se actualizo con exito el carrito"})
  }
  catch(error){
    if(error.message.includes("No se encontró")){ res.status(404).json({status: "error", message: error.message})}
    else{ res.status(500).json({status: "error", message: error.message})}
  }
})
  
//Actualizar la cantidad de un producto:
cartsRouter.put("/:cid/products/:pid", async(req,res)=>{
  try{
    const {cid,pid} = req.params;
    const {quantity} = req.body
    const {carrito} = await cartManager.updateQuantity(cid,pid,quantity)
    res.status(200).json({status: "success", payload: carrito, message: "Se actualizo con exito el carrito"})
  }
  catch(error){
    if(error.message.includes("No se encontró")){ res.status(404).json({status: "error", message: error.message})}
    else{ res.status(500).json({status: "error", message: error.message})}
  }
})


cartsRouter.delete("/:cid", async(req,res)=>{
  try{
    const cid = req.params.cid;
    const {carrito} = await cartManager.deleteProductsCart(cid)
    res.status(200).json({status: "success", payload: carrito, message: "Se eliminaron con exito todos los productos del carrito"})
  }
  catch(error){
    if(error.message.includes("No se encontró")){res.status(404).json({status: "error", message: error.message})}
    else{res.status(500).json({status: "error", message: error.message})}
  }
})

  
  export default cartsRouter;