import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

export const createHash = (password) => {
    return bcrypt.hashSync(password, bcrypt.genSaltSync(10));
};
export const isValidPassword = (user, password) => {
    return bcrypt.compareSync(password, user.password);
};

const PRIVATE_KEY = 'coderSecret';

export const generateToken = (user) => {
    return jwt.sign({ user }, PRIVATE_KEY, { expiresIn: '24h' });
};