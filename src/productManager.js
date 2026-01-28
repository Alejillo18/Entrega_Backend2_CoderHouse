export default class ProductManager{
    constructor(model){
        this.model = model
    }
  async validarProduct(product) {
    if (typeof product !== 'object' || product === null || Array.isArray(product))throw new Error('El producto debe ser un objeto válido');
    try{
        if ("id" in product) {
      throw new Error("No se permite enviar un campo 'id'; este se genera automáticamente.");
    }
        if (typeof product.title !== 'string') {
    throw new Error('title debe existir y ser un string');
  }

  if (typeof product.description !== 'string') {
    throw new Error('description debe existir y ser un string');
  }

  if (typeof product.code !== 'string') {
    throw new Error('code debe existir y ser un string');
  }

  if (typeof product.price !== 'number' || isNaN(product.price) ) {
    throw new Error('price debe existir y ser un número válido');
  }

  if (typeof product.status !== 'boolean'){
    throw new Error('status debe existir y ser un booleano');
  }

  if (typeof product.stock !== 'number' || isNaN(product.stock)) {
    throw new Error('stock debe existir y ser un número válido');
  }

  if (typeof product.category !== 'string') {
    throw new Error('category existir y debe ser un string');
  }

  if (!Array.isArray(product.thumbnails)) {
    throw new Error('thumbnails debe existir y ser un array');
  }

  const allStrings = product.thumbnails.every(item => typeof item === 'string');
  if (!allStrings) {
    throw new Error('todos los elementos de thumbnails deben ser strings');
  }}

  catch(error){
    throw new Error(`Error al validar producto: ${error.message}`)
  }
  
}

 async validarCambios(updates){
    try{
        if (typeof updates !== 'object' || updates === null || Array.isArray(updates)|| Object.keys(updates).length === 0) throw new Error('El objeto recibido debe ser un objeto válido');
        if ('id' in updates) throw new Error("No se permite actualizar la propiedad 'id'");
        const camposValidos = {
    title: 'string',
    description: 'string',
    code: 'string',
    price: 'number',
    status: 'boolean',
    stock: 'number',
    category: 'string',
  };
        for(let update in updates){
            if (update === 'thumbnails') {
  if (!Array.isArray(updates[update])) throw new Error("'thumbnails' debe ser un array");
  const allStrings = updates[update].every(item => typeof item === 'string');
  if (!allStrings) throw new Error("Todos los elementos de 'thumbnails' deben ser strings");
} else {
  if (typeof updates[update] !== camposValidos[update]) throw new Error(`El campo '${update}' debe ser de tipo '${camposValidos[update]}'`);
}
        }
    }
    catch(error){
        throw new Error(`Error al validar actualizaciones: ${error.message}`)
    }

} 

    async getProducts(limit,page,category,sort,status){
        try{
          let filtro = {};
            if (category) {
                filtro.category = category;
            }
            if (status !== undefined) {
              filtro.status = status === 'true';
          } 
          const options = {
            limit: limit,
            page: page,
            lean: true
        };
        if (sort) {
          options.sort = { price: sort === 'asc' ? 1 : -1 };
      }
          const productos = await this.model.paginate(filtro,options)
          return {state: true , productos}
        }
        catch(error){
            throw new Error("No se pudo acceder a los datos de los productos")
        }
    }

    async getProductsByPid(pid){
        try{
          const encontrado = await this.model.findById(pid);
            if (!encontrado) throw new Error(`No se encontró un producto con id ${pid}`);
            return {state:true, encontrado}
        }
        catch(error){
            throw new Error(`Error: ${error.message}`)
        }
    }
    
    async addProduct(product){
        try{
            const newProduct = new this.model(product)
            await newProduct.save();
            return{state:true, newProduct}
        }
        catch(error){
            throw new Error("No se pudo agregar el producto nuevo, Error: "+ error.message)
        }
    }

    async updateProduct(pid,updates){
        try{
            const productoActualizado = await this.model.findByIdAndUpdate(pid,updates,{new:true, runValidators:true})
            if(!productoActualizado) throw new Error(`No se encontró ningun producto con id: ${pid}`)
            return{state:true, productoActualizado}
        }
        catch(error){
            throw new Error("No se pudo actualizar dicho producto, Error: " + error.message)
        }
    }

    async deleteProduct(pid){
        try{
            const deleteP = await this.model.findByIdAndDelete(pid);
            if(!deleteP)throw new Error(`No se pudo eliminar ningun producto con id: ${pid}`)
            return{state:true, deleteP}
        }
        catch(error){
            throw new Error("No se pudo eliminar el producto, Error: " + error.message)
        }
    }

}