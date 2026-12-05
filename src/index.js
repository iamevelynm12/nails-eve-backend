// src/index.js
import app from './app.js';
import { connectDB } from './db.js';
import { PORT } from './config.js';
import { v2 as cloudinary } from 'cloudinary';

connectDB();

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
});

app.listen(PORT);
console.log(`Servidor corriendo en el puerto ${PORT}`);
