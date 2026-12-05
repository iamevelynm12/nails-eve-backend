// src/schemas/payment.schemas.js
import { z } from 'zod';

export const createPaymentSchema = z.object({
    id_cita: z.string({ message: 'El ID de la cita es obligatorio' })
        .regex(/^[0-9a-fA-F]{24}$/, { message: 'ID de cita inválido' }),
    monto_abonado: z.number({ message: 'El monto abonado debe ser un número' })
        .positive({ message: 'El monto abonado debe ser mayor a 0' })
        .max(100000, { message: 'Monto fuera de rango' }),
    metodo_pago: z.enum(['SPEI', 'Tarjeta', 'Efectivo'], { message: 'Método de pago no válido' }),
    comprobante_url: z.string().url({ message: 'Debe ser una URL válida para el comprobante' }).optional()
}).refine((p) => p.metodo_pago !== 'SPEI' || !!p.comprobante_url, {
    message: 'Para transferencia SPEI es obligatorio adjuntar el comprobante',
    path: ['comprobante_url']
});

// Solo el administrador cambia el estatus del pago
export const updatePaymentStatusSchema = z.object({
    estatus_pago: z.enum(['Pendiente', 'Verificado', 'Rechazado'], { message: 'Estatus de pago no válido' })
}).strict({ message: 'Solo se permite actualizar el estatus del pago' });
