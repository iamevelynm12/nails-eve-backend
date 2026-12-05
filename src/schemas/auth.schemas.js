// src/schemas/auth.schemas.js
import { z } from 'zod';

export const registerSchema = z.object({
    username: z.string({ message: 'Nombre de usuario requerido' })
        .trim()
        .min(5, { message: 'El nombre de usuario debe tener al menos 5 caracteres' })
        .max(20, { message: 'El nombre de usuario no puede tener más de 20 caracteres' })
        .regex(/^[a-zA-Z0-9_]+$/, { message: 'El nombre de usuario solo puede contener letras, números y guión bajo' }),
    email: z.string({ message: 'Email es requerido' })
        .trim().toLowerCase()
        .max(150, { message: 'Email demasiado largo' })
        .email({ message: 'Formato de email inválido' }),
    password: z.string({ message: 'Contraseña requerida' })
        .min(8, { message: 'La contraseña debe tener al menos 8 caracteres' })
        .max(64, { message: 'La contraseña no puede tener más de 64 caracteres' })
        .regex(/[A-Za-z]/, { message: 'La contraseña debe incluir al menos una letra' })
        .regex(/\d/, { message: 'La contraseña debe incluir al menos un número' })
});

// En login no se revela la política de contraseñas, solo se exige que venga un valor
export const loginSchema = z.object({
    email: z.string({ message: 'Email es requerido' })
        .trim().toLowerCase()
        .email({ message: 'Formato de email inválido' }),
    password: z.string({ message: 'Contraseña requerida' })
        .min(1, { message: 'Contraseña requerida' })
        .max(64, { message: 'Contraseña inválida' })
});
