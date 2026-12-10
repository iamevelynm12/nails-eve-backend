// src/routes/payment.routes.js
import { Router } from 'express';
import { authRequired } from '../middlewares/validateToken.js';
import { attachRole, isAdmin } from '../middlewares/isAdmin.js';
import { validateId } from '../middlewares/validateId.js';
import { validateSchema } from '../middlewares/validateSchema.js';
import { uploadToCloudinary } from '../middlewares/uploadImage.js';
import { createPaymentSchema, updatePaymentStatusSchema } from '../schemas/payment.schemas.js';
import {
    getPayments, createPayment, getPayment, updatePayment, deletePayment, uploadReceipt, getPaymentInfo
} from '../controllers/payment.controller.js';

const router = Router();

// Datos bancarios (CLABE) del estudio: requiere sesión
router.get('/payments/info', authRequired, getPaymentInfo);

router.get('/payments', authRequired, attachRole, getPayments);
router.post('/payments/receipt', authRequired, uploadToCloudinary, uploadReceipt);   // sube comprobante (imagen)
router.post('/payments', authRequired, attachRole, validateSchema(createPaymentSchema), createPayment);
router.get('/payments/:id', authRequired, validateId(), attachRole, getPayment);
router.put('/payments/:id', authRequired, validateId(), isAdmin, validateSchema(updatePaymentStatusSchema), updatePayment);
router.delete('/payments/:id', authRequired, validateId(), isAdmin, deletePayment);

export default router;
