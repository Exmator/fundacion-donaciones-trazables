import type { FundUsageItemDto } from '../../shared/dto/public.dto';

/**
 * Contenido editable del tablero público (HU-12).
 * Pendiente por definir con la fundación quién lo edita; por ahora vive en código.
 */
export const DEFAULT_FUND_USAGE: FundUsageItemDto[] = [
  {
    id: 'seguridad-social',
    title: 'Seguridad social',
    description:
      'Aportes a salud, pensión y riesgos laborales de las personas que trabajan en la fundación, para que cuenten con protección y estabilidad.',
  },
  {
    id: 'salarios',
    title: 'Salarios',
    description:
      'Pago justo y puntual al equipo que atiende los programas todos los días. Su trabajo es lo que hace posible que la ayuda llegue.',
  },
  {
    id: 'servicios-arriendo',
    title: 'Servicios y arriendo',
    description:
      'Luz, agua, internet y el arriendo del lugar donde funciona la fundación. Son los gastos básicos para mantener las puertas abiertas.',
  },
];
