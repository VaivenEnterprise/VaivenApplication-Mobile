import type { ItemCardData } from '@/features/items';
import { es } from '@/i18n/es-MX';

// Datos fijos de las vistas de ejemplo: no vienen del servidor ni se envían a él.

const t = es.demo.items;

export const DEMO_ITEMS: readonly ItemCardData[] = [
  {
    id: 'demo-taladro',
    title: t.drill,
    modality: 'rent',
    pricePerDayCents: 9000,
    thumbUrl: null,
    distanceKm: 1,
    ratingAverage: 4.9,
  },
  {
    id: 'demo-escalera',
    title: t.ladder,
    modality: 'loan',
    pricePerDayCents: 0,
    thumbUrl: null,
    distanceKm: 2,
    ratingAverage: 4.8,
  },
  {
    id: 'demo-podadora',
    title: t.mower,
    modality: 'rent',
    pricePerDayCents: 15000,
    thumbUrl: null,
    distanceKm: 3,
    ratingAverage: 4.7,
  },
  {
    id: 'demo-campana',
    title: t.tent,
    modality: 'rent',
    pricePerDayCents: 12000,
    thumbUrl: null,
    distanceKm: 2,
    ratingAverage: 5,
  },
];

export const DEMO_MY_ITEMS: readonly ItemCardData[] = [
  { ...DEMO_ITEMS[0]!, status: 'active' },
  { ...DEMO_ITEMS[1]!, status: 'paused' },
];
