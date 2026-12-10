import User from '../models/user.models.js';
import Role from '../models/roles.models.js';
import bcryptjs from 'bcryptjs';
import { createAccessToken } from '../libs/jwt.js';
import { IS_PRODUCTION } from '../config.js';
import dotenv from 'dotenv';

dotenv.config();

const roleUser = process.env.SETUP_ROLE_USER || 'user';

// Cookie de sesión: httpOnly (JavaScript no puede leerla => mitiga robo por XSS),
// secure + sameSite none en producción (HTTPS), lax en desarrollo.
const cookieOptions = () => ({
    httpOnly: true,
    secure: IS_PRODUCTION,
    sameSite: IS_PRODUCTION ? 'none' : 'lax',
    maxAge: 24 * 60 * 60 * 1000
});

// Hash de relleno para que el tiempo de respuesta sea parecido exista o no el usuario
const DUMMY_HASH = '$2b$10$CwTycUXWue0Thq9StjUM0uJ8.Q1h6w5uQ5f1mJ0m3yq0o2K3m8m6e';

export const register = async (req, res) => {
    try {
        const { username, email, password } = req.body;

        const exists = await User.findOne({ email });
        if (exists) {
            return res.status(409).json({ message: ['El correo electrónico ya está registrado'] });
        }

        // El rol NUNCA viene del cliente: todo registro público es "user"
        const role = await Role.findOne({ role: roleUser });
        if (!role) {
            return res.status(500).json({ message: ['Configuración de roles incompleta'] });
        }

        const passwordHash = await bcryptjs.hash(password, 12);
        const userSaved = await new User({
            username, email, password: passwordHash, role: role._id
        }).save();

        const token = await createAccessToken({ id: userSaved._id });
        res.cookie('token', token, cookieOptions());

        res.status(201).json({
            id: userSaved._id,
            username: userSaved.username,
            email: userSaved.email,
            role: role.role
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({ message: ['El correo electrónico ya está registrado'] });
        }
        console.log(error);
        res.status(500).json({ message: ['Error en el registro'] });
    }
};

export const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const userFound = await User.findOne({ email });

        // Mensaje único para usuario inexistente y contraseña incorrecta (evita enumeración de cuentas)
        const isMatch = await bcryptjs.compare(password, userFound ? userFound.password : DUMMY_HASH);
        if (!userFound || !isMatch) {
            return res.status(401).json({ message: ['Correo o contraseña incorrectos'] });
        }

        const role = await Role.findById(userFound.role);
        if (!role) return res.status(500).json({ message: ['El rol para el usuario no está definido'] });

        const token = await createAccessToken({ id: userFound._id });
        res.cookie('token', token, cookieOptions());

        res.json({
            id: userFound._id,
            username: userFound.username,
            email: userFound.email,
            role: role.role
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: ['Error al iniciar sesión'] });
    }
};

export const logout = (req, res) => {
    // Se borra con las mismas opciones con que se creó para que el navegador la elimine
    res.clearCookie('token', { ...cookieOptions(), maxAge: undefined });
    return res.sendStatus(200);
};

// Sirve como GET /api/profile y GET /api/verify (el frontend la usa al cargar la app)
export const profile = async (req, res) => {
    try {
        const userFound = await User.findById(req.user.id);
        if (!userFound) return res.status(401).json({ message: ['Usuario no encontrado'] });

        const role = await Role.findById(userFound.role);
        if (!role) return res.status(500).json({ message: ['El rol para el usuario no está definido'] });

        res.json({
            id: userFound._id,
            username: userFound.username,
            email: userFound.email,
            role: role.role
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: ['Error al obtener el perfil'] });
    }
};
