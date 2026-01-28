import express, { json } from "express";
import ProductManager from "../productManager.js";
import ProductModel from "../models/products.model.js";
import CartManager from "../cartManager.js"
import CartModel from "../models/carts.model.js"

const viewsRouter = express.Router();
const productManager = new ProductManager(ProductModel);
const cartManager = new CartManager(CartModel)

viewsRouter.get("/realtimeproducts", async (req,res)=>{
    const { productos } = await productManager.getProducts();
    res.render("realTimeProducts", { productos })
})

viewsRouter.get("/home", async (req,res)=>{
    try{
        const {limit = 10,page=1, category,sort, status} = req.query
        const data = (await productManager.getProducts(limit, page,category,sort,status)).productos;
        const productos = data.docs;
        delete data.docs;
        let baseUrl = `?limit=${limit}`;
        if (category) baseUrl += `&category=${category}`;
        if (sort) baseUrl += `&sort=${sort}`;
        if (status) baseUrl += `&status=${status}`;
        const links = [];
        for (let i = 1; i <= data.totalPages; i++) {
            links.push({
                text: i,
                link: `${baseUrl}&page=${i}`,
            });
        }
        res.render("home", {productos, links})
    }
    catch(error){
        res.status(500).json({status: "error", message: "No se pudo obtener los datos de los productos: "+ error.message})
    }
})

viewsRouter.get("/api/products/:pid/card", async (req, res) => {
    try {
        const pid = req.params.pid;
        const { encontrado } = await productManager.getProductsByPid(pid);
        if (!encontrado) {
            return res.status(404).json({status:"error",message: "Articulo no encontrado"});
        }
        res.render("detail",{encontrado: JSON.parse(JSON.stringify(encontrado))});
    } catch (error) {
        res.status(500).json({status:"error",message: error.message});
    }
});

viewsRouter.get("/api/carts/:cid/view", async(req,res)=>{
    const {cid} = req.params;    
    const {encontrado} = await cartManager.getCID(cid);
    const carrito = JSON.parse(JSON.stringify(encontrado));
    const totalAmount = carrito.products.reduce((acc, item) => {
        if (!item.product) return acc;
        return acc + (item.product.price * item.quantity);
    }, 0);
    res.render("cart",{products: carrito.products,
        cartId: carrito._id, 
        hasProducts: carrito.products.length > 0,
        total: totalAmount,}
    )
})
export default viewsRouter;