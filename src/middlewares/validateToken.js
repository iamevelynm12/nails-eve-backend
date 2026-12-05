// src/middlewares/validateToken.js
import jwt from 'jsonwebtoken';
import { TOKEN_SECRET } from '../config.js';

export const authRequired = (req, res, next) => {
    const token = req.cookies?.token;

    if (!token)
        return res.status(401).json({ message: ['No token, autorización denegada'] });

    // Se fija el algoritmo para evitar ataques de confusión de algoritmo (alg: none)
    jwt.verify(token, TOKEN_SECRET, { algorithms: ['HS256'] }, (err, user) => {
        if (err) return res.status(403).json({ message: ['Token inválido o expirado'] });

        req.user = user;
        next();
    });
};
