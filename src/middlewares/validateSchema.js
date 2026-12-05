// src/middlewares/validateSchema.js
// Valida req.body con Zod y REEMPLAZA el body por los datos ya limpios:
// los campos que no estén en el esquema se descartan (evita mass assignment).
export const validateSchema = (schema) => (req, res, next) => {
    const result = schema.safeParse(req.body ?? {});
    if (!result.success) {
        return res.status(400).json({
            message: result.error.issues.map((err) => err.message)
        });
    }
    req.body = result.data;
    next();
};

// Igual que validateSchema pero para parámetros de la URL (?date=...)
export const validateQuery = (schema) => (req, res, next) => {
    const result = schema.safeParse(req.query ?? {});
    if (!result.success) {
        return res.status(400).json({
            message: result.error.issues.map((err) => err.message)
        });
    }
    next();
};
