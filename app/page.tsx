"use client";

import * as React from "react";
import SushiConveyorMenu from "@/components/ui/sushi-conveyor-menu";
import { ALL_DISHES, BELT, MENU, PLATES, PLATE_PRICES, SERVICES, type MenuDish } from "@/lib/menu";
import type { DishTier } from "@/components/ui/sushi-conveyor-menu";
import { AppointmentPicker, fromIso, toIso } from "@/components/AppointmentPicker";
import { NAME_MAX, nameProblem, phoneInput, phoneProblem } from "@/lib/validation";
import ChatWidget from "@/components/ChatWidget";
import { DEMO_TABLE, demoSend } from "@/lib/demo";

type Order = Record<string, number>;
type Table = { mesa: number; t: string };

const TABLE_KEY = "kaiten-mesa";

/**
 * The table this visitor is sitting at, from the QR's ?mesa=N&t=TOKEN (kept for the session so the
 * links inside the page do not lose it). The server checks the token; until it says yes, no ordering.
 */
function useTable() {
  const [table, setTable] = React.useState<Table | null>(null);
  const [badQr, setBadQr] = React.useState(false);

  React.useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    let candidate: Table | null = null;
    if (params.has("mesa") && params.has("t")) candidate = { mesa: Number(params.get("mesa")), t: params.get("t") ?? "" };
    else {
      try { candidate = JSON.parse(sessionStorage.getItem(TABLE_KEY) ?? "null") as Table | null; } catch { candidate = null; }
    }
    if (!candidate) return;
    if (candidate.mesa === DEMO_TABLE.mesa && candidate.t === DEMO_TABLE.t) {
      setTable(candidate);
      sessionStorage.setItem(TABLE_KEY, JSON.stringify(candidate));
    } else {
      sessionStorage.removeItem(TABLE_KEY);
      setBadQr(true);
    }
  }, []);

  return { table, badQr };
}

const LEGEND = { 1: "Verde", 2: "Azul", 3: "Rojo", 4: "Negro", 5: "Dorado" };
const BELT_LABELS = { add: "Añadir al pedido", close: "Cerrar", previous: "Plato anterior", next: "Plato siguiente", pause: "Pausar la cinta" };
const dishById = (id: string) => ALL_DISHES.find((d) => d.id === id);
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export default function Home() {
  const [order, setOrder] = React.useState<Order>({});
  const [sheetOpen, setSheetOpen] = React.useState(false);
  const { table, badQr } = useTable();

  const change = React.useCallback((id: string, delta: number) => {
    setOrder((old) => {
      const next = { ...old, [id]: Math.max(0, (old[id] ?? 0) + delta) };
      if (next[id] === 0) delete next[id];
      return next;
    });
  }, []);

  const total = Object.values(order).reduce((a, b) => a + b, 0);

  return (
    <>
      <a className="skip" href="#main">Saltar al contenido</a>
      <Nav />
      <main id="main">
        <Hero onAdd={table ? (id) => change(id, 1) : undefined} />
        <Booking />
        <Menu order={order} change={change} table={table} badQr={badQr} />
        <figure className="room" data-slot="room" data-alt="El comedor y la barra" style={{ margin: 0 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="https://upload.wikimedia.org/wikipedia/commons/thumb/f/f9/Restaurant_in_Place_D%27Youville%2C_Quebec_City.jpg/1280px-Restaurant_in_Place_D%27Youville%2C_Quebec_City.jpg"
            srcSet="https://upload.wikimedia.org/wikipedia/commons/thumb/f/f9/Restaurant_in_Place_D%27Youville%2C_Quebec_City.jpg/960px-Restaurant_in_Place_D%27Youville%2C_Quebec_City.jpg 960w, https://upload.wikimedia.org/wikipedia/commons/thumb/f/f9/Restaurant_in_Place_D%27Youville%2C_Quebec_City.jpg/1280px-Restaurant_in_Place_D%27Youville%2C_Quebec_City.jpg 1280w, https://upload.wikimedia.org/wikipedia/commons/thumb/f/f9/Restaurant_in_Place_D%27Youville%2C_Quebec_City.jpg/1920px-Restaurant_in_Place_D%27Youville%2C_Quebec_City.jpg 1920w"
            sizes="100vw"
            width={7438}
            height={5040}
            alt="Un comedor con lámparas de papel colgadas sobre la barra"
            loading="lazy"
          />
        </figure>
        <Plates />
        <Visit />
      </main>
      <Footer />
      {/* Chat del asistente (mismo bot que WhatsApp). En mesa con QR se oculta para no tapar el pedido. */}
      {!table && <ChatWidget />}
      {table && <OrderBar total={total} onOpen={() => setSheetOpen(true)} />}
      {table && <OrderSheet open={sheetOpen} onClose={() => setSheetOpen(false)} order={order} change={change} clear={() => setOrder({})} table={table} />}
    </>
  );
}

function Nav() {
  return (
    <header className="nav">
      <div className="container nav__row">
        <a className="wordmark" href="#main" aria-label="Kaiten sushi bar, inicio">
          <span>Kaiten</span>
          <span>sushi bar</span>
        </a>
        <ul className="nav__links">
          <li className="nav__text"><a href="#carta">Carta</a></li>
          <li className="nav__text"><a href="#platos">Colores</a></li>
          <li className="nav__text"><a href="#donde">Dónde</a></li>
          <li><a className="btn" href="#reservar">Reservar</a></li>
        </ul>
      </div>
    </header>
  );
}

function Hero({ onAdd }: { onAdd?: (id: string) => void }) {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="container hero__grid">
        <div>
          <h1 id="hero-title">Sushi que pasa por tu mesa</h1>
          <p className="lead">Coge el plato al pasar, o reserva sitio en la barra.</p>
          <div className="hero__actions">
            <a className="btn" href="#reservar">Reservar mesa</a>
            <a className="link" href="#carta">Ver la carta</a>
          </div>
        </div>
        <div className="hero__belt">
          <SushiConveyorMenu
            items={BELT}
            legend={LEGEND}
            caption="Toca un plato para verlo; arrastra la cinta para girarla."
            autoplay
            labels={BELT_LABELS}
            aria-label="La cinta de hoy"
            onAdd={onAdd ? (dish) => onAdd(dish.id) : undefined}
          />
        </div>
      </div>
    </section>
  );
}

function Booking() {
  const [party, setParty] = React.useState(2);
  const [date, setDate] = React.useState("");
  const [time, setTime] = React.useState("");
  const [name, setName] = React.useState("Invitado Demo");
  const [phone, setPhone] = React.useState("600123456");
  const [help, setHelp] = React.useState("");
  const [invalid, setInvalid] = React.useState<string[]>([]);

  const dateLabel = React.useMemo(() => {
    if (!date) return "Día";
    if (date === toIso(new Date())) return "Hoy";
    return fromIso(date).toLocaleDateString("es-ES", { weekday: "short", day: "numeric", month: "short" });
  }, [date]);
  const pickTime = React.useCallback((t: string) => { setTime(t); setInvalid((v) => v.filter((x) => x !== "time")); }, []);

  const [busy, setBusy] = React.useState(false);
  const [trap, setTrap] = React.useState("");

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (busy) return;
    const nameError = nameProblem(name);
    const phoneError = phoneProblem(phone);
    const bad = [!time && "time", nameError && "name", phoneError && "phone"].filter(Boolean) as string[];
    setInvalid(bad);
    if (bad.includes("time")) { setHelp("Elige una hora para la mesa."); return; }
    if (nameError) { setHelp(nameError); return; }
    if (phoneError) { setHelp(phoneError); return; }
    setBusy(true);
    setHelp("Enviando la reserva…");
    const res = await demoSend({ date, time });
    setBusy(false);
    if (!res.ok) { setHelp(res.message); return; }
    setHelp(`Recibida: mesa para ${party}, ${dateLabel.toLowerCase()}, ${time}. Es una demo: no se ha guardado.`);
    setTime("");
    setName("Invitado Demo");
    setPhone("600123456");
  };

  return (
    <section id="reservar" className="field" aria-labelledby="booking-title">
      <div className="container cols booking">
        <div className="booking__head">
          <h2 id="booking-title">Reserva tu sitio</h2>
          <p className="lead">Elige cuántos sois, el día y la hora. Es una demo: deja los datos de ejemplo.</p>
          <p className="booking__summary" aria-live="polite">
            <span>{plural(party, "persona", "personas")}</span>
            <span>{dateLabel}</span>
            <span>{time || "Hora"}</span>
          </p>
        </div>
        <form className="booking__form" onSubmit={submit} noValidate>
          <label className="visually-hidden" aria-hidden="true">Web<input tabIndex={-1} autoComplete="off" value={trap} onChange={(e) => setTrap(e.target.value)} /></label>
          <fieldset>
            <legend>Personas</legend>
            <div className="chips" role="radiogroup" aria-label="Personas">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                <button key={n} type="button" role="radio" aria-checked={party === n} className="chip" onClick={() => setParty(n)}>{n}</button>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend>Día y hora</legend>
            <AppointmentPicker date={date} time={time} onDate={setDate} onTime={pickTime} invalidTime={invalid.includes("time")} />
          </fieldset>
          <div className="booking__pair">
            <div>
              <label className="lbl" htmlFor="b-name">Nombre</label>
              <input id="b-name" className="inp" autoComplete="name" maxLength={NAME_MAX} value={name} onChange={(e) => setName(e.target.value.replace(/[^\p{L} -]/gu, ""))} aria-invalid={invalid.includes("name") || undefined} aria-describedby="b-help" />
            </div>
            <div>
              <label className="lbl" htmlFor="b-phone">Teléfono</label>
              <input id="b-phone" className="inp" type="tel" inputMode="numeric" autoComplete="tel-national" placeholder="600123456" value={phone} onChange={(e) => setPhone(phoneInput(e.target.value))} aria-invalid={invalid.includes("phone") || undefined} aria-describedby="b-help" />
            </div>
          </div>
          <div className="booking__submit">
            <button className="btn" type="submit" aria-busy={busy || undefined} aria-disabled={busy || undefined}>{busy ? "Enviando…" : "Pedir la mesa"}</button>
            <p id="b-help" className="booking__help" aria-live="polite">{help}</p>
          </div>
        </form>
      </div>
    </section>
  );
}

