// src/config.js
import dotenv from 'dotenv';
dotenv.config();

export const TOKEN_SECRET = process.env.TOKEN_SECRET;
export const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1/nails_eve_db';
export const PORT = Number(process.env.PORT) || 4000;
export const IS_PRODUCTION = process.env.ENVIRONMENT === 'production';

// Lista de orígenes permitidos (frontend). Se separan por coma en FRONTEND_URL
export const ALLOWED_ORIGINS = (process.env.FRONTEND_URL || 'http://localhost:5173')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

// Datos bancarios para recibir transferencias. Viven SOLO en variables de ambiente:
// nunca en el código del frontend ni en el repositorio.
export const BANK_INFO = {
    banco: process.env.BANK_NAME || '',
    titular: process.env.BANK_HOLDER || '',
    clabe: (process.env.BANK_CLABE || '').replace(/\s/g, '')
};

// Falla al arrancar si el secreto JWT no existe o es débil (evita firmar tokens con "undefined")
if (!TOKEN_SECRET || TOKEN_SECRET.length < 32) {
    throw new Error('TOKEN_SECRET no definido o demasiado corto (mínimo 32 caracteres) en el archivo .env');
}
