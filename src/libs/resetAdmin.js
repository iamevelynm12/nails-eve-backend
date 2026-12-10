// npm run reset-admin: actualiza correo, usuario y contraseña de la administradora con lo del .env
import mongoose from 'mongoose';
import bcryptjs from 'bcryptjs';
import { MONGO_URI } from '../config.js';
import User from '../models/user.models.js';
import Role from '../models/roles.models.js';

const run = async () => {
    await mongoose.connect(MONGO_URI);

    const roleName = process.env.SETUP_ROLE_ADMIN || 'admin';
    const role = await Role.findOne({ role: roleName });
    if (!role) throw new Error(`No existe el rol "${roleName}". Corre primero: npm run setup`);

    const username = process.env.SETUP_ADMIN_USERNAME;
    const email = (process.env.SETUP_ADMIN_EMAIL || '').trim().toLowerCase();
    const pwd = process.env.SETUP_ADMIN_PWD;
    if (!username || !email || !pwd) throw new Error('Faltan SETUP_ADMIN_USERNAME, SETUP_ADMIN_EMAIL o SETUP_ADMIN_PWD en el .env');

    const password = await bcryptjs.hash(pwd, 12);
    let admin = await User.findOne({ role: role._id });
    if (admin) {
        admin.username = username;
        admin.email = email;
        admin.password = password;
    } else {
        admin = new User({ username, email, password, role: role._id });
    }
    await admin.save();
    console.log(`Administradora lista. Inicia sesión con: ${admin.email}`);
    await mongoose.disconnect();
};

run().catch((e) => { console.error('Error:', e.message); process.exit(1); });