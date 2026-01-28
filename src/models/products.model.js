import mongoose from "mongoose";
import paginate from "mongoose-paginate-v2"

const productSchema = new mongoose.Schema(
    {title: String,
    description: {type: String, index: "text"},
    code: {type: String, unique: true},
    price: Number,
    status: {type: Boolean, default: true},
    stock: Number,
    category: {type: String, index: true},
    thumbnails: {type: Array, default : []},
    createdAt: {type: Date,default: Date.now()}
    }
)


productSchema.plugin(paginate);


const ProductModel = mongoose.model("ProductModel",productSchema, "products");

export default ProductModel;