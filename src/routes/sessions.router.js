import { Router } from 'express';
import passport from 'passport';
import userModel from '../models/users.model.js';
import cartModel from '../models/carts.model.js';
import CartManager from '../cartManager.js';
import UserManager from '../userManager.js';
import { createHash, isValidPassword, generateToken } from '../utils.js';

const router = Router();
const cartService = new CartManager(cartModel);
const userService = new UserManager(userModel);

router.post('/register', async (req, res) => {
    const { first_name, last_name, email, age, password } = req.body;
    try {
        const resultCart = await cartService.addC();
        
        const user = await userService.createUser({
            first_name,
            last_name,
            email,
            age,
            password: createHash(password),
            cart: resultCart.carrito._id
        });

        res.status(201).send({ status: "success", payload: user });
    } catch (error) {
        res.status(500).send({ status: "error", error: error.message });
    }
});

router.post('/login', async (req, res) => {
    const { email, password } = req.body;
    try {
        const user = await userService.getUserByEmail(email);
        if (!user || !isValidPassword(user, password)) {
            return res.status(401).send({ status: "error", error: "Credenciales invalidas" });
        }
        
        const token = generateToken(user);
        res.cookie('coderCookieToken', token, { httpOnly: true }).send({ status: "success", message: "Logged in" });
    } catch (error) {
        res.status(500).send({ status: "error", error: error.message });
    }
});

router.get('/current', (req, res, next) => {
    passport.authenticate('current', { session: false }, async (err, jwt_payload, info) => {
        if (err) return next(err);
        if (!jwt_payload) return res.status(401).send({ status: "error", error: info?.message || "No autorizado" });
        
        try {
            const user = await userService.getUserById(jwt_payload.user._id);
            res.send({ status: "success", payload: user });
        } catch (error) {
            res.status(500).send({ status: "error", error: error.message });
        }
    })(req, res, next);
});

export default router;