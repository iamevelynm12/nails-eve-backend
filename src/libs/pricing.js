// src/libs/pricing.js
// El PRECIO SE CALCULA SIEMPRE EN EL SERVIDOR a partir del catálogo y los parámetros guardados.
// El navegador solo envía los IDs elegidos; nunca el total.
import Package from '../models/package.model.js';
import Parameter from '../models/parameter.model.js';

export class PricingError extends Error {
    constructor(status, message) {
        super(message);
        this.status = status;
    }
}

export async function priceDesign({ packageId, materialId, lengthId, effectId, gemId }) {
    const pkg = await Package.findById(packageId);
    if (!pkg) throw new PricingError(404, 'El paquete seleccionado no existe');

    const ids = [materialId, lengthId, effectId, gemId].filter(Boolean);
    const params = await Parameter.find({ _id: { $in: ids } });
    const byId = new Map(params.map((p) => [String(p._id), p]));

    const pick = (id, categoria, label, required) => {
        if (!id) {
            if (required) throw new PricingError(400, `Selecciona ${label}`);
            return null;
        }
        const p = byId.get(String(id));
        if (!p) throw new PricingError(404, `La opción de ${label} no existe`);
        if (p.categoria !== categoria) throw new PricingError(400, `La opción elegida no corresponde a ${label}`);
        return p;
    };

    const material = pick(materialId, 'Material', 'el material', true);
    const largo = pick(lengthId, 'Largo', 'el largo', true);
    const efecto = pick(effectId, 'Efecto', 'el efecto', false);
    const pedreria = pick(gemId, 'Pedreria', 'la pedrería', false);

    const extras = [material, largo, efecto, pedreria].filter(Boolean);
    const total = Math.round((pkg.precio_base + extras.reduce((acc, p) => acc + p.precio_adicional, 0)) * 100) / 100;

    const largoNumero = Math.min(5, Math.max(1, parseInt(String(largo.nombre_opcion).replace(/\D/g, ''), 10) || 1));
    const efectoName = efecto?.nombre_opcion || 'Sin efecto';
    const pedreriaName = pedreria?.nombre_opcion || 'Sin pedrería';

    return {
        packageName: pkg.nombre_paquete,
        details: `${material.nombre_opcion}, ${largo.nombre_opcion}, ${efectoName}, ${pedreriaName}`,
        total,
        quote: {
            largo_numero: largoNumero,
            tecnica_base: material.nombre_opcion,
            efecto_seleccionado: efectoName,
            nivel_pedreria: pedreriaName,
            subtotal_calculado: total
        }
    };
}
