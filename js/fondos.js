// Generado por tools/build_assets.py. Puedes cambiar los nombres ("nombre") a mano.
export const FONDOS = [
  {
    "slug": "spawn",
    "nombre": "El spawn",
    "foco": "50% 45%",
    "color": "#917663"
  },
  {
    "slug": "estadio-afuera",
    "nombre": "El estadio al atardecer",
    "foco": "52% 50%",
    "color": "#c6ac9e"
  },
  {
    "slug": "estadio-arriba",
    "nombre": "El estadio desde arriba",
    "foco": "50% 50%",
    "color": "#37373f"
  },
  {
    "slug": "tienda",
    "nombre": "La tienda del spawn",
    "foco": "62% 50%",
    "color": "#7a8486"
  },
  {
    "slug": "aldea-colinas",
    "nombre": "Aldea en las colinas",
    "foco": "35% 55%",
    "color": "#9f8e85"
  },
  {
    "slug": "pueblo",
    "nombre": "El pueblo",
    "foco": "45% 55%",
    "color": "#b0a2a4"
  },
  {
    "slug": "cerezos",
    "nombre": "Bosque de cerezos",
    "foco": "50% 60%",
    "color": "#a9a0aa"
  },
  {
    "slug": "selva",
    "nombre": "La selva",
    "foco": "35% 60%",
    "color": "#7c938f"
  },
  {
    "slug": "coliseo",
    "nombre": "Coliseo junto al mar",
    "foco": "30% 50%",
    "color": "#838f92"
  },
  {
    "slug": "bosque-azul",
    "nombre": "Bosque de flores azules",
    "foco": "50% 55%",
    "color": "#4f535d"
  },
  {
    "slug": "sabana",
    "nombre": "La sabana",
    "foco": "50% 55%",
    "color": "#787262"
  },
  {
    "slug": "tundra",
    "nombre": "Tundra helada",
    "foco": "50% 60%",
    "color": "#8e9bb5"
  },
  {
    "slug": "ruinas-nevadas",
    "nombre": "Ruinas nevadas",
    "foco": "35% 60%",
    "color": "#8d8e87"
  },
  {
    "slug": "tierras-muertas",
    "nombre": "Tierras muertas",
    "foco": "50% 60%",
    "color": "#68645b"
  },
  {
    "slug": "noche",
    "nombre": "Noche en la aldea",
    "foco": "40% 60%",
    "color": "#141b20"
  }
];
export const fondo = (slug) => FONDOS.find((f) => f.slug === slug) || FONDOS[0];
export const urlFondo = (slug, ancho = 1920) => `img/fondos/${fondo(slug).slug}-${ancho}.webp`;
export const srcsetFondo = (slug) => [480, 960, 1920].map((a) => `${urlFondo(slug, a)} ${a}w`).join(', ');
