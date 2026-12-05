import { z } from 'zod';

export const createPackageSchema = z.object({
    nombre_paquete: z.string({ message: 'El nombre del paquete es obligatorio' })
        .trim()
        .min(3, { message: 'El nombre del paquete debe tener al menos 3 caracteres' })
        .max(100, { message: 'El nombre del paquete no puede exceder 100 caracteres' }),
    descripcion: z.string({ message: 'La descripción es obligatoria' })
        .trim()
        .min(5, { message: 'La descripción debe ser más detallada' })
        .max(500, { message: 'La descripción no puede exceder 500 caracteres' }),
    precio_base: z.coerce.number({ message: 'El precio base debe ser un número' })
        .positive({ message: 'El precio base debe ser mayor a 0' })
        .max(100000, { message: 'Precio fuera de rango' }),
    duracion_minutos: z.coerce.number({ message: 'La duración debe ser un número' })
        .int({ message: 'La duración debe ser un número entero' })
        .positive({ message: 'La duración debe ser mayor a 0' })
        .max(600, { message: 'La duración máxima es de 600 minutos' })
});

// Para PUT: todos los campos son opcionales, pero los que lleguen se validan igual
export const updatePackageSchema = createPackageSchema.partial();
