// Demo sin servidor: imita las respuestas de la API en el navegador. No se envía ni se guarda nada.
import { demoReply } from "@/lib/demo-chat";

export const DEMO_TABLE = { mesa: 4, t: "demo" };
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

export async function demoSend(body: { date?: string; time?: string }): Promise<{ ok: boolean; message: string }> {
  await wait(500);
  if (body.date && body.time && new Date(`${body.date}T${body.time}:00`) < new Date()) return { ok: false, message: "Esa hora ya ha pasado." };
  return { ok: true, message: "" };
}

export async function demoChat(text: string) {
  await wait(600);
  return demoReply("visitante", text);
}
