// src/controllers/payment.controller.js
import Payment from '../models/payment.model.js';
import Booking from '../models/booking.model.js';
import { BANK_INFO } from '../config.js';

// Ids de las citas que pertenecen al usuario (para filtrar pagos/cotizaciones)
const myBookingIds = async (userId) => (await Booking.find({ user: userId }).select('_id')).map((b) => b._id);

export const getPayments = async (req, res) => {
    try {
        const filter = req.isAdmin ? {} : { id_cita: { $in: await myBookingIds(req.user.id) } };
        const payments = await Payment.find(filter).sort({ createdAt: -1 }).populate('id_cita');
        res.json(payments);
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: ['Error al obtener los pagos'] });
    }
};

// Registrar pago: solo sobre una cita propia; el estatus SIEMPRE inicia en Pendiente
export const createPayment = async (req, res) => {
    try {
        const { id_cita, monto_abonado, metodo_pago, comprobante_url } = req.body;

        const booking = await Booking.findById(id_cita);
        if (!booking) return res.status(404).json({ message: ['La cita no existe'] });
        if (!req.isAdmin && String(booking.user) !== String(req.user.id)) {
            return res.status(403).json({ message: ['No puedes registrar pagos en una cita ajena'] });
        }
        // El monto lo fija el servidor al crear la cita: no se puede pagar menos ni más
        if (monto_abonado !== booking.deposit) {
            return res.status(400).json({ message: [`El monto del anticipo para esta cita es $${booking.deposit} MXN`] });
        }

        const savedPayment = await new Payment({
            id_cita, monto_abonado, metodo_pago,
            comprobante_url: comprobante_url || '',
            estatus_pago: 'Pendiente'
        }).save();
        res.status(201).json(savedPayment);
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: ['Error al registrar el pago'] });
    }
};

// Subida del comprobante (imagen): devuelve la URL segura para usarla en POST /payments
export const uploadReceipt = (req, res) => {
    res.status(201).json({ url: req.image });
};

export const getPayment = async (req, res) => {
    try {
        const payment = await Payment.findById(req.params.id).populate('id_cita');
        if (!payment) return res.status(404).json({ message: ['Pago no encontrado'] });
        if (!req.isAdmin && String(payment.id_cita?.user) !== String(req.user.id)) {
            return res.status(403).json({ message: ['No tienes permiso para ver este pago'] });
        }
        res.json(payment);
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: ['Error al obtener el pago'] });
    }
};

// Solo administrador: validar o rechazar el comprobante. Si se verifica, la cita se confirma.
export const updatePayment = async (req, res) => {
    try {
        const payment = await Payment.findById(req.params.id);
        if (!payment) return res.status(404).json({ message: ['Pago no encontrado'] });

        payment.estatus_pago = req.body.estatus_pago;
        await payment.save();

        if (payment.estatus_pago === 'Verificado') {
            await Booking.findByIdAndUpdate(payment.id_cita, { status: 'Confirmada' });
        }
        res.json(payment);
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: ['Error al actualizar el pago'] });
    }
};

export const deletePayment = async (req, res) => {
    try {
        const deleted = await Payment.findByIdAndDelete(req.params.id);
        if (!deleted) return res.status(404).json({ message: ['Pago no encontrado'] });
        return res.sendStatus(204);
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: ['Error al eliminar el pago'] });
    }
};

// Datos para la transferencia SPEI. Solo para usuarias con sesión iniciada.
export const getPaymentInfo = (req, res) => {
    const { banco, titular, clabe } = BANK_INFO;
    if (!banco || !titular || !/^\d{18}$/.test(clabe)) {
        return res.status(503).json({ message: ['Los datos bancarios aún no están configurados'] });
    }
    res.json({ banco, titular, clabe });
};
