import mongoose from "mongoose";

const cartSchema = new mongoose.Schema({
    products:{type: [{product:{
        type: mongoose.Schema.Types.ObjectId, 
        ref:"ProductModel"},quantity:{type:Number}}]
        , default:[]},
    createdAt: {
        type: Date,
        default: Date.now()}
})

const CartModel = mongoose.model("CartModel",cartSchema, "carts");
export default CartModel;