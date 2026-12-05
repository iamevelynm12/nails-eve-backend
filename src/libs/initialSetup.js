import Role from '../models/roles.models.js';
import User from '../models/user.models.js';
import bcryptjs from 'bcryptjs';
import dotenv from 'dotenv';
import Package from '../models/package.model.js';
import Parameter from '../models/parameter.model.js';
import { connectDB } from '../db.js';

export const initializeSetup = async () => {
    try {
        dotenv.config();
        connectDB();

        const roleAdmin = process.env.SETUP_ROLE_ADMIN;
        const roleUser = process.env.SETUP_ROLE_USER;

        const countRoles = await Role.estimatedDocumentCount();
        if (countRoles === 0) {
            console.log("Creando roles de usuarios...");
            await Promise.all([
                new Role({ role: roleUser }).save(),
                new Role({ role: roleAdmin }).save()
            ]);
        }

        const setupAdminName = process.env.SETUP_ADMIN_USERNAME;
        const setupPwd = process.env.SETUP_ADMIN_PWD;
        const setupEmail = process.env.SETUP_ADMIN_EMAIL;

        const userAdmin = await User.findOne({ username: setupAdminName });
        if (!userAdmin) {
            console.log("Creando usuario administrador...");
            const roleAdminDB = await Role.findOne({ role: roleAdmin });
            const passwordAdmin = await bcryptjs.hash(setupPwd, 10);

            const newUserAdmin = new User({
                username: setupAdminName,
                email: setupEmail,
                password: passwordAdmin,
                role: roleAdminDB._id
            });

            await newUserAdmin.save();
        }

        // Catálogo y opciones iniciales del cotizador (solo si las colecciones están vacías).
        // Después la administradora los edita desde el panel.
        if ((await Package.estimatedDocumentCount()) === 0) {
            console.log("Cargando paquetes iniciales...");
            await Package.insertMany([
                { nombre_paquete: 'Manicura natural', descripcion: 'Cuidado y esmaltado clásico de uñas naturales.', precio_base: 280, duracion_minutos: 45 },
                { nombre_paquete: 'Gel semipermanente', descripcion: 'Esmaltado en gel de larga duración.', precio_base: 380, duracion_minutos: 60 },
                { nombre_paquete: 'Acrílico clásico', descripcion: 'Extensión en acrílico con acabado limpio.', precio_base: 520, duracion_minutos: 120 },
                { nombre_paquete: 'Soft gel', descripcion: 'Extensión flexible y ligera en soft gel.', precio_base: 480, duracion_minutos: 90 },
                { nombre_paquete: 'Diseño personalizado', descripcion: 'Diseño a mano alzada según tu idea.', precio_base: 650, duracion_minutos: 150 },
                { nombre_paquete: 'Uñas esculturales', descripcion: 'Esculpido profesional con la forma que elijas.', precio_base: 720, duracion_minutos: 150 }
            ]);
        }
        if ((await Parameter.estimatedDocumentCount()) === 0) {
            console.log("Cargando opciones iniciales del cotizador...");
            await Parameter.insertMany([
                { categoria: 'Material', nombre_opcion: 'Acrílico', precio_adicional: 0 },
                { categoria: 'Material', nombre_opcion: 'Gel', precio_adicional: 60 },
                { categoria: 'Material', nombre_opcion: 'Soft gel', precio_adicional: 40 },
                { categoria: 'Largo', nombre_opcion: 'Largo #1', precio_adicional: 0 },
                { categoria: 'Largo', nombre_opcion: 'Largo #2', precio_adicional: 50 },
                { categoria: 'Largo', nombre_opcion: 'Largo #3', precio_adicional: 100 },
                { categoria: 'Largo', nombre_opcion: 'Largo #4', precio_adicional: 150 },
                { categoria: 'Largo', nombre_opcion: 'Largo #5', precio_adicional: 200 },
                { categoria: 'Efecto', nombre_opcion: 'French', precio_adicional: 80 },
                { categoria: 'Efecto', nombre_opcion: 'Cromado', precio_adicional: 120 },
                { categoria: 'Efecto', nombre_opcion: 'Aura', precio_adicional: 100 },
                { categoria: 'Pedreria', nombre_opcion: 'Detalle sutil', precio_adicional: 50 },
                { categoria: 'Pedreria', nombre_opcion: 'Moderada', precio_adicional: 120 },
                { categoria: 'Pedreria', nombre_opcion: 'Full cristales', precio_adicional: 250 }
            ]);
        }

        console.log("Roles, admin y catálogo inicial listos.");
        process.exit(0);
    } catch (error) {
        console.log(error);
        console.log("Error al inicializar los roles de usuario");
        process.exit(1);
    }
};

initializeSetup();