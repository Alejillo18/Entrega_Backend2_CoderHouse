import express from "express";
import { engine } from "express-handlebars";
import http from "http";
import {Server} from "socket.io";
import ProductManager from "./productManager.js";
import viewsRouter from "./routes/views.router.js";
import productsRouter from "./routes/products.router.js";
import cartsRouter from "./routes/carts.router.js";
import dotenv from "dotenv"
import connectMongoDB from "./config/db_config.js";
import ProductModel from "./models/products.model.js";

import passport from 'passport';
import initializePassport from './config/pass_config.js';
import cookieParser from 'cookie-parser';
import sessionsRouter from './routes/sessions.router.js';

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static("public"));

app.use(cookieParser());
initializePassport();
app.use(passport.initialize());

const productManager = new ProductManager(ProductModel);
connectMongoDB()


app.set("socketio", io);

io.on("connection", async (socket) => {
  try {
    const { productos } = await productManager.getProducts(100,1);
    socket.emit("productos", productos.docs);
  } catch (error) {
    console.error("Error al obtener los productos: ", error);
  }
  
  socket.on("deleteProduct", async (productID) => {
    try {
      const { state } = await productManager.deleteProduct(productID);

      if (state) {
        const { productos } = await productManager.getProducts(100,1);
        io.emit("productos", productos.docs);
      } else {
        socket.emit("addProductFeedback", {success: false, message: "Error al eliminar el producto."});
      }
    } catch (error) {
      console.error(`Error procesando deleteProduct para ID ${productID}:`, error);
    }
  });

  socket.on("addProduct", async (productData) => {
    try {
      if (productData.stock < 0) {
          socket.emit("addProductFeedback", {success: false, message: "Error: El stock recibido es negativo."});
          return;
      }
      
      const result = await productManager.addProduct(productData);

      if (result && result.state) {
        const { productos } = await productManager.getProducts(100,1);
        io.emit("productos", productos.docs);
        socket.emit("addProductFeedback", {success: true, message: `Producto "${productData.title}" agregado con éxito.`});
      } else {
        socket.emit("addProductFeedback", {success: false, message: result.message || "Error al agregar producto."});
      }
    } catch (error) {
      socket.emit("addProductFeedback", {success: false, message: "Error interno del servidor."});
    }
  });
});

app.engine("handlebars", engine())
app.set("view engine", "handlebars")
app.set("views", "./src/views")

app.use("/api/products", productsRouter);
app.use("/api/carts", cartsRouter);
app.use("/", viewsRouter);
app.use('/api/sessions', sessionsRouter);

server.listen(8080, () => {
  console.log("Servidor iniciado en el puerto 8080");
});