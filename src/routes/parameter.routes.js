// src/routes/parameter.routes.js
import { Router } from 'express';
import { authRequired } from '../middlewares/validateToken.js';
import { isAdmin } from '../middlewares/isAdmin.js';
import { validateId } from '../middlewares/validateId.js';
import { validateSchema } from '../middlewares/validateSchema.js';
import { createParameterSchema, updateParameterSchema } from '../schemas/parameter.schemas.js';
import {
    getParameters, createParameter, getParameter, updateParameter, deleteParameter
} from '../controllers/parameter.controller.js';

const router = Router();

// Lectura pública (el cotizador la necesita); escritura solo Administrador
router.get('/parameters', getParameters);
router.get('/parameters/:id', validateId(), getParameter);
router.post('/parameters', authRequired, isAdmin, validateSchema(createParameterSchema), createParameter);
router.put('/parameters/:id', authRequired, validateId(), isAdmin, validateSchema(updateParameterSchema), updateParameter);
router.delete('/parameters/:id', authRequired, validateId(), isAdmin, deleteParameter);

export default router;
