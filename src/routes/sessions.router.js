import { Router } from 'express';
import passport from 'passport';
import crypto from 'crypto';
import userModel from '../models/users.model.js';
import cartModel from '../models/carts.model.js';
import CartManager from '../cartManager.js';
import { userService } from '../repositories/index.js';
import { createHash, isValidPassword, generateToken } from '../utils.js';
import { sendEmail } from '../utils/mailer.js';

const router = Router();
const cartService = new CartManager(cartModel);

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
        const user = await userModel.findOne({ email });
        if (!user || !isValidPassword(user, password)) {
            return res.status(401).send({ status: "error", error: "Credenciales invalidas" });
        }
        const token = generateToken(user);
        res.cookie('coderCookieToken', token, { httpOnly: true }).send({ status: "success", message: "Logged in" });
    } catch (error) {
        res.status(500).send({ status: "error", error: error.message });
    }
});

router.get('/current', passport.authenticate('current', { session: false }), async (req, res) => {
    try {
        const userId = req.user.user?._id || req.user._id;

        if (!userId) {
            return res.status(400).send({ status: "error", error: "No se pudo encontrar el ID del usuario en el token" });
        }
        
        const userDTO = await userService.getUserById(userId);
        res.send({ status: "success", payload: userDTO });
    } catch (error) {
        res.status(500).send({ status: "error", error: error.message });
    }
});

router.post('/forgot-password', async (req, res) => {
    const { email } = req.body;
    try {
        const user = await userModel.findOne({ email });
        if (!user) return res.status(404).send({ status: "error", error: "Usuario no encontrado" });

        const token = crypto.randomBytes(20).toString('hex');
        const expires = Date.now() + 3600000;

        await userModel.findByIdAndUpdate(user._id, {
            passwordResetToken: token,
            passwordResetExpires: expires
        });

        const link = `http://localhost:8080/reset-password?token=${token}`;
        await sendEmail(email, "Restablecer contraseña", `
            <h1>Restablece tu contraseña</h1>
            <p>Este enlace es válido por 1 hora.</p>
            <a href="${link}"><button>Restablecer Contraseña</button></a>
        `);

        res.send({ status: "success", message: "Correo de recuperación enviado" });
    } catch (error) {
        res.status(500).send({ status: "error", error: error.message });
    }
});

router.post('/reset-password/:token', async (req, res) => {
    const { token } = req.params;
    const { newPassword } = req.body;

    try {
        if (!newPassword) {
            return res.status(400).send({ status: "error", error: "La nueva contraseña es requerida" });
        }

        const user = await userModel.findOne({
            passwordResetToken: token,
            passwordResetExpires: { $gt: Date.now() }
        });

        if (!user) {
            return res.status(400).send({ status: "error", error: "Token inválido o expirado" });
        }

        if (!user.password) {
            return res.status(500).send({ status: "error", error: "El usuario en la base de datos no tiene una contraseña definida para comparar" });
        }

        if (isValidPassword(user, newPassword)) {
            return res.status(400).send({ status: "error", error: "No puedes usar la misma contraseña" });
        }

        user.password = createHash(newPassword);
        user.passwordResetToken = undefined;
        user.passwordResetExpires = undefined;
        await user.save();

        res.send({ status: "success", message: "Contraseña actualizada con éxito" });
    } catch (error) {
        res.status(500).send({ status: "error", error: error.message });
    }
});
export default router;