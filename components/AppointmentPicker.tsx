"use client";

import * as React from "react";
import { DayPicker } from "react-day-picker";
import { es } from "react-day-picker/locale";
import { SERVICES } from "@/lib/menu";

/** Current date (YYYY-MM-DD) and time (HH:MM) at the restaurant, Europe/Madrid. */
function nowMadrid() {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
      .formatToParts(new Date())
      .map((p) => [p.type, p.value]),
  );
  return { day: `${parts.year}-${parts.month}-${parts.day}`, time: `${parts.hour}:${parts.minute}` };
}

export const toIso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const fromIso = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d, 12);
};

const LAST_TIME = SERVICES.flatMap((s) => s.times).sort().at(-1) ?? "23:59";

export function AppointmentPicker({ date, time, onDate, onTime, invalidTime }: {
  date: string;
  time: string;
  onDate: (iso: string) => void;
  onTime: (time: string) => void;
  invalidTime?: boolean;
}) {
  const [now, setNow] = React.useState<{ day: string; time: string } | null>(null);

  // Read the clock after mount, so the server render and the first client render agree.
  React.useEffect(() => {
    const tick = () => setNow(nowMadrid());
    tick();
    const id = window.setInterval(tick, 60_000);
    return () => window.clearInterval(id);
  }, []);

  // Once tonight's last slot has gone, the first bookable day is tomorrow.
  const firstDay = React.useMemo(() => {
    if (!now) return null;
    if (now.time < LAST_TIME) return now.day;
    const d = fromIso(now.day);
    d.setDate(d.getDate() + 1);
    return toIso(d);
  }, [now]);

  React.useEffect(() => {
    if (firstDay && (!date || date < firstDay)) onDate(firstDay);
  }, [firstDay, date, onDate]);

  const selected = date ? fromIso(date) : undefined;
  const isPast = (t: string) => !!now && date === now.day && t <= now.time;

  // Drop a chosen time that has just passed or no longer belongs to the chosen day.
  React.useEffect(() => {
    if (time && isPast(time)) onTime("");
  });

  // One service shown at a time; a service whose times have all passed today is skipped.
  const open = SERVICES.filter((s) => s.times.some((t) => !isPast(t)));
  const [serviceId, setServiceId] = React.useState(SERVICES[0].id);
  const service = open.find((s) => s.id === serviceId) ?? open[0] ?? SERVICES[0];
  const chosenService = SERVICES.find((s) => s.times.includes(time))?.id;
  React.useEffect(() => { if (chosenService) setServiceId(chosenService); }, [chosenService]);

  const heading = selected
    ? selected.toLocaleDateString("es-ES", { weekday: "long", day: "numeric" }).replace(/^\p{L}/u, (c) => c.toUpperCase())
    : "Elige un día";

  return (
    <div className="appt">
      <DayPicker
        mode="single"
        locale={es}
        required
        selected={selected}
        onSelect={(d) => { if (d) { onDate(toIso(d)); } }}
        defaultMonth={selected}
        startMonth={firstDay ? fromIso(firstDay) : undefined}
        disabled={firstDay ? { before: fromIso(firstDay) } : undefined}
        showOutsideDays
        navLayout="around"
        labels={{
          labelPrevious: () => "Mes anterior",
          labelNext: () => "Mes siguiente",
        }}
        classNames={{
          root: "appt__cal",
          months: "appt__months",
          month: "appt__month",
          month_caption: "appt__caption",
          caption_label: "appt__caption-label",
          button_previous: "appt__nav appt__nav--prev",
          button_next: "appt__nav appt__nav--next",
          chevron: "appt__chevron",
          month_grid: "appt__grid",
          weekdays: "appt__weekdays",
          weekday: "appt__weekday",
          week: "appt__week",
          day: "appt__day",
          day_button: "appt__daybtn",
          selected: "is-selected",
          today: "is-today",
          disabled: "is-disabled",
          outside: "is-outside",
        }}
      />
      <div className="appt__times" aria-labelledby="appt-heading">
        <p id="appt-heading" className="appt__heading">{heading}</p>
        <div className="appt__services" role="group" aria-label="Turno">
          {SERVICES.map((s) => (
            <button
              key={s.id}
              type="button"
              aria-pressed={service.id === s.id}
              disabled={!open.includes(s)}
              className="appt__service"
              onClick={() => setServiceId(s.id)}
            >
              {s.label}
            </button>
          ))}
        </div>
        <div className="appt__list" role="radiogroup" aria-label={`Hora de ${service.label.toLowerCase()}`} aria-invalid={invalidTime || undefined}>
          {service.times.map((t) => (
            <button
              key={t}
              type="button"
              role="radio"
              aria-checked={time === t}
              disabled={isPast(t)}
              className="appt__slot"
              onClick={() => onTime(t)}
            >
              {t}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
