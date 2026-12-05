// src/schemas/booking.schemas.js
import { z } from 'zod';

// Horarios de atención del estudio: 10:00 a 18:00 en bloques de 30 minutos
export const HORARIOS = [
    '10:00', '10:30', '11:00', '11:30', '12:00', '12:30', '13:00', '13:30',
    '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00', '17:30', '18:00'
];

const dateString = z.string({ message: 'La fecha es obligatoria' })
    .regex(/^\d{4}-\d{2}-\d{2}$/, { message: 'La fecha debe tener formato AAAA-MM-DD' })
    .refine((d) => !Number.isNaN(new Date(`${d}T00:00:00`).getTime()), { message: 'Fecha inválida' })
    .refine((d) => {
        const hoy = new Date(); hoy.setHours(0, 0, 0, 0);
        return new Date(`${d}T00:00:00`) >= hoy;
    }, { message: 'No se pueden agendar citas en fechas pasadas' })
    .refine((d) => {
        const limite = new Date(); limite.setDate(limite.getDate() + 90);
        return new Date(`${d}T00:00:00`) <= limite;
    }, { message: 'Solo se puede agendar con máximo 90 días de anticipación' });

const objectId = (label) => z.string({ message: `${label} es obligatorio` })
    .regex(/^[0-9a-fA-F]{24}$/, { message: `${label} no es válido` });
const optionalObjectId = (label) => z.string()
    .regex(/^[0-9a-fA-F]{24}$/, { message: `${label} no es válido` }).optional();

// El cliente solo envía los IDs de lo que eligió. El total y el anticipo los calcula el servidor.
export const createBookingSchema = z.object({
    date: dateString,
    time: z.enum(HORARIOS, { message: 'Horario no disponible (10:00 a 18:00, cada 30 min)' }),
    packageId: objectId('El paquete'),
    materialId: objectId('El material'),
    lengthId: objectId('El largo'),
    effectId: optionalObjectId('El efecto'),
    gemId: optionalObjectId('La pedrería'),
    payFull: z.boolean({ message: 'payFull debe ser verdadero o falso' }).optional().default(false),
    method: z.enum(['SPEI', 'Tarjeta', 'Efectivo'], { message: 'El método de pago debe ser SPEI, Tarjeta o Efectivo' }),
    receipt: z.string().url({ message: 'El comprobante debe ser una URL válida' }).optional()
});

// Para mostrar el precio en el cotizador (el servidor es quien lo calcula)
export const quotePreviewSchema = z.object({
    packageId: objectId('El paquete'),
    materialId: objectId('El material'),
    lengthId: objectId('El largo'),
    effectId: optionalObjectId('El efecto'),
    gemId: optionalObjectId('La pedrería')
});

// El cliente solo puede cancelar; el administrador cambia el estatus
export const updateBookingStatusSchema = z.object({
    status: z.enum(['Pendiente', 'Confirmada', 'Completada', 'Cancelada'], { message: 'Estatus no válido' })
}).strict({ message: 'Solo se permite actualizar el estatus' });

export const availabilityQuerySchema = z.object({
    date: dateString
});
