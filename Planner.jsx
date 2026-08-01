import React, { useState, useEffect, useMemo } from "react";
import { Dumbbell, Database, GraduationCap, Send, Linkedin, Plus, Trash2, ChevronLeft, ChevronRight, X, Check } from "lucide-react";

// ---------- Config ----------
const ACTIVITIES = {
  candidatura: { label: "Candidaturas", icon: Send, color: "#2F6F5E", bg: "#EAF3EF" },
  sql: { label: "SQL — FGV", icon: Database, color: "#5B4B8A", bg: "#EFEBF7" },
  trainee: { label: "De Zero a Trainee", icon: GraduationCap, color: "#B5651D", bg: "#FBEEE2" },
  linkedin: { label: "LinkedIn", icon: Linkedin, color: "#1F5FA8", bg: "#E9F1FA" },
  exercicio: { label: "Exercício físico", icon: Dumbbell, color: "#B0334D", bg: "#FBEAEE" },
};

const MONTH_NAMES = ["janeiro","fevereiro","março","abril","maio","junho","julho","agosto","setembro","outubro","novembro","dezembro"];
const WEEKDAY_LABELS = ["dom","seg","ter","qua","qui","sex","sáb"];

// Special days now start with August seed data, but are fully editable and persisted
const INITIAL_SPECIAL_DAYS = {
  "2026-08-12": { tag: "Viagem", note: "Viagem (12–14 ago)" },
  "2026-08-13": { tag: "Viagem", note: "Viagem (12–14 ago)" },
  "2026-08-14": { tag: "Viagem", note: "Viagem (12–14 ago)" },
  "2026-08-18": { tag: "Viagem", note: "Viagem (18–20 ago)" },
  "2026-08-19": { tag: "USP", note: "Aula POLI-USP à noite + viagem" },
  "2026-08-20": { tag: "Viagem", note: "Viagem (18–20 ago)" },
  "2026-08-24": { tag: "Off", note: "Semana de folga" },
  "2026-08-25": { tag: "Off", note: "Semana de folga" },
  "2026-08-26": { tag: "Off", note: "Semana de folga" },
  "2026-08-27": { tag: "Off", note: "Semana de folga" },
  "2026-08-28": { tag: "Off", note: "Semana de folga" },
  "2026-08-29": { tag: "Off", note: "Semana de folga" },
  "2026-08-30": { tag: "Off", note: "Semana de folga" },
};

const SPECIAL_TAG_STYLES = {
  "Viagem": { bg: "#FBEEE2", dot: "#B5651D" },
  "USP": { bg: "#EFEBF7", dot: "#5B4B8A" },
  "Off": { bg: "#F2F0EA", dot: "#8A7F6B" },
};

function pad(n) { return n.toString().padStart(2, "0"); }
function dateKey(y, m, d) { return `${y}-${pad(m + 1)}-${pad(d)}`; }
function daysInMonth(y, m) { return new Date(y, m + 1, 0).getDate(); }
function firstWeekday(y, m) { return new Date(y, m, 1).getDay(); }

// ---------- Storage helpers ----------
// Standalone version: uses browser localStorage instead of Claude's window.storage
async function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(`planner:${key}`);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch (e) {
    return fallback;
  }
}
async function saveJSON(key, value) {
  try {
    localStorage.setItem(`planner:${key}`, JSON.stringify(value));
  } catch (e) {
    console.error("Erro ao salvar", e);
  }
}

// ---------- Day Editor Modal ----------
function DayModal({ dateStr, dayPlan, specialDay, onClose, onSave, onSaveSpecial }) {
  const [blocks, setBlocks] = useState(dayPlan?.blocks || []);
  const [newTime, setNewTime] = useState("19:00");
  const [newActivity, setNewActivity] = useState("candidatura");
  const [newDuration, setNewDuration] = useState(40);
  const [dayTag, setDayTag] = useState(specialDay?.tag || "");
  const [dayNote, setDayNote] = useState(specialDay?.note || "");

  const addBlock = () => {
    setBlocks([...blocks, { id: Date.now(), time: newTime, activity: newActivity, duration: newDuration, done: false }]
      .sort((a, b) => a.time.localeCompare(b.time)));
  };
  const removeBlock = (id) => setBlocks(blocks.filter(b => b.id !== id));
  const toggleDone = (id) => setBlocks(blocks.map(b => b.id === id ? { ...b, done: !b.done } : b));

  const [dY, dM, dD] = dateStr.split("-").map(Number);
  const weekday = new Date(dY, dM - 1, dD).toLocaleDateString("pt-BR", { weekday: "long" });

  const DAY_TAGS = ["", "Viagem", "USP", "Off"];
  const tagLabels = { "": "Dia normal", "Viagem": "Viagem", "USP": "Evento / Aula", "Off": "Folga" };

  return (
    <div style={{
      position: "fixed", inset: 0, background: "rgba(30,26,20,0.45)",
      display: "flex", alignItems: "center", justifyContent: "center", zIndex: 50, padding: 16
    }}>
      <div style={{
        background: "#FFFDF9", borderRadius: 16, maxWidth: 480, width: "100%",
        maxHeight: "85vh", overflowY: "auto", boxShadow: "0 20px 60px rgba(0,0,0,0.25)"
      }}>
        <div style={{ padding: "20px 24px", borderBottom: "1px solid #EDE6D9", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <div style={{ fontSize: 12, textTransform: "uppercase", letterSpacing: 1, color: "#8A7F6B" }}>{weekday}</div>
            <div style={{ fontSize: 20, fontWeight: 700, color: "#2A2419", fontFamily: "Georgia, serif" }}>{dD} de {MONTH_NAMES[dM - 1]}</div>
          </div>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", color: "#8A7F6B" }}><X size={22} /></button>
        </div>

        <div style={{ padding: "16px 24px 0" }}>
          <div style={{ fontSize: 12, textTransform: "uppercase", letterSpacing: 1, color: "#8A7F6B", marginBottom: 8 }}>Tipo de dia</div>
          <div style={{ display: "flex", gap: 6, marginBottom: 6, flexWrap: "wrap" }}>
            {DAY_TAGS.map(tag => (
              <button key={tag || "normal"} onClick={() => setDayTag(tag)} style={{
                padding: "6px 12px", borderRadius: 20, fontSize: 12, fontWeight: 600, cursor: "pointer",
                border: dayTag === tag ? "2px solid #2A2419" : "1px solid #E0DACB",
                background: dayTag === tag ? "#2A2419" : "#FFFDF9",
                color: dayTag === tag ? "#FFFDF9" : "#8A7F6B"
              }}>
                {tagLabels[tag]}
              </button>
            ))}
          </div>
          {dayTag && (
            <input
              placeholder="Nota (ex: Viagem para Rio de Janeiro)"
              value={dayNote}
              onChange={e => setDayNote(e.target.value)}
              style={{ width: "100%", padding: "8px 10px", borderRadius: 8, border: "1px solid #E0DACB", fontSize: 13, marginBottom: 10, boxSizing: "border-box" }}
            />
          )}
        </div>

        <div style={{ padding: "18px 24px", borderTop: "1px solid #EDE6D9", marginTop: 4 }}>
          {blocks.length === 0 && (
            <div style={{ fontSize: 14, color: "#A69C86", marginBottom: 16, fontStyle: "italic" }}>Nenhuma atividade planejada ainda.</div>
          )}
          {blocks.map(b => {
            const A = ACTIVITIES[b.activity];
            const Icon = A.icon;
            return (
              <div key={b.id} style={{
                display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", marginBottom: 8,
                borderRadius: 10, background: b.done ? "#F2F0EA" : A.bg, border: `1px solid ${b.done ? "#E0DACB" : A.color + "33"}`
              }}>
                <button onClick={() => toggleDone(b.id)} style={{
                  width: 22, height: 22, borderRadius: 6, border: `2px solid ${A.color}`, background: b.done ? A.color : "transparent",
                  display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", flexShrink: 0
                }}>
                  {b.done && <Check size={14} color="#fff" />}
                </button>
                <Icon size={18} color={A.color} style={{ flexShrink: 0 }} />
                <div style={{ flex: 1, opacity: b.done ? 0.55 : 1 }}>
                  <div style={{ fontSize: 14, fontWeight: 600, color: "#2A2419", textDecoration: b.done ? "line-through" : "none" }}>{A.label}</div>
                  <div style={{ fontSize: 12, color: "#8A7F6B" }}>{b.time} · {b.duration} min</div>
                </div>
                <button onClick={() => removeBlock(b.id)} style={{ background: "none", border: "none", cursor: "pointer", color: "#B0334D", opacity: 0.6 }}>
                  <Trash2 size={16} />
                </button>
              </div>
            );
          })}

          <div style={{ marginTop: 18, paddingTop: 16, borderTop: "1px dashed #E0DACB" }}>
            <div style={{ fontSize: 12, textTransform: "uppercase", letterSpacing: 1, color: "#8A7F6B", marginBottom: 10 }}>Adicionar bloco</div>
            <div style={{ display: "flex", gap: 8, marginBottom: 8, flexWrap: "wrap" }}>
              <input type="time" value={newTime} onChange={e => setNewTime(e.target.value)}
                style={{ padding: "8px 10px", borderRadius: 8, border: "1px solid #E0DACB", fontSize: 14, flex: "1 1 90px" }} />
              <select value={newDuration} onChange={e => setNewDuration(Number(e.target.value))}
                style={{ padding: "8px 10px", borderRadius: 8, border: "1px solid #E0DACB", fontSize: 14, flex: "1 1 90px" }}>
                <option value={15}>15 min</option>
                <option value={20}>20 min</option>
                <option value={30}>30 min</option>
                <option value={40}>40 min</option>
                <option value={60}>60 min</option>
              </select>
            </div>
            <select value={newActivity} onChange={e => setNewActivity(e.target.value)}
              style={{ width: "100%", padding: "8px 10px", borderRadius: 8, border: "1px solid #E0DACB", fontSize: 14, marginBottom: 10 }}>
              {Object.entries(ACTIVITIES).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
            </select>
            <button onClick={addBlock} style={{
              width: "100%", padding: "10px", borderRadius: 8, border: "none", background: "#2A2419", color: "#FFFDF9",
              fontSize: 14, fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 6
            }}>
              <Plus size={16} /> Adicionar
            </button>
          </div>
        </div>

        <div style={{ padding: "14px 24px", borderTop: "1px solid #EDE6D9" }}>
          <button onClick={() => { onSave(blocks); onSaveSpecial(dayTag ? { tag: dayTag, note: dayNote } : null); }} style={{
            width: "100%", padding: "12px", borderRadius: 10, border: "none", background: "#2F6F5E", color: "#fff",
            fontSize: 15, fontWeight: 700, cursor: "pointer"
          }}>
            Salvar dia
          </button>
        </div>
      </div>
    </div>
  );
}

// ---------- Application Tracker ----------
function ApplicationTracker({ apps, setApps }) {
  const [form, setForm] = useState({ empresa: "", vaga: "", data: "", status: "Enviada", link: "" });
  const [showForm, setShowForm] = useState(false);

  const statusColors = {
    "Enviada": { bg: "#E9F1FA", color: "#1F5FA8" },
    "Em processo": { bg: "#FBEEE2", color: "#B5651D" },
    "Entrevista": { bg: "#EFEBF7", color: "#5B4B8A" },
    "Recusada": { bg: "#FBEAEE", color: "#B0334D" },
    "Aprovada": { bg: "#EAF3EF", color: "#2F6F5E" },
  };

  const addApp = () => {
    if (!form.empresa || !form.vaga) return;
    const updated = [...apps, { ...form, id: Date.now() }];
    setApps(updated);
    setForm({ empresa: "", vaga: "", data: "", status: "Enviada", link: "" });
    setShowForm(false);
  };
  const removeApp = (id) => setApps(apps.filter(a => a.id !== id));
  const updateStatus = (id, status) => setApps(apps.map(a => a.id === id ? { ...a, status } : a));

  return (
    <div style={{ background: "#FFFDF9", borderRadius: 16, padding: "20px 22px", border: "1px solid #EDE6D9" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <div>
          <div style={{ fontSize: 12, textTransform: "uppercase", letterSpacing: 1.5, color: "#8A7F6B" }}>Registro</div>
          <div style={{ fontSize: 20, fontWeight: 700, color: "#2A2419", fontFamily: "Georgia, serif" }}>Vagas & candidaturas</div>
        </div>
        <button onClick={() => setShowForm(!showForm)} style={{
          background: "#2A2419", color: "#fff", border: "none", borderRadius: 8, padding: "8px 14px",
          fontSize: 13, fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", gap: 6
        }}>
          <Plus size={15} /> Nova
        </button>
      </div>

      {showForm && (
        <div style={{ background: "#F7F4EC", borderRadius: 12, padding: 16, marginBottom: 16 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 8 }}>
            <input placeholder="Empresa" value={form.empresa} onChange={e => setForm({ ...form, empresa: e.target.value })}
              style={{ padding: 8, borderRadius: 8, border: "1px solid #E0DACB", fontSize: 13 }} />
            <input placeholder="Cargo/vaga" value={form.vaga} onChange={e => setForm({ ...form, vaga: e.target.value })}
              style={{ padding: 8, borderRadius: 8, border: "1px solid #E0DACB", fontSize: 13 }} />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 8 }}>
            <input type="date" value={form.data} onChange={e => setForm({ ...form, data: e.target.value })}
              style={{ padding: 8, borderRadius: 8, border: "1px solid #E0DACB", fontSize: 13 }} />
            <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}
              style={{ padding: 8, borderRadius: 8, border: "1px solid #E0DACB", fontSize: 13 }}>
              {Object.keys(statusColors).map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
          <input placeholder="Link (opcional)" value={form.link} onChange={e => setForm({ ...form, link: e.target.value })}
            style={{ width: "100%", padding: 8, borderRadius: 8, border: "1px solid #E0DACB", fontSize: 13, marginBottom: 10, boxSizing: "border-box" }} />
          <button onClick={addApp} style={{
            width: "100%", padding: 10, borderRadius: 8, border: "none", background: "#2F6F5E", color: "#fff",
            fontSize: 14, fontWeight: 600, cursor: "pointer"
          }}>Salvar candidatura</button>
        </div>
      )}

      {apps.length === 0 && !showForm && (
        <div style={{ fontSize: 14, color: "#A69C86", fontStyle: "italic", padding: "8px 0" }}>Nenhuma candidatura registrada ainda.</div>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {[...apps].reverse().map(a => (
          <div key={a.id} style={{
            display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", borderRadius: 10,
            background: "#F7F4EC", border: "1px solid #EDE6D9"
          }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 14, fontWeight: 700, color: "#2A2419" }}>{a.empresa}</div>
              <div style={{ fontSize: 12, color: "#8A7F6B" }}>{a.vaga} {a.data && `· ${a.data.split("-").reverse().join("/")}`}</div>
            </div>
            <select value={a.status} onChange={e => updateStatus(a.id, e.target.value)} style={{
              fontSize: 11, fontWeight: 700, padding: "4px 8px", borderRadius: 20, border: "none",
              background: statusColors[a.status].bg, color: statusColors[a.status].color, cursor: "pointer"
            }}>
              {Object.keys(statusColors).map(s => <option key={s}>{s}</option>)}
            </select>
            {a.link && <a href={a.link} target="_blank" rel="noreferrer" style={{ fontSize: 11, color: "#1F5FA8" }}>link</a>}
            <button onClick={() => removeApp(a.id)} style={{ background: "none", border: "none", cursor: "pointer", color: "#B0334D", opacity: 0.5 }}>
              <Trash2 size={14} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

// ---------- Main App ----------
export default function Planner() {
  const [year] = useState(2026);
  const [monthIdx, setMonthIdx] = useState(7); // August = index 7
  const [plans, setPlans] = useState({});
  const [apps, setApps] = useState([]);
  const [specialDays, setSpecialDays] = useState(INITIAL_SPECIAL_DAYS);
  const [selectedDate, setSelectedDate] = useState(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    (async () => {
      const p = await loadJSON("weekly-plans", {});
      const a = await loadJSON("applications", []);
      const s = await loadJSON("special-days", INITIAL_SPECIAL_DAYS);
      setPlans(p);
      setApps(a);
      setSpecialDays(s);
      setLoaded(true);
    })();
  }, []);

  useEffect(() => { if (loaded) saveJSON("weekly-plans", plans); }, [plans, loaded]);
  useEffect(() => { if (loaded) saveJSON("applications", apps); }, [apps, loaded]);
  useEffect(() => { if (loaded) saveJSON("special-days", specialDays); }, [specialDays, loaded]);

  const monthMin = 7, monthMax = 11; // Aug(7) to Dec(11)

  const grid = useMemo(() => {
    const total = daysInMonth(year, monthIdx);
    const startWeekday = firstWeekday(year, monthIdx);
    const cells = [];
    for (let i = 0; i < startWeekday; i++) cells.push(null);
    for (let d = 1; d <= total; d++) cells.push(d);
    return cells;
  }, [year, monthIdx]);

  const todayKey = dateKey(2026, 7, 1); // fixed "today" reference per conversation (Aug 1, 2026)

  const dayStats = (dstr) => {
    const plan = plans[dstr];
    if (!plan || !plan.blocks || plan.blocks.length === 0) return null;
    const total = plan.blocks.length;
    const done = plan.blocks.filter(b => b.done).length;
    return { total, done };
  };

  const weekSummary = useMemo(() => {
    // Sum minutes per activity across visible month
    const totals = {};
    Object.entries(ACTIVITIES).forEach(([k]) => totals[k] = 0);
    Object.entries(plans).forEach(([dstr, plan]) => {
      const [y, m] = dstr.split("-").map(Number);
      if (y === year && m - 1 === monthIdx) {
        (plan.blocks || []).forEach(b => { totals[b.activity] = (totals[b.activity] || 0) + b.duration; });
      }
    });
    return totals;
  }, [plans, monthIdx, year]);

  return (
    <div style={{
      minHeight: "100vh", background: "#F7F4EC",
      fontFamily: "'Inter', -apple-system, sans-serif", color: "#2A2419",
      padding: "28px 16px 60px"
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Georgia&display=swap');
        * { box-sizing: border-box; }
        .planner-title { font-family: Georgia, 'Times New Roman', serif; }
        .cal-cell:hover { transform: translateY(-1px); box-shadow: 0 4px 10px rgba(0,0,0,0.06); }
      `}</style>

      <div style={{ maxWidth: 720, margin: "0 auto" }}>
        {/* Header */}
        <div style={{ marginBottom: 24 }}>
          <div style={{ fontSize: 12, textTransform: "uppercase", letterSpacing: 2, color: "#8A7F6B", marginBottom: 4 }}>
            Planejamento · Natália
          </div>
          <div className="planner-title" style={{ fontSize: 30, fontWeight: 700, color: "#2A2419" }}>
            Rotina de estudos & candidaturas
          </div>
          <div style={{ fontSize: 14, color: "#8A7F6B", marginTop: 4 }}>
            Agosto → Dezembro 2026 · blocos curtos, foco sustentável
          </div>
        </div>

        {/* Month nav */}
        <div style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          background: "#2A2419", borderRadius: 14, padding: "12px 18px", marginBottom: 18
        }}>
          <button onClick={() => setMonthIdx(m => Math.max(monthMin, m - 1))} disabled={monthIdx <= monthMin}
            style={{ background: "none", border: "none", color: monthIdx <= monthMin ? "#5A5348" : "#FFFDF9", cursor: monthIdx <= monthMin ? "default" : "pointer" }}>
            <ChevronLeft size={20} />
          </button>
          <div className="planner-title" style={{ fontSize: 18, fontWeight: 700, color: "#FFFDF9", textTransform: "capitalize" }}>
            {MONTH_NAMES[monthIdx]} {year}
          </div>
          <button onClick={() => setMonthIdx(m => Math.min(monthMax, m + 1))} disabled={monthIdx >= monthMax}
            style={{ background: "none", border: "none", color: monthIdx >= monthMax ? "#5A5348" : "#FFFDF9", cursor: monthIdx >= monthMax ? "default" : "pointer" }}>
            <ChevronRight size={20} />
          </button>
        </div>

        {/* Legend */}
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 18 }}>
          {Object.entries(ACTIVITIES).map(([k, v]) => {
            const Icon = v.icon;
            return (
              <div key={k} style={{
                display: "flex", alignItems: "center", gap: 5, background: v.bg, color: v.color,
                padding: "5px 10px", borderRadius: 20, fontSize: 12, fontWeight: 600
              }}>
                <Icon size={13} /> {v.label}
              </div>
            );
          })}
        </div>

        {/* Calendar */}
        <div style={{ background: "#FFFDF9", borderRadius: 16, padding: 16, border: "1px solid #EDE6D9", marginBottom: 20 }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 4, marginBottom: 6 }}>
            {WEEKDAY_LABELS.map(w => (
              <div key={w} style={{ textAlign: "center", fontSize: 11, fontWeight: 700, color: "#A69C86", textTransform: "uppercase" }}>{w}</div>
            ))}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 4 }}>
            {grid.map((d, idx) => {
              if (d === null) return <div key={idx} />;
              const dstr = dateKey(year, monthIdx, d);
              const special = specialDays[dstr];
              const stats = dayStats(dstr);
              const isToday = dstr === todayKey;
              return (
                <button key={idx} className="cal-cell" onClick={() => setSelectedDate(dstr)} style={{
                  aspectRatio: "1", borderRadius: 10, border: isToday ? "2px solid #2A2419" : "1px solid #EDE6D9",
                  background: special ? (special.tag === "Off" ? "#F2F0EA" : special.tag === "USP" ? "#EFEBF7" : "#FBEEE2") : "#FFFDF9",
                  cursor: "pointer", position: "relative", padding: 4, display: "flex", flexDirection: "column",
                  alignItems: "center", justifyContent: "center", transition: "all 0.15s"
                }}>
                  <span style={{ fontSize: 13, fontWeight: isToday ? 800 : 500, color: "#2A2419" }}>{d}</span>
                  {special && (
                    <span style={{ fontSize: 7, fontWeight: 700, color: "#8A7F6B", textTransform: "uppercase", marginTop: 1 }}>{special.tag}</span>
                  )}
                  {stats && (
                    <div style={{ display: "flex", gap: 2, marginTop: 2 }}>
                      <span style={{
                        width: 5, height: 5, borderRadius: "50%",
                        background: stats.done === stats.total ? "#2F6F5E" : "#B5651D"
                      }} />
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Month summary */}
        <div style={{ background: "#FFFDF9", borderRadius: 16, padding: "18px 22px", border: "1px solid #EDE6D9", marginBottom: 20 }}>
          <div style={{ fontSize: 12, textTransform: "uppercase", letterSpacing: 1.5, color: "#8A7F6B", marginBottom: 12 }}>
            Total planejado em {MONTH_NAMES[monthIdx]}
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 14 }}>
            {Object.entries(ACTIVITIES).map(([k, v]) => {
              const mins = weekSummary[k] || 0;
              const Icon = v.icon;
              return (
                <div key={k} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <div style={{ width: 30, height: 30, borderRadius: 8, background: v.bg, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <Icon size={15} color={v.color} />
                  </div>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: "#2A2419" }}>{mins} min</div>
                    <div style={{ fontSize: 10, color: "#8A7F6B" }}>{v.label}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Application tracker */}
        <div style={{ marginBottom: 20 }}>
          <ApplicationTracker apps={apps} setApps={setApps} />
        </div>

        <div style={{ fontSize: 12, color: "#A69C86", textAlign: "center", marginTop: 24 }}>
          Toque em qualquer dia do calendário para planejar os blocos de horário.
        </div>
      </div>

      {selectedDate && (
        <DayModal
          dateStr={selectedDate}
          dayPlan={plans[selectedDate]}
          specialDay={specialDays[selectedDate]}
          onClose={() => setSelectedDate(null)}
          onSave={(blocks) => {
            setPlans(prev => ({ ...prev, [selectedDate]: { blocks } }));
          }}
          onSaveSpecial={(special) => {
            setSpecialDays(prev => {
              const next = { ...prev };
              if (special) next[selectedDate] = special;
              else delete next[selectedDate];
              return next;
            });
            setSelectedDate(null);
          }}
        />
      )}
    </div>
  );
}
