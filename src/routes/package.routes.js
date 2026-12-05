import { Router } from 'express';
import { authRequired } from '../middlewares/validateToken.js';
import { isAdmin } from '../middlewares/isAdmin.js';
import { validateId } from '../middlewares/validateId.js';
import { validateSchema } from '../middlewares/validateSchema.js';
import { createPackageSchema, updatePackageSchema } from '../schemas/package.schemas.js';
import { uploadToCloudinary, uploadToCloudinaryOptional } from '../middlewares/uploadImage.js';
import {
    getPackages, createPackage, getPackage, updatePackage, deletePackage
} from '../controllers/package.controller.js';

const router = Router();

// Rutas públicas (cualquier cliente puede ver el catálogo sin iniciar sesión)
router.get('/packages', getPackages);
router.get('/packages/:id', validateId(), getPackage);

// Rutas exclusivas del Administrador
router.post('/packages', authRequired, isAdmin, uploadToCloudinary, validateSchema(createPackageSchema), createPackage);
router.put('/packages/:id', authRequired, validateId(), isAdmin, uploadToCloudinaryOptional, validateSchema(updatePackageSchema), updatePackage);
router.delete('/packages/:id', authRequired, validateId(), isAdmin, deletePackage);

export default router;
