// src/models/parameter.model.js
import mongoose from 'mongoose';

const parameterSchema = new mongoose.Schema({
    categoria: {
        type: String,
        required: true,
        trim: true
    },
    nombre_opcion: {
        type: String,
        required: true,
        trim: true
    },
    precio_adicional: {
        type: Number,
        required: true,
        default: 0
    }
}, {
    timestamps: true
});

export default mongoose.model('Parameter', parameterSchema);