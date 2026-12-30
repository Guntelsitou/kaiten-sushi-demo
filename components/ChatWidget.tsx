"use client";

import * as React from "react";
import { demoChat } from "@/lib/demo";

type Msg = { from: "bot" | "me"; text: string };

const WHATSAPP = (process.env.NEXT_PUBLIC_WHATSAPP ?? "").replace(/\D/g, "");
const HELLO: Msg = {
  from: "bot",
  text: "¡Hola! 🍣 Soy el asistente de Kaiten, en versión demo. Puedo reservarte mesa, cambiar o cancelar una reserva y contarte cómo funciona la cinta. ¿Para cuántos y qué día?",
};

/** *negrita* al estilo WhatsApp; el resto se muestra como texto plano (sin HTML). */
function Rich({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\*[^*\n]+\*)/g).map((part, i) =>
        /^\*[^*\n]+\*$/.test(part) ? <strong key={i}>{part.slice(1, -1)}</strong> : <React.Fragment key={i}>{part}</React.Fragment>,
      )}
    </>
  );
}

export default function ChatWidget() {
  const [open, setOpen] = React.useState(false);
  const [msgs, setMsgs] = React.useState<Msg[]>([HELLO]);
  const [draft, setDraft] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const listRef = React.useRef<HTMLDivElement>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [msgs, busy]);
  React.useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const texto = draft.trim();
    if (!texto || busy) return;
    setDraft("");
    setMsgs((m) => [...m, { from: "me", text: texto }]);
    setBusy(true);
    try {
      const answer = await demoChat(texto);
      setMsgs((m) => [...m, { from: "bot", text: answer }]);
    } catch {
      setMsgs((m) => [...m, { from: "bot", text: "Sin conexión. Inténtalo de nuevo en un momento." }]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed right-4 bottom-4 z-50 flex flex-col items-end gap-3 sm:right-6 sm:bottom-6">
      {open && (
        <section
          aria-label="Chat con el asistente de Kaiten"
          className="flex h-[min(560px,calc(100dvh-7rem))] w-[min(380px,calc(100vw-2rem))] flex-col border border-ink bg-paper text-ink shadow-[6px_6px_0_var(--color-ink)]"
        >
          <header className="flex items-center justify-between border-b border-ink bg-ink px-4 py-3 text-paper">
            <div>
              <p className="font-display text-md font-bold leading-tight">Asistente de Kaiten</p>
              <p className="text-xs opacity-80">Reservas y dudas · responde en segundos</p>
            </div>
            <button type="button" onClick={() => setOpen(false)} className="px-2 text-lg leading-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-paper" aria-label="Cerrar el chat">
              ×
            </button>
          </header>

          <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-4" aria-live="polite">
            {msgs.map((m, i) => (
              <p
                key={i}
                className={`max-w-[85%] whitespace-pre-line px-3 py-2 text-sm leading-snug ${
                  m.from === "me" ? "ml-auto bg-accent text-accent-ink" : "border border-rule bg-paper-2"
                }`}
              >
                <Rich text={m.text} />
              </p>
            ))}
            {busy && <p className="w-fit border border-rule bg-paper-2 px-3 py-2 text-sm text-muted">Escribiendo…</p>}
          </div>

          <form onSubmit={send} className="flex border-t border-ink">
            <label htmlFor="chat-input" className="sr-only">
              Tu mensaje
            </label>
            <input
              id="chat-input"
              ref={inputRef}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              maxLength={600}
              autoComplete="off"
              placeholder="Mesa para 2 el viernes a las 21:00…"
              className="min-w-0 flex-1 bg-paper px-4 py-3 text-sm outline-none placeholder:text-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus"
            />
            <button type="submit" disabled={busy || !draft.trim()} className="bg-accent px-4 text-sm font-medium text-accent-ink disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus">
              Enviar
            </button>
          </form>
          <p className="border-t border-rule px-4 py-2 text-[11px] leading-tight text-muted">
            Demo con respuestas guiadas, sin IA. Los mensajes no se guardan: no escribas datos reales.
          </p>
        </section>
      )}

      <div className="flex gap-2">
        {WHATSAPP && (
          <a
            href={`https://wa.me/${WHATSAPP}`}
            target="_blank"
            rel="noopener noreferrer"
            className="border border-ink bg-paper px-4 py-3 text-sm font-medium text-ink shadow-[4px_4px_0_var(--color-ink)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
          >
            WhatsApp
          </a>
        )}
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          className="border border-ink bg-mark px-5 py-3 text-sm font-medium text-mark-ink shadow-[4px_4px_0_var(--color-ink)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
        >
          {open ? "Cerrar chat" : "Reservar por chat"}
        </button>
      </div>
    </div>
  );
}
