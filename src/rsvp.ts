const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
export const rsvpConfigured = Boolean(url && key);
export type Rsvp = { name: string; attending: boolean; guests: number; message: string };
export async function saveRsvp(d: Rsvp) {
  if (!rsvpConfigured) throw new Error("demo");
  const r = await fetch(`${url}/rest/v1/rsvps`, {
    method: "POST",
    headers: { apikey: key!, "Content-Type": "application/json", Prefer: "return=minimal" },
    body: JSON.stringify(d),
  });
  if (!r.ok) throw new Error("save-failed");
}