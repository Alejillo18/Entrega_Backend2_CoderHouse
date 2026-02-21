import userModel from '../models/users.model.js';
import UserManager from '../userManager.js';
import UserRepository from './user.repository.js';

const userDAO = new UserManager(userModel);
export const userService = new UserRepository(userDAO);