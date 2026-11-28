# ALEXANDRA — The Y2K Experience (invitación digital)
React + Vite + TypeScript. Todo se edita en **`src/config.ts`**.

## Local
```
npm install
npm run dev      # http://localhost:5173
npm run build    # genera /dist
```

## 1. Agregar tus fotos
Copia tus fotos a `public/images/alexandra/` con los nombres `01.jpg` … `06.jpg` (o cambia/añade líneas en `config.photos`; `ratio` = proporción, `rot` = giro). Si falta un archivo se ve un marcador "TU FOTO AQUÍ". Cualquier proporción funciona (se recorta sin deformar).

## 2. Outfits
Fotos en `public/images/outfits/` y `public/images/accessories/`; los nombres esperados están en `config.lookbook`. Cambia o añade rutas en `images`.

## 3. Fecha
En `config.ts` pon `eventYear: 2026` (o el año real). Sin año, el contador muestra un aviso (no se inventa). Zona horaria `tz` = Perú (-05:00). Enlace exacto de Maps en `mapsUrl`.

## 4. Canciones
Pon tus MP3 (o enlaces autorizados) en `public/music/` y rellena `tracks: [{title, artist, src:"/music/x.mp3"}]`. Sin canciones, el reproductor lo indica y no hay botón de sonido. Nunca se reproduce audio sin tocar.

## 5. RSVP con Supabase
1. Crea proyecto en supabase.com → SQL Editor:
```sql
create table rsvps(id bigint generated always as identity primary key, created_at timestamptz default now(),
 name text not null check(char_length(name) between 4 and 80), attending boolean not null,
 guests int not null check(guests between 0 and 5), message text check(char_length(message)<=300));
alter table rsvps enable row level security;
create policy "insert only" on rsvps for insert to anon with check (true);
```
(Solo se permite insertar; tú lees las respuestas en Table Editor.)
2. Copia `.env.example` a `.env` y completa `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` (Settings → API).
3. En Vercel/Netlify añade esas dos variables en el panel. Sin ellas, el formulario muestra "modo demostración" y NO guarda.
Anti-duplicados: botón bloqueado al enviar + marca en el navegador (es básica; para control estricto añade un índice único).

## 6. Publicar
**Vercel**: sube la carpeta a GitHub → vercel.com → New Project → importa (Framework: Vite) → añade variables → Deploy. El enlace `*.vercel.app` es el que compartes.
**Netlify**: build `npm run build`, publish `dist`.
