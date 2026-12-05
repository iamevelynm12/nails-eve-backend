import User from '../models/user.models.js';
import Role from '../models/roles.models.js';
import dotenv from 'dotenv';

dotenv.config();
const roleAdmin = process.env.SETUP_ROLE_ADMIN || 'admin';

// Verifica el rol SIEMPRE en base de datos (nunca se confía en datos enviados por el cliente).
// Además deja req.isAdmin para que los controladores puedan filtrar datos.
export const isAdmin = async (req, res, next) => {
    try {
        const userFound = await User.findById(req.user.id);
        if (!userFound) {
            return res.status(401).json({ message: ['No autorizado, usuario no encontrado'] });
        }

        const role = await Role.findById(userFound.role);
        if (!role) {
            return res.status(401).json({ message: ['No autorizado, el rol para el usuario no está definido'] });
        }

        if (role.role !== roleAdmin) {
            return res.status(403).json({ message: ['Acceso prohibido: se requiere rol de administrador'] });
        }

        req.isAdmin = true;
        next();
    } catch (error) {
        return res.status(401).json({ message: ['No autorizado'] });
    }
};

// Igual que isAdmin pero NO bloquea: solo marca req.isAdmin = true/false (para rutas compartidas)
export const attachRole = async (req, res, next) => {
    try {
        const userFound = await User.findById(req.user.id);
        if (!userFound) return res.status(401).json({ message: ['No autorizado, usuario no encontrado'] });
        const role = await Role.findById(userFound.role);
        req.isAdmin = role?.role === roleAdmin;
        req.currentUser = userFound;
        next();
    } catch (error) {
        return res.status(401).json({ message: ['No autorizado'] });
    }
};
