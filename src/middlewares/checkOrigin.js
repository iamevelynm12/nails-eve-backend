// src/middlewares/checkOrigin.js
// Defensa contra CSRF: como el token viaja en una cookie, las peticiones que modifican datos
// solo se aceptan si el encabezado Origin pertenece al frontend autorizado.
import { ALLOWED_ORIGINS } from '../config.js';

const SAFE_METHODS = ['GET', 'HEAD', 'OPTIONS'];

export const checkOrigin = (req, res, next) => {
    if (SAFE_METHODS.includes(req.method)) return next();
    const origin = req.headers.origin;
    if (origin && !ALLOWED_ORIGINS.includes(origin)) {
        return res.status(403).json({ message: ['Origen no permitido'] });
    }
    next();
};
