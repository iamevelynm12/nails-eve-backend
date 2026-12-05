// src/controllers/booking.controller.js
import Booking from '../models/booking.model.js';
import Quote from '../models/quote.model.js';
import { HORARIOS } from '../schemas/booking.schemas.js';
import { priceDesign, PricingError } from '../libs/pricing.js';

// Citas: el administrador ve todas (con filtros); el cliente solo las suyas
export const getBookings = async (req, res) => {
    try {
        const filter = req.isAdmin ? {} : { user: req.user.id };
        // Filtros solo con valores simples (string) para evitar inyección de operadores
        if (req.isAdmin) {
            if (typeof req.query.status === 'string' && ['Pendiente', 'Confirmada', 'Completada', 'Cancelada'].includes(req.query.status)) {
                filter.status = req.query.status;
            }
            if (typeof req.query.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(req.query.date)) {
                filter.date = req.query.date;
            }
        }
        const bookings = await Booking.find(filter).sort({ date: 1, time: 1 }).populate('user', 'username email');
        res.json(bookings);
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: ['Error al obtener las citas'] });
    }
};

// Horarios libres de un día (consulta para el calendario de reservación)
export const getAvailability = async (req, res) => {
    try {
        const { date } = req.query;
        const ocupadas = await Booking.find({ date, status: { $in: ['Pendiente', 'Confirmada'] } }).select('time -_id');
        const ocupados = ocupadas.map((b) => b.time);
        res.json({
            date,
            available: HORARIOS.filter((h) => !ocupados.includes(h)),
            booked: ocupados
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: ['Error al consultar disponibilidad'] });
    }
};

// Vista previa de precio calculada por el servidor (POST /api/quotes/preview)
export const previewPrice = async (req, res) => {
    try {
        const priced = await priceDesign(req.body);
        res.json({
            total: priced.total,
            deposit: Math.round(priced.total * 0.5),
            details: priced.details
        });
    } catch (error) {
        if (error instanceof PricingError) return res.status(error.status).json({ message: [error.message] });
        console.log(error);
        res.status(500).json({ message: ['Error al calcular el precio'] });
    }
};

// Crear cita: nombre y correo salen de la sesión; total, anticipo y cotización los calcula el servidor
export const createBooking = async (req, res) => {
    let savedBooking = null;
    try {
        const { date, time, method, receipt, payFull } = req.body;

        const priced = await priceDesign(req.body);
        const deposit = payFull ? priced.total : Math.round(priced.total * 0.5);

        const ocupada = await Booking.findOne({ date, time, status: { $in: ['Pendiente', 'Confirmada'] } });
        if (ocupada) {
            return res.status(409).json({ message: ['Ese horario ya está ocupado, elige otro'] });
        }

        savedBooking = await new Booking({
            client: req.currentUser.username,
            email: req.currentUser.email,
            date, time,
            packageName: priced.packageName,
            details: priced.details,
            total: priced.total,
            deposit,
            method,
            receipt: receipt || '',
            user: req.user.id
        }).save();

        // La cotización queda guardada junto con la cita (tabla COTIZACIONES)
        await new Quote({ id_cita: savedBooking._id, ...priced.quote }).save();

        return res.status(201).json(savedBooking);
    } catch (error) {
        if (savedBooking?.deleteOne) await savedBooking.deleteOne().catch(() => {});
        if (error instanceof PricingError) return res.status(error.status).json({ message: [error.message] });
        if (error.code === 11000) {
            return res.status(409).json({ message: ['Ese horario ya está ocupado, elige otro'] });
        }
        console.log(error);
        return res.status(500).json({ message: ['Error al crear la reservación'] });
    }
};

// Obtener una cita: solo su dueña o el administrador
export const getBooking = async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.id).populate('user', 'username email');
        if (!booking) return res.status(404).json({ message: ['Cita no encontrada'] });
        if (!req.isAdmin && String(booking.user._id) !== String(req.user.id)) {
            return res.status(403).json({ message: ['No tienes permiso para ver esta cita'] });
        }
        res.json(booking);
    } catch (error) {
        res.status(500).json({ message: ['Error al obtener la cita'] });
    }
};

// Actualizar estatus: el administrador cualquiera; el cliente solo puede cancelar la suya
export const updateBooking = async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.id);
        if (!booking) return res.status(404).json({ message: ['Cita no encontrada'] });

        const { status } = req.body;
        if (!req.isAdmin) {
            if (String(booking.user) !== String(req.user.id)) {
                return res.status(403).json({ message: ['No tienes permiso para modificar esta cita'] });
            }
            if (status !== 'Cancelada') {
                return res.status(403).json({ message: ['Solo puedes cancelar tu cita'] });
            }
        }
        booking.status = status;
        await booking.save();
        res.json(booking);
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: ['Error al actualizar la cita'] });
    }
};

// Cancelar (baja lógica: se conserva el historial y se libera el horario)
export const deleteBooking = async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.id);
        if (!booking) return res.status(404).json({ message: ['Cita no encontrada'] });
        if (!req.isAdmin && String(booking.user) !== String(req.user.id)) {
            return res.status(403).json({ message: ['No tienes permiso para cancelar esta cita'] });
        }
        booking.status = 'Cancelada';
        await booking.save();
        res.json(booking);
    } catch (error) {
        res.status(500).json({ message: ['Error al cancelar la cita'] });
    }
};