function Qty({ dish, n, change }: { dish: MenuDish; n: number; change: (id: string, d: number) => void }) {
  if (!n) {
    return (
      <div className="qty">
        <button type="button" className="qty__btn" onClick={() => change(dish.id, 1)} aria-label={`Añadir ${dish.name}`}>Añadir</button>
      </div>
    );
  }
  return (
    <div className="qty" role="group" aria-label={`${dish.name} en el pedido`}>
      <button type="button" className="qty__btn" onClick={() => change(dish.id, -1)} aria-label={`Quitar un ${dish.name}`}>−</button>
      <span className="qty__n" aria-live="polite">{n}</span>
      <button type="button" className="qty__btn" onClick={() => change(dish.id, 1)} aria-label={`Añadir otro ${dish.name}`}>+</button>
    </div>
  );
}

function Menu({ order, change, table, badQr }: { order: Order; change: (id: string, d: number) => void; table: Table | null; badQr: boolean }) {
  const [tab, setTab] = React.useState(MENU[0].id);
  const tabs = React.useRef<(HTMLButtonElement | null)[]>([]);

  const onKey = (event: React.KeyboardEvent, i: number) => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    const next = (i + (event.key === "ArrowRight" ? 1 : -1) + MENU.length) % MENU.length;
    setTab(MENU[next].id);
    tabs.current[next]?.focus();
  };

  return (
    <section id="carta" className="menu" aria-labelledby="menu-title">
      <div className="container">
        <div className="menu__head">
          <div>
            <h2 id="menu-title">La carta</h2>
            <p className="menu__note" role={badQr ? "alert" : undefined}>
              {table
                ? `Estás en la mesa ${table.mesa}: añade platos y envíalos a cocina.`
                : badQr
                  ? "Este código QR no es válido. Pide al personal uno nuevo."
                  : "Para pedir, escanea el código QR de tu mesa."}
            </p>
          </div>
          <div className="tabs" role="tablist" aria-label="Secciones de la carta">
            {MENU.map((s, i) => (
              <button
                key={s.id}
                ref={(node) => { tabs.current[i] = node; }}
                role="tab"
                id={`tab-${s.id}`}
                aria-selected={tab === s.id}
                aria-controls={`panel-${s.id}`}
                tabIndex={tab === s.id ? 0 : -1}
                className="tab"
                onClick={() => setTab(s.id)}
                onKeyDown={(e) => onKey(e, i)}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
        {MENU.map((s) => (
          <div key={s.id} role="tabpanel" id={`panel-${s.id}`} aria-labelledby={`tab-${s.id}`} hidden={tab !== s.id}>
            <ul className="rows">
              {s.dishes.map((d) => (
                <li key={d.id} className="row">
                  <span className={`ring t${d.tier}`} aria-hidden="true" />
                  <h3>{d.name}</h3>
                  <p className="row__note">{d.note}</p>
                  <p className="row__plate">{PLATES[d.tier - 1].name}</p>
                  {table && <Qty dish={d} n={order[d.id] ?? 0} change={change} />}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

function Plates() {
  const [tier, setTier] = React.useState<DishTier>(2);
  const plate = PLATES[tier - 1];
  const dishes = ALL_DISHES.filter((d) => d.tier === tier);
  const price = PLATE_PRICES[tier];

  return (
    <section id="platos" className="plates" aria-labelledby="plates-title">
      <div className="container cols plates__grid">
        <div className="plates__head">
          <h2 id="plates-title">Cada color, un precio</h2>
          <p className="lead">Al final se cuentan los platos por color. Elige uno para ver qué lleva.</p>
          <div className="plates__picker" role="radiogroup" aria-label="Color del plato">
            {PLATES.map((p) => (
              <button key={p.tier} type="button" role="radio" aria-checked={tier === p.tier} aria-label={p.name} className="swatch" onClick={() => setTier(p.tier)}>
                <span className={`ring t${p.tier}`} aria-hidden="true" />
              </button>
            ))}
          </div>
        </div>
        <div className={`plates__detail t${tier}`} aria-live="polite">
          <div className="plates__figure" aria-hidden="true" />
          <div>
            <h3 className="plates__name">{plate.name}</h3>
            <p className="plates__price">{price ?? <span className="fill" data-fill="price">precio por confirmar</span>}</p>
            <ul className="plates__list">
              {dishes.map((d) => <li key={d.id}>{d.name}</li>)}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

function Visit() {
  const range = (times: string[]) => `${times[0]} a ${times[times.length - 1]}`;
  return (
    <section id="donde" className="visit" aria-labelledby="visit-title">
      <div className="container cols visit__grid">
        <figure className="visit__plate">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={BELT[4].image} alt="Un dragon roll en su plato dorado, visto desde arriba" width={600} height={600} loading="lazy" />
        </figure>
        <div className="visit__text">
          <h2 id="visit-title">Dónde y cuándo</h2>
          <p className="lead"><span className="fill" data-fill="address">restaurante ficticio de demostración</span></p>
          <dl className="facts">
            {SERVICES.map((s) => (
              <div key={s.id}>
                <dt>{s.label}</dt>
                <dd>{range(s.times)}</dd>
              </div>
            ))}
          </dl>
          <div><a className="btn" href="#reservar">Reservar mesa</a></div>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <p className="footer__close">Gracias por sentarte a la barra.</p>
        <p className="footer__sign">El equipo de Kaiten</p>
        <ul className="footer__links">
          <li><a className="link" href="#carta">Carta</a></li>
          <li><a className="link" href="#reservar">Reservar</a></li>
          <li><a className="link" href="#donde">Dónde estamos</a></li>
        </ul>
        <p className="footer__small" data-credits>
          Fotografías: <a href="https://commons.wikimedia.org/wiki/File:Restaurant_in_Place_D%27Youville,_Quebec_City.jpg">Wilfredor</a> (CC0, Wikimedia Commons). Platos de muestra del componente de <a href="https://21st.dev">21st.dev</a>.
        </p>
      </div>
    </footer>
  );
}

function OrderBar({ total, onOpen }: { total: number; onOpen: () => void }) {
  return (
    <div className={`orderbar ${total > 0 ? "is-on" : ""}`} aria-hidden={total === 0} inert={total === 0 ? true : undefined}>
      <div className="container orderbar__row">
        <p className="orderbar__count" aria-live="polite"><b>{total}</b>{total === 1 ? "plato en tu pedido" : "platos en tu pedido"}</p>
        <button type="button" className="btn" onClick={onOpen}>Ver pedido</button>
      </div>
    </div>
  );
}

function OrderSheet({ open, onClose, order, change, clear, table }: { open: boolean; onClose: () => void; order: Order; change: (id: string, d: number) => void; clear: () => void; table: Table }) {
  const ref = React.useRef<HTMLDialogElement>(null);
  const [help, setHelp] = React.useState("");

  React.useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) { setHelp(""); d.showModal(); }
    if (!open && d.open) d.close();
  }, [open]);

  const items = Object.entries(order).map(([id, n]) => ({ dish: dishById(id), n })).filter((x): x is { dish: MenuDish; n: number } => !!x.dish);
  const [note, setNote] = React.useState("");
  const [trap, setTrap] = React.useState("");
  const [busy, setBusy] = React.useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (busy || items.length === 0) return;
    setBusy(true);
    setHelp("Enviando a cocina…");
    const res = await demoSend({});
    setBusy(false);
    if (!res.ok) { setHelp(res.message); return; }
    clear();
    setNote("");
    setHelp("Pedido de ejemplo hecho. Es una demo: no se ha enviado.");
  };

  return (
    <dialog ref={ref} className="sheet" aria-labelledby="sheet-title" onClose={onClose} onClick={(e) => { if (e.target === ref.current) onClose(); }}>
      <div className="sheet__in">
        <div className="sheet__top">
          <h2 id="sheet-title">Tu pedido</h2>
          <button type="button" className="qty__btn" onClick={onClose}>Cerrar</button>
        </div>
        {items.length === 0 ? (
          <p className="empty">Aún no has añadido platos.</p>
        ) : (
          <ul className="sheet__list">
            {items.map(({ dish, n }) => (
              <li key={dish.id} className="sheet__item">
                <span className={`ring t${dish.tier}`} aria-hidden="true" />
                <span>{dish.name}<small>{PLATES[dish.tier - 1].name}</small></span>
                <Qty dish={dish} n={n} change={change} />
              </li>
            ))}
          </ul>
        )}
        <form className="sheet__foot" onSubmit={submit} noValidate>
          <label className="visually-hidden" aria-hidden="true">Web<input tabIndex={-1} autoComplete="off" value={trap} onChange={(e) => setTrap(e.target.value)} /></label>
          <p className="sheet__table">Mesa {table.mesa}</p>
          <div>
            <label className="lbl" htmlFor="o-note">Nota para cocina (opcional)</label>
            <input id="o-note" className="inp inp--paper" value={note} onChange={(e) => setNote(e.target.value)} maxLength={240} placeholder="Sin wasabi, alergias…" />
          </div>
          <button type="submit" className="btn" disabled={items.length === 0} aria-busy={busy || undefined}>{busy ? "Enviando…" : "Enviar a cocina"}</button>
          <button type="button" className="link" disabled={items.length === 0} onClick={() => { clear(); setHelp(""); }}>Vaciar el pedido</button>
          <p id="o-help" className="sheet__help" aria-live="polite">{help}</p>
        </form>
      </div>
    </dialog>
  );
}
