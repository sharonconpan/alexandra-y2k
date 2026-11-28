import { config as c } from "./config";

export type Rsvp = { name: string; attending: boolean; guests: number; message: string };

export function whatsappUrl(d: Rsvp) {
  const lines = [
    `Hola Alexandra, soy ${d.name}.`,
    d.attending
      ? `✅ Confirmo mi asistencia a tu cumple #${c.age} Y2K.`
      : `❌ No podré asistir a tu cumple #${c.age}.`,
  ];
  if (d.attending) lines.push(`Acompañantes: ${d.guests}`);
  if (d.message) lines.push(`Mensaje: ${d.message}`);
  return `https://wa.me/${c.whatsapp}?text=${encodeURIComponent(lines.join("\n"))}`;
}