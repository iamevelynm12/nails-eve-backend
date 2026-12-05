// src/controllers/package.controller.js
import Package from '../models/package.model.js';

// Obtener todos los paquetes del catálogo
export const getPackages = async (req, res) => {
    try {
        const packages = await Package.find();
        res.json(packages);
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: ['Error al obtener los paquetes'] });
    }
};

// Crear un nuevo paquete con imagen
export const createPackage = async (req, res) => {
    try {
        const { nombre_paquete, descripcion, precio_base, duracion_minutos } = req.body;

        // Validar que el middleware haya subido la imagen correctamente
        if (!req.image) {
            return res.status(400).json({ message: ['La imagen es obligatoria'] });
        }

        const newPackage = new Package({
            nombre_paquete,
            descripcion,
            precio_base,
            duracion_minutos,
            imagen_url: req.image // Asignamos la URL segura que viene de Cloudinary
        });

        const savedPackage = await newPackage.save();
        res.json(savedPackage);
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: ['Error al crear el paquete'] });
    }
};

// Obtener un paquete por su ID
export const getPackage = async (req, res) => {
    try {
        const packageFound = await Package.findById(req.params.id);
        if (!packageFound) {
            return res.status(404).json({ message: ['Paquete no encontrado'] });
        }
        res.json(packageFound);
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: ['Error al obtener el paquete'] });
    }
};

// Actualizar un paquete (con opción de actualizar la imagen)
export const updatePackage = async (req, res) => {
    try {
        const dataToUpdate = { ...req.body };

        // Si el usuario envió una nueva imagen en la actualización, la reasignamos
        if (req.image) {
            dataToUpdate.imagen_url = req.image;
        }

        const updatedPackage = await Package.findByIdAndUpdate(
            req.params.id, 
            dataToUpdate, 
            { new: true }
        );

        if (!updatedPackage) {
            return res.status(404).json({ message: ['Paquete no encontrado para actualizar'] });
        }
        res.json(updatedPackage);
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: ['Error al actualizar el paquete'] });
    }
};

// Eliminar un paquete
export const deletePackage = async (req, res) => {
    try {
        const deletedPackage = await Package.findByIdAndDelete(req.params.id);
        if (!deletedPackage) {
            return res.status(404).json({ message: ['Paquete no encontrado para eliminar'] });
        }
        return res.sendStatus(204);
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: ['Error al eliminar el paquete'] });
    }
};