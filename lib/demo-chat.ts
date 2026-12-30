// Chat de la demo: respuestas guiadas, sin IA ni n8n. Solo memoria temporal; no se guarda nada en disco.
import { SERVICES } from "@/lib/menu";

type State = { party?: number; day?: string; time?: string; booked?: boolean; seen: number };
const states = new Map<string, State>();
const TIMES = SERVICES.flatMap((s) => s.times);
const DAYS = ["hoy", "mañana", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"];
const NUMBERS = ["un", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho"];
const plain = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

export function demoReply(session: string, text: string): string {
  const now = Date.now();
  for (const [k, v] of states) if (now - v.seen > 30 * 60_000) states.delete(k);
  while (states.size > 500) states.delete(states.keys().next().value as string);
  const s = states.get(session) ?? { seen: now };
  s.seen = now;
  states.set(session, s);
  const t = plain(text);

  if (/cancel|anul/.test(t)) {
    const had = s.booked;
    states.set(session, { seen: now });
    return had ? "Hecho: tu reserva de ejemplo está cancelada. ¿Quieres probar otra?" : "No tienes ninguna reserva de ejemplo. Prueba con «mesa para 2 el viernes a las 21:00».";
  }
  if (/persona(?!s)|humano|equipo/.test(t) && !/\d/.test(t)) return "En un restaurante real, aquí avisaría al equipo para que siga la conversación.";
  if (/cinta|como funciona|plato|precio|carta|color/.test(t)) return "Los platos pasan por la cinta y coges el que quieras. El *color del plato* marca el precio. Tienes la lista en «Colores», más abajo en la página.";
  if (/horario|abr[ei]s|cerr/.test(t)) return SERVICES.map((x) => `*${x.label}*: de ${x.times[0]} a ${x.times[x.times.length - 1]}`).join("\n");

  const hour = t.match(/\b(\d{1,2})(?:[:.h](\d{2}))\b|a las? (\d{1,2})\b/);
  let badTime = "";
  if (hour) {
    let h = Number(hour[1] ?? hour[3]);
    if (h >= 1 && h <= 3) h += 12;
    else if (h >= 8 && h <= 10) h += 12;
    const v = `${String(h).padStart(2, "0")}:${hour[2] ?? "00"}`;
    if (TIMES.includes(v)) s.time = v;
    else badTime = v;
  }
  const rest = hour ? t.replace(hour[0], " ") : t;
  const n = rest.match(/\b(\d{1,2})\b/);
  const word = NUMBERS.findIndex((w) => new RegExp(`(para|somos) ${w}\\b`).test(rest));
  const party = n ? Number(n[1]) : word >= 0 ? word + 1 : 0;
  if (party > 8) return "Por chat reservamos hasta 8 personas. ¿Cuántos seríais?";
  if (party) s.party = party;
  const day = DAYS.find((d) => new RegExp(`\\b${plain(d)}\\b`).test(t));
  if (day) s.day = day;

  if (badTime) return `A las ${badTime} no hay turno. Puedes elegir: ${TIMES.join(", ")}.`;
  if (!hour && !party && !day) return "Soy una demo con respuestas de ejemplo. Prueba con «mesa para 2 el viernes a las 21:00», «¿cómo funciona la cinta?» o «cancelar».";
  if (!s.party) return "¿Para cuántas personas?";
  if (!s.day) return `Mesa para ${s.party}. ¿Qué día?`;
  if (!s.time) return `Perfecto, ${s.day}. ¿A qué hora? Tenemos: ${TIMES.join(", ")}.`;
  const changed = s.booked;
  s.booked = true;
  return `${changed ? "Cambiada" : "Reserva de ejemplo hecha"}: *mesa para ${s.party}, ${s.day}, ${s.time}*. 🍣\nEn un restaurante real quedaría apuntada en su calendario. Escribe «cancelar» o dime otra hora para cambiarla.`;
}
