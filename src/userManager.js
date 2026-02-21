export default class UserManager {
    constructor(model) {
        this.model = model;
    }

    async getUserById(id) {
        try {
            return await this.model.findById(id)
                .populate({
                    path: 'cart',
                    populate: { path: 'products.product' }
                })
                .lean();
        } catch (error) {
            throw new Error("Error al buscar usuario: " + error.message);
        }
    }

    async getUserByEmail(email) {
        try {
            return await this.model.findOne({ email }).lean();
        } catch (error) {
            throw new Error("Error al buscar por email: " + error.message);
        }
    }

    async createUser(userData) {
        try {
            return await this.model.create(userData);
        } catch (error) {
            throw new Error("Error al crear usuario: " + error.message);
        }
    }
}