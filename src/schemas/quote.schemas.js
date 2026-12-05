// src/schemas/quote.schemas.js
import { z } from 'zod';

const objectId = z.string({ message: 'El ID de la cita es obligatorio' })
    .regex(/^[0-9a-fA-F]{24}$/, { message: 'ID de cita inválido' });

export const createQuoteSchema = z.object({
    id_cita: objectId,
    largo_numero: z.number({ message: 'El largo debe ser un número' })
        .int({ message: 'El largo debe ser un número entero' })
        .min(1, { message: 'El largo mínimo es 1' })
        .max(5, { message: 'El largo máximo es 5' }),
    tecnica_base: z.string({ message: 'La técnica base es obligatoria' })
        .trim().min(2, { message: 'La técnica base debe tener al menos 2 caracteres' })
        .max(50, { message: 'Técnica base demasiado larga' }),
    efecto_seleccionado: z.string({ message: 'El efecto seleccionado es obligatorio' })
        .trim().min(2, { message: 'El efecto seleccionado debe tener al menos 2 caracteres' })
        .max(50, { message: 'Efecto demasiado largo' }),
    nivel_pedreria: z.string({ message: 'El nivel de pedrería es obligatorio' })
        .trim().min(1, { message: 'El nivel de pedrería es obligatorio' })
        .max(50, { message: 'Nivel de pedrería demasiado largo' }),
    subtotal_calculado: z.number({ message: 'El subtotal calculado debe ser un número' })
        .positive({ message: 'El subtotal debe ser mayor a 0' })
        .max(100000, { message: 'Subtotal fuera de rango' })
});

export const updateQuoteSchema = createQuoteSchema.omit({ id_cita: true }).partial();
