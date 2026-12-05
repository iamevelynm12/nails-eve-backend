// src/schemas/parameter.schemas.js
import { z } from 'zod';

export const CATEGORIAS = ['Material', 'Largo', 'Efecto', 'Pedreria', 'Art'];

export const createParameterSchema = z.object({
    categoria: z.enum(CATEGORIAS, { message: `La categoría debe ser una de: ${CATEGORIAS.join(', ')}` }),
    nombre_opcion: z.string({ message: 'El nombre de la opción es obligatorio' })
        .trim()
        .min(2, { message: 'El nombre de la opción debe tener al menos 2 caracteres' })
        .max(100, { message: 'El nombre de la opción no puede exceder 100 caracteres' }),
    precio_adicional: z.number({ message: 'El precio adicional debe ser un número' })
        .nonnegative({ message: 'El precio adicional no puede ser negativo' })
        .max(100000, { message: 'Precio fuera de rango' })
});

export const updateParameterSchema = createParameterSchema.partial();
