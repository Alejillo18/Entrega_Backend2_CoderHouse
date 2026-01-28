import mongoose from "mongoose"

const connectMongoDB = async () => {
    try{
        await mongoose.connect(process.env.URL_STRING_CONNECTION)
        console.log("Conexion exitosa con mongoDB")
    }
    catch(error){
        console.log(`Error: ${error.message}`)
    }
}


export default connectMongoDB;