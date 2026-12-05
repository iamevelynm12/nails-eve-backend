// src/models/quote.model.js
import mongoose from 'mongoose';

const quoteSchema = new mongoose.Schema({
    id_cita: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Booking',
        required: true
    },
    largo_numero: {
        type: Number,
        required: true
    },
    tecnica_base: {
        type: String,
        required: true,
        trim: true
    },
    efecto_seleccionado: {
        type: String,
        required: true,
        trim: true
    },
    nivel_pedreria: {
        type: String,
        required: true,
        trim: true
    },
    subtotal_calculado: {
        type: Number,
        required: true
    }
}, {
    timestamps: true
});

export default mongoose.model('Quote', quoteSchema);