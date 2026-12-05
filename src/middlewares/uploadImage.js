import multer from 'multer';
import { v2 as cloudinary } from 'cloudinary';
import { fileTypeFromBuffer } from 'file-type';
import sharp from 'sharp';

// Instanciar multer para procesar la imagen temporalmente en memoria
const storage = multer.memoryStorage();
const upload = multer({
    storage: storage,
    limits: {
        fileSize: 5 * 1024 * 1024, // Límite máximo de 5MB
    }
}).single('image'); // Espera un único archivo en el campo 'image'

const buildUploader = (required) => async (req, res, next) => {
    // Tipos de archivos permitidos para subir a Cloudinary
    const allowedMimes = ['image/jpeg', 'image/png', 'image/webp'];

    upload(req, res, async (err) => {
        try {
            // Manejo de errores devueltos por multer
            if (err) {
                if (err.code === 'LIMIT_FILE_SIZE') {
                    return res.status(400).json({ message: ['Tamaño máximo del archivo excedido'] });
                }
                return res.status(400).json({ message: ['Error al subir la imagen'] });
            }

            // Validar que se haya enviado una imagen en la petición
            if (!req.file) {
                // En actualizaciones la imagen es opcional: si no viene, se conserva la anterior
                if (!required) return next();
                return res.status(400).json({ message: ['Error no se encontró la imagen'] });
            }

            // Obtenemos el tipo mime real del archivo leyendo sus primeros bytes para evitar suplantaciones
            const realType = await fileTypeFromBuffer(req.file.buffer);
            if (!realType || !allowedMimes.includes(realType.mime)) {
                return res.status(400).json({ 
                    message: ['Tipo de archivo no permitido. Solo se permiten imágenes (JPEG, JPG, PNG, WEBP)'] 
                });
            }

            // Reconstruimos la imagen con sharp, limpiando metadatos o scripts ocultos
            const cleanImage = await sharp(req.file.buffer, { limitInputPixels: 4096 * 4996 })
                .rotate() // Respeta la orientación original de la foto
                .toBuffer();

            // Convertimos la imagen limpia a Base64 para poder enviarla a Cloudinary
            const base64Image = cleanImage.toString("base64");
            const dataUri = `data:${realType.mime};base64,${base64Image}`;

            // Subimos la imagen procesada a Cloudinary
            const uploadResponse = await cloudinary.uploader.upload(dataUri, {
                resource_type: 'image',
                allowed_formats: ['jpg', 'png', 'webp'],
            });

            // Cloudinary retorna la URL segura en secure_url; la guardamos en req.image
            req.image = uploadResponse.secure_url;
            next();

        } catch (error) {
            console.log(error);
            return res.status(400).json({ message: ['No se pudo procesar la imagen'] });
        }
    });
};

// Imagen obligatoria (crear paquete / subir comprobante)
export const uploadToCloudinary = buildUploader(true);
// Imagen opcional (editar paquete)
export const uploadToCloudinaryOptional = buildUploader(false);
