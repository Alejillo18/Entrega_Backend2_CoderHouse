import UserDTO from '../dto/user.dto.js';

export default class UserRepository {
    constructor(dao) {
        this.dao = dao;
    }

    getUserByEmail = async (email) => {
        return await this.dao.getUserByEmail(email);
    }

    getUserById = async (id) => {
        const user = await this.dao.getUserById(id);
        return user ? new UserDTO(user) : null;
    }

    createUser = async (userData) => {
        return await this.dao.createUser(userData);
    }
}