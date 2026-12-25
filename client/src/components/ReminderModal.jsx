import { useEffect, useState } from "react";
import { unlockSound } from "./reminderSound";

const WEEK = 7 * 24 * 60 * 60 * 1000;
const pad = (n) => String(n).padStart(2, "0");
const toTime = (d) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;

export default function ReminderModal({ onClose, onSave }) {
  const [when, setWhen] = useState(() => {
    const d = new Date(Date.now() + 60 * 60 * 1000);
    d.setSeconds(0, 0);
    return d;
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const days = Array.from({ length: 8 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    return d;
  });

  const inMinutes = (m) => new Date(Date.now() + m * 60000);
  const tomorrow9 = () => {
    const d = new Date(days[1]);
    d.setHours(9, 0, 0, 0);
    return d;
  };

  const pickDay = (day) => {
    const d = new Date(day);
    d.setHours(when.getHours(), when.getMinutes(), 0, 0);
    setWhen(d);
  };
  const pickTime = (value) => {
    if (!value) return;
    const [h, m] = value.split(":").map(Number);
    const d = new Date(when);
    d.setHours(h, m, 0, 0);
    setWhen(d);
  };

  const problem =
    when <= new Date() ? "Pick a time in the future."
    : when - Date.now() > WEEK ? "Pick a time within the next 7 days."
    : "";

  const save = async () => {
    if (problem) return setError(problem);
    unlockSound(); // browsers only allow audio after a click
    setSaving(true);
    setError("");
    try {
      await onSave(when.toISOString()); // UTC, so no timezone drift
      onClose();
    } catch {
      setError("Couldn’t set the reminder. Try again.");
      setSaving(false);
    }
  };

  return (
    <div className="rm-back" onClick={onClose}>
      <style>{css}</style>
      <div className="rm" role="dialog" aria-modal="true" aria-label="Set reminder"
           onClick={(e) => e.stopPropagation()}>
        <h3>Remind me</h3>

        <div className="rm-row">
          <button onClick={() => setWhen(inMinutes(30))}>In 30 min</button>
          <button onClick={() => setWhen(inMinutes(60))}>In 1 hour</button>
          <button onClick={() => setWhen(tomorrow9())}>Tomorrow 9 AM</button>
        </div>

        <div className="rm-row rm-days">
          {days.map((d, i) => (
            <button key={i} aria-pressed={d.toDateString() === when.toDateString()}
                    onClick={() => pickDay(d)}>
              <small>{i === 0 ? "Today" : d.toLocaleDateString([], { weekday: "short" })}</small>
              <b>{d.getDate()}</b>
            </button>
          ))}
        </div>

        <input type="time" aria-label="Time" value={toTime(when)}
               onChange={(e) => pickTime(e.target.value)} />

        <p className={error || problem ? "rm-err" : ""} aria-live="polite">
          {error || problem ||
            when.toLocaleString([], { weekday: "long", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}
        </p>

        <div className="rm-row rm-end">
          <button onClick={onClose}>Cancel</button>
          <button className="rm-go" disabled={saving || !!problem} onClick={save}>
            {saving ? "Setting…" : "Set reminder"}
          </button>
        </div>
      </div>
    </div>
  );
}

const css = `
.rm-back{position:fixed;inset:0;z-index:50;display:grid;place-items:center;padding:16px;background:rgba(10,20,30,.5)}
.rm{--bg:#fff;--fg:#17212b;--line:#d5dde5;--acc:#1769e0;width:100%;max-width:360px;box-sizing:border-box;padding:20px;border-radius:16px;background:var(--bg);color:var(--fg)}
@media (prefers-color-scheme:dark){.rm{--bg:#1c2630;--fg:#eef3f8;--line:#394653;--acc:#3b82f6;color-scheme:dark}}
.rm h3{margin:0 0 14px;font-size:18px}
.rm-row{display:flex;gap:8px;margin-bottom:12px;flex-wrap:wrap}
.rm-days{flex-wrap:nowrap;overflow-x:auto}
.rm button{font:inherit;font-size:14px;padding:8px 12px;border:1px solid var(--line);border-radius:10px;background:none;color:inherit;cursor:pointer}
.rm-days button{display:flex;flex-direction:column;align-items:center;min-width:52px}
.rm button[aria-pressed="true"],.rm .rm-go{background:var(--acc);border-color:var(--acc);color:#fff}
.rm button:disabled{opacity:.5;cursor:default}
.rm input{width:100%;box-sizing:border-box;font-size:28px;text-align:center;padding:8px;border:1px solid var(--line);border-radius:10px;background:none;color:inherit}
.rm p{font-size:14px;text-align:center}
.rm .rm-err{color:#e5484d}
.rm-end{justify-content:flex-end;margin:0}
`;