// src/models/package.model.js
import mongoose from 'mongoose';

const packageSchema = new mongoose.Schema({
    nombre_paquete: {
        type: String,
        required: true,
        trim: true
    },
    descripcion: {
        type: String,
        required: true
    },
    precio_base: {
        type: Number,
        required: true
    },
    duracion_minutos: {
        type: Number,
        required: true
    },
    imagen_url: {
        type: String,
        default: ''
    }
}, {
    timestamps: true
});

export default mongoose.model('Package', packageSchema);