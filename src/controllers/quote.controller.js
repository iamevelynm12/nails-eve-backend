// src/controllers/quote.controller.js
import Quote from '../models/quote.model.js';
import Booking from '../models/booking.model.js';

const myBookingIds = async (userId) => (await Booking.find({ user: userId }).select('_id')).map((b) => b._id);

export const getQuotes = async (req, res) => {
    try {
        const filter = req.isAdmin ? {} : { id_cita: { $in: await myBookingIds(req.user.id) } };
        const quotes = await Quote.find(filter).sort({ createdAt: -1 });
        res.json(quotes);
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: ['Error al obtener las cotizaciones'] });
    }
};

export const createQuote = async (req, res) => {
    try {
        const booking = await Booking.findById(req.body.id_cita);
        if (!booking) return res.status(404).json({ message: ['La cita no existe'] });
        if (!req.isAdmin && String(booking.user) !== String(req.user.id)) {
            return res.status(403).json({ message: ['No puedes cotizar sobre una cita ajena'] });
        }
        const saved = await new Quote(req.body).save();
        res.status(201).json(saved);
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: ['Error al registrar la cotización'] });
    }
};

export const getQuote = async (req, res) => {
    try {
        const quote = await Quote.findById(req.params.id).populate('id_cita');
        if (!quote) return res.status(404).json({ message: ['Cotización no encontrada'] });
        if (!req.isAdmin && String(quote.id_cita?.user) !== String(req.user.id)) {
            return res.status(403).json({ message: ['No tienes permiso para ver esta cotización'] });
        }
        res.json(quote);
    } catch (error) {
        res.status(500).json({ message: ['Error al obtener la cotización'] });
    }
};

// PUT y DELETE: solo administrador (se aplica en la ruta)
export const updateQuote = async (req, res) => {
    try {
        const quote = await Quote.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
        if (!quote) return res.status(404).json({ message: ['Cotización no encontrada'] });
        res.json(quote);
    } catch (error) {
        res.status(500).json({ message: ['Error al actualizar la cotización'] });
    }
};

export const deleteQuote = async (req, res) => {
    try {
        const quote = await Quote.findByIdAndDelete(req.params.id);
        if (!quote) return res.status(404).json({ message: ['Cotización no encontrada'] });
        res.sendStatus(204);
    } catch (error) {
        res.status(500).json({ message: ['Error al eliminar la cotización'] });
    }
};
