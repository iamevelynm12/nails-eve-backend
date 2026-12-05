// src/routes/quote.routes.js
import { Router } from 'express';
import { authRequired } from '../middlewares/validateToken.js';
import { attachRole, isAdmin } from '../middlewares/isAdmin.js';
import { validateId } from '../middlewares/validateId.js';
import { validateSchema } from '../middlewares/validateSchema.js';
import { createQuoteSchema, updateQuoteSchema } from '../schemas/quote.schemas.js';
import {
    getQuotes, createQuote, getQuote, updateQuote, deleteQuote
} from '../controllers/quote.controller.js';

const router = Router();

router.get('/quotes', authRequired, attachRole, getQuotes);
router.get('/quotes/:id', authRequired, validateId(), attachRole, getQuote);
router.post('/quotes', authRequired, isAdmin, validateSchema(createQuoteSchema), createQuote);   // las cotizaciones las genera el servidor al crear la cita
router.put('/quotes/:id', authRequired, validateId(), isAdmin, validateSchema(updateQuoteSchema), updateQuote);
router.delete('/quotes/:id', authRequired, validateId(), isAdmin, deleteQuote);

export default router;
