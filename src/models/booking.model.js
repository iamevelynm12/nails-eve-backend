// src/models/booking.model.js
import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema({
    client: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        trim: true
    },
    date: {
        type: String,
        required: true
    },
    time: {
        type: String,
        required: true
    },
    packageName: {
        type: String,
        required: true
    },
    details: {
        type: String,
        required: true
    },
    total: {
        type: Number,
        required: true
    },
    deposit: {
        type: Number,
        required: true
    },
    method: {
        type: String,
        enum: ['SPEI', 'Tarjeta', 'Efectivo'],
        required: true
    },
    receipt: {
        type: String,
        default: ''
    },
    status: {
        type: String,
        enum: ['Pendiente', 'Confirmada', 'Completada', 'Cancelada'],
        default: 'Pendiente'
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }
}, {
    timestamps: true
});

// Impide a nivel de base de datos que dos citas activas ocupen el mismo horario (anti-solapamiento)
bookingSchema.index(
    { date: 1, time: 1 },
    { unique: true, partialFilterExpression: { status: { $in: ['Pendiente', 'Confirmada'] } } }
);

export default mongoose.model('Booking', bookingSchema);