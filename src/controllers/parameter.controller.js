// src/controllers/parameter.controller.js
import Parameter from '../models/parameter.model.js';

// Obtener todos los parámetros del cotizador
export const getParameters = async (req, res) => {
    try {
        const parameters = await Parameter.find();
        res.json(parameters);
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: ['Error al obtener los parámetros'] });
    }
};

// Crear un nuevo parámetro
export const createParameter = async (req, res) => {
    try {
        const { categoria, nombre_opcion, precio_adicional } = req.body;

        const newParameter = new Parameter({
            categoria,
            nombre_opcion,
            precio_adicional
        });

        const savedParameter = await newParameter.save();
        res.json(savedParameter);
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: ['Error al crear el parámetro'] });
    }
};

// Obtener un parámetro por su ID
export const getParameter = async (req, res) => {
    try {
        const parameterFound = await Parameter.findById(req.params.id);
        if (!parameterFound) {
            return res.status(404).json({ message: ['Parámetro no encontrado'] });
        }
        res.json(parameterFound);
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: ['Error al obtener el parámetro'] });
    }
};

// Actualizar un parámetro
export const updateParameter = async (req, res) => {
    try {
        const updatedParameter = await Parameter.findByIdAndUpdate(req.params.id, req.body, { new: true });
        if (!updatedParameter) {
            return res.status(404).json({ message: ['Parámetro no encontrado para actualizar'] });
        }
        res.json(updatedParameter);
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: ['Error al actualizar el parámetro'] });
    }
};

// Eliminar un parámetro
export const deleteParameter = async (req, res) => {
    try {
        const deletedParameter = await Parameter.findByIdAndDelete(req.params.id);
        if (!deletedParameter) {
            return res.status(404).json({ message: ['Parámetro no encontrado para eliminar'] });
        }
        return res.sendStatus(204);
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: ['Error al eliminar el parámetro'] });
    }
};