import type { PublicProjectsDto } from '../../shared/dto/public.dto';

/**
 * Contenido editable del tablero público (HU-12).
 * Pendiente por definir con la fundación quién lo edita; por ahora vive en código.
 */

const project = (id: string, name: string, description: string) => ({ id, name, description, allocatedXlm: null });

/**
 * Los seis proyectos iniciales sin montos. Se muestran cuando el backend no responde,
 * para que el tablero público siempre explique en qué se usa el dinero (HU-12).
 */
export const STATIC_PUBLIC_PROJECTS: PublicProjectsDto = {
  projects: [
    project('seguridad-social', 'Seguridad social', 'Aportes a salud, pensión y riesgos laborales de las personas que trabajan en la fundación.'),
    project('salarios', 'Salarios', 'Pago puntual del equipo que atiende los programas todos los días.'),
    project('servicios-arriendo', 'Servicios y arriendo', 'Luz, agua, internet y el arriendo del lugar donde funciona la fundación.'),
    project('otros-costos', 'Otros costos y variables', 'Gastos del día a día que cambian cada mes, como papelería, aseo y mantenimiento.'),
    project('servicios-adicionales', 'Servicios adicionales (transporte y actividades)', 'Transporte y actividades para las familias, como salidas y talleres.'),
    project('tangibles', 'Tangibles (propiedad, planta y equipo)', 'Compra de bienes duraderos, como muebles, equipos y adecuaciones.'),
  ],
  unassignedXlm: null,
};
