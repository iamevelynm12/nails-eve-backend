import express from 'express';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import { sanitizeMongoInput } from 'express-v5-mongo-sanitize';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { ALLOWED_ORIGINS, IS_PRODUCTION } from './config.js';
import { checkOrigin } from './middlewares/checkOrigin.js';

import authRoutes from './routes/auth.routes.js';
import bookingRoutes from './routes/booking.routes.js';
import packageRoutes from './routes/package.routes.js';
import parameterRoutes from './routes/parameter.routes.js';
import quoteRoutes from './routes/quote.routes.js';
import paymentRoutes from './routes/payment.routes.js';

const app = express();

// Detrás del proxy de Render/Railway se necesita para que el rate limit lea la IP real
if (IS_PRODUCTION) app.set('trust proxy', 1);

// Cabeceras de seguridad (CSP, HSTS, X-Content-Type-Options, X-Frame-Options, etc.)
app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            scriptSrc: ["'self'"],
            objectSrc: ["'none'"],
            upgradeInsecureRequests: [],
        },
    },
    frameguard: { action: 'deny' },
    referrerPolicy: { policy: 'no-referrer' },
}));

app.use((req, res, next) => {
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    next();
});

// Rutas de estado: Render consulta /health para saber si el servidor está vivo.
app.get('/', (req, res) => res.json({ message: 'API de Nails Eve Designs funcionando' }));
app.get('/health', (req, res) => res.sendStatus(200));

// CORS: solo el frontend autorizado, con credenciales (cookies)
app.use(cors({
    origin: ALLOWED_ORIGINS,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type'],
}));

app.use(morgan(IS_PRODUCTION ? 'combined' : 'dev'));
app.use(express.json({ limit: '100kb' }));          // limita el tamaño del body
app.use(express.urlencoded({ extended: false, limit: '100kb' }));
app.use(sanitizeMongoInput);                        // elimina operadores $ y . (NoSQL injection)
app.use(cookieParser());
app.use(checkOrigin);                               // defensa CSRF por Origin

// Límite general
app.use(rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 300,
    message: { message: ['Demasiadas peticiones, intente más tarde'] },
    standardHeaders: true,
    legacyHeaders: false,
}));

// Límite estricto contra fuerza bruta en autenticación
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10,
    message: { message: ['Demasiados intentos, espere 15 minutos'] },
    standardHeaders: true,
    legacyHeaders: false,
});
app.use('/api/login', authLimiter);
app.use('/api/register', authLimiter);

// Las respuestas de la API no se guardan en caché del navegador
app.use('/api', (req, res, next) => {
  res.setHeader('Cache-Control', 'no-store');
  next();
});

// Registrar las rutas de la API REST
app.use('/api/', authRoutes);
app.use('/api/', bookingRoutes);
app.use('/api/', packageRoutes);
app.use('/api/', parameterRoutes);
app.use('/api/', quoteRoutes);
app.use('/api/', paymentRoutes);

// 404 para rutas inexistentes
app.use((req, res) => {
    res.status(404).json({ message: ['Ruta no encontrada'] });
});

// Manejador global de errores: nunca se filtra el stack al cliente
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
    if (err.type === 'entity.parse.failed') {
        return res.status(400).json({ message: ['JSON mal formado'] });
    }
    if (err.type === 'entity.too.large') {
        return res.status(413).json({ message: ['Petición demasiado grande'] });
    }
    console.log(err);
    res.status(500).json({ message: ['Error interno del servidor'] });
});

export default app;
