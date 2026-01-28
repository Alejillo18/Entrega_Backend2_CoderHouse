export default class CartManager{
    constructor(model){
        this.model = model
    }

    async getC(){
        try{
        const carritos = await this.model.find()
        return {state: true, carritos}
        }
        catch(error){
            throw new Error("Ocurrio un errro al buscar los datos de todos los carritos, error: " + error.message)
        }
    }

    async getCID(cid){
            try{
            const encontrado = await this.model.findById(cid).populate("products.product")
            if(!encontrado) throw new Error("No existe un carrito con id: "+ cid)
            return {state: true, encontrado }
            }
            catch(error){
                throw new Error("No se encontró el carrito, error: "+ error.message)
            }
    }
    async addC(){
        try{
            const carrito = new this.model();
            await carrito.save()
            return{state: true, carrito}
        }
        catch(error){
            throw new Error("No se pudo agregar el nuevo carrito, error: " + error.message)
        }
    }

    async addProductInCart(cid,pid,quantity){
        try{
            if(quantity <= 0) throw new Error("Cantidad ingresada incorrecta")
            const carrito = await this.model.findByIdAndUpdate(cid,{ $push:{ products: { product: pid, quantity }}},{new:true, runValidators: true});
            return{state:true, carrito}
        }
        catch(error){
            throw new Error("No se pudo agregar un producto al carrito, error: " + error.message)
        }
    }


//Funcion para eliminar un producto de un carrito
    async eliminateProduct(cid,pid){
        try{
            const carrito = await this.model.findByIdAndUpdate(cid,{$pull:{products:{product: pid}}},{new: true})
            if(!carrito) throw new Error("No se encontró el carrito con dicho id")
            return{state: true, carrito}
        }
        catch(error){
            throw new Error("Error al eliminar producto del carrito: " + error.message);
        }
    }

//Funcion para actualizar un array de productos por otro nuevo
    async updateCart(cid,newArray){
        try{
            const carrito = await this.model.findByIdAndUpdate(cid,{products: newArray},{new: true, runValidators: true})
            if(!carrito){throw new Error(`No se encontró un carrito con el id: ${cid}`)}
            return{state: true, carrito}
        }
        catch(error){
            throw new Error(`No se pudo actualizar el carrito`)
        }
    }
//Funcion para actualizar unicamente la cantidad de un producto
    async updateQuantity(cid,pid,newQuantity){
        try{
            const carrito = await this.model.findOneAndUpdate(
                {_id: cid, "products.product": pid},{$set: { "products.$.quantity": newQuantity }},{ new: true }
            );
            if(!carrito){throw new Error(`No se encontró un carrito con el id: ${cid}`)}
            return{state: true, carrito}
        }
        catch(error){
            throw new Error(`No se pudo actualizar el carrito`)
        }
    }

    //Funcion para borrar todos los productos de un carrito:
    async deleteProductsCart(cid){
        try{
            const carrito = await this.model.findByIdAndUpdate(cid,{products: []},{new: true})
            if(!carrito){throw new Error(`No se encontró un carrito con el id: ${cid}`)}
            return{state: true, carrito}
        }
        catch(error){
            throw new Error(`No se pudo actualizar el carrito`)
        }
    }
}