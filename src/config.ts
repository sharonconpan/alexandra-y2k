// ============ CONFIGURACIÓN CENTRAL — edita aquí, no en los componentes ============
export const config = {
  name: "ALEXANDRA",
  age: 22,
  // ⚠️ PON AQUÍ EL AÑO DEL EVENTO (ej. 2026). Mientras sea null, el contador avisa que falta configurarlo.
  eventYear: 2026,
  month: 12, day: 12, hour: 17, minute: 0,
  tz: "-05:00", // Perú
  dateText: "12 de Diciembre • 17:00 hrs",
  place: "Socabaya • Calle República D - 24",
  mapsUrl: "https://maps.app.goo.gl/vh2xh4fYQQu7rm1v5", 
    whatsapp: "51985575386", // Número que recibe las confirmaciones: código de país + número, sin + ni espacios// Pega aquí el enlace exacto de Google Maps. Vacío = búsqueda por dirección.
  dress: "Opcional, ¡pero saca tus mejores lentes de colores, brillos o estilo Burn Book!",
  vip: "Traer un regalo o algo para beber y compartir.",
  tagline: "Main character energy since 2004",
  // Fotos de Alexandra: reemplaza los archivos en public/images/alexandra/ con estos mismos nombres
  // o cambia/añade líneas. ratio = proporción (3/4, 4/5, 1/1...), rot = giro en grados.
  photos: [
    { src: "/images/alexandra/01.jpg", ratio: "3/4", rot: -3 },
    { src: "/images/alexandra/02.jpg", ratio: "4/5", rot: 2 },
    { src: "/images/alexandra/03.jpg", ratio: "1/1", rot: 0 },
    { src: "/images/alexandra/04.jpg", ratio: "3/4", rot: 3 },
    { src: "/images/alexandra/05.jpg", ratio: "4/5", rot: -2 },
    { src: "/images/alexandra/06.jpg", ratio: "3/4", rot: 1 },
  ],
  lookbook: [
    { title: "Y2K GIRL", tags: ["Tops brillantes", "Jeans de tiro bajo", "Minifaldas", "Lentes de colores"], images: ["/images/outfits/y2k-1.jpg", "/images/outfits/y2k-2.jpg"] },
    { title: "CYBER GLAM", tags: ["Prendas metálicas", "Plata y rosa", "Accesorios cromados", "Maquillaje brillante"], images: ["/images/outfits/cyber-1.jpg", "/images/outfits/cyber-2.jpg"] },
    { title: "BURN BOOK VIBES", tags: ["Estética Mean Girls", "Rosa", "Brillos", "Looks atrevidos"], images: ["/images/outfits/burn-1.jpg", "/images/outfits/burn-2.jpg"] },
    { title: "ACCESSORIES", tags: ["Lentes de colores", "Mariposas", "Collares", "Bolsos pequeños", "Accesorios futuristas"], images: ["/images/accessories/acc-1.jpg", "/images/accessories/acc-2.jpg"] },
  ],
  // Canciones: archivos propios en public/music/ o enlaces autorizados. Vacío = reproductor en "sin canciones".
  tracks: [] as { title: string; artist: string; src: string }[],
  // ejemplo: { title: "Mi canción", artist: "Artista", src: "/music/cancion1.mp3" }
};
