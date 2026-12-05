// src/models/payment.model.js
import mongoose from 'mongoose';

const paymentSchema = new mongoose.Schema({
    id_cita: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Booking',
        required: true
    },
    monto_abonado: {
        type: Number,
        required: true
    },
    metodo_pago: {
        type: String,
        enum: ['SPEI', 'Tarjeta', 'Efectivo'],
        required: true
    },
    comprobante_url: {
        type: String,
        default: '',
        trim: true
    },
    estatus_pago: {
        type: String,
        enum: ['Pendiente', 'Verificado', 'Rechazado'],
        default: 'Pendiente',
        required: true
    },
    fecha_transaccion: {
        type: Date,
        default: Date.now,
        required: true
    }
}, {
    timestamps: true
});

export default mongoose.model('Payment', paymentSchema);