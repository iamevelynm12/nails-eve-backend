// src/routes/booking.routes.js
import { Router } from 'express';
import { authRequired } from '../middlewares/validateToken.js';
import { attachRole } from '../middlewares/isAdmin.js';
import { validateId } from '../middlewares/validateId.js';
import { validateSchema, validateQuery } from '../middlewares/validateSchema.js';
import {
    getBookings, getAvailability, previewPrice, createBooking, getBooking, updateBooking, deleteBooking
} from '../controllers/booking.controller.js';
import {
    createBookingSchema, updateBookingStatusSchema, availabilityQuerySchema, quotePreviewSchema
} from '../schemas/booking.schemas.js';

const router = Router();

// Disponibilidad pública (no revela datos de clientes, solo horas ocupadas)
router.get('/bookings/availability', validateQuery(availabilityQuerySchema), getAvailability);

// Precio calculado por el servidor para el cotizador (público: es solo un cálculo)
router.post('/quotes/preview', validateSchema(quotePreviewSchema), previewPrice);

router.get('/bookings', authRequired, attachRole, getBookings);
router.post('/bookings', authRequired, attachRole, validateSchema(createBookingSchema), createBooking);
router.get('/bookings/:id', authRequired, validateId(), attachRole, getBooking);
router.put('/bookings/:id', authRequired, validateId(), attachRole, validateSchema(updateBookingStatusSchema), updateBooking);
router.delete('/bookings/:id', authRequired, validateId(), attachRole, deleteBooking);

export default router;
