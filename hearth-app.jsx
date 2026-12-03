import { useState, useEffect, useRef, useMemo } from "react";
import {
  Home, ListChecks, CalendarDays, ShoppingCart, Receipt, Sparkles, Plus, X,
  Check, Users, DoorOpen, Camera, Send, ChevronRight, ChevronLeft, PawPrint,
  Trash2, RefreshCcw, ShieldCheck, Loader2, ArrowLeftRight, FileText,
  Settings, Lightbulb, Thermometer, Lock, Unlock, Plug, Speaker as SpeakerIcon,
  Radio, LayoutGrid, Minus, Move
} from "lucide-react";

/* ---------------------------------------------------------------------- */
/*  Tokens & tiny style helpers                                           */
/* ---------------------------------------------------------------------- */

const FONT_IMPORT = `@import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600;9..144,700&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@500&display=swap');`;

const s = {
  card: "bg-stone-50 rounded-3xl border border-stone-200 shadow-sm",
  chip: "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium",
  btnPrimary: "inline-flex items-center gap-1.5 rounded-full bg-emerald-700 text-stone-50 px-4 py-2 text-sm font-semibold hover:bg-emerald-800 transition-colors disabled:opacity-50",
  btnSecondary: "inline-flex items-center gap-1.5 rounded-full bg-stone-200 text-stone-700 px-4 py-2 text-sm font-semibold hover:bg-stone-300 transition-colors",
  btnGhost: "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium text-stone-500 hover:bg-stone-200/70 transition-colors",
  input: "w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm text-stone-800 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-emerald-600/40 focus:border-emerald-600",
  label: "block text-xs font-semibold text-stone-500 uppercase tracking-wide mb-1",
};

const COLOR_DOT = {
  amber: "bg-amber-500", emerald: "bg-emerald-600", rose: "bg-rose-400",
  sky: "bg-sky-500", violet: "bg-violet-500", orange: "bg-orange-500",
};
const COLOR_CHIP = {
  amber: "bg-amber-100 text-amber-800", emerald: "bg-emerald-100 text-emerald-800",
  rose: "bg-rose-100 text-rose-700", sky: "bg-sky-100 text-sky-700",
  violet: "bg-violet-100 text-violet-700", orange: "bg-orange-100 text-orange-800",
};
const PALETTE = Object.keys(COLOR_DOT);

const PERSON_ICONS = ["🧑", "👩", "👨", "🧒", "👧", "👦", "🧓", "👶"];
const PET_ICONS = ["🐶", "🐱", "🐹", "🐰", "🦎", "🐦", "🐢", "🐠"];
const ROOM_ICONS = ["🍳", "🛋️", "🛁", "🌳", "🛏️", "🚪", "📚", "🧺"];
const GROCERY_CATS = ["Produce", "Dairy", "Meat", "Pantry", "Frozen", "Household", "Other"];
const BILL_CATS = ["Utilities", "Rent/Mortgage", "Insurance", "Subscription", "Internet", "Other"];

const DEVICE_TYPES = {
  Light: { icon: "💡", control: "dim" },
  Thermostat: { icon: "🌡️", control: "temp" },
  Lock: { icon: "🔒", control: "lock" },
  Plug: { icon: "🔌", control: "toggle" },
  Speaker: { icon: "🔊", control: "toggle" },
  Camera: { icon: "📷", control: "toggle" },
  Sensor: { icon: "📟", control: "toggle" },
};
const FURNITURE_ICONS = ["🛋️", "🛏️", "🪑", "📺", "🍽️", "🚿", "🛁", "🧺", "📚", "🪴", "🖥️", "🚪"];

const GRID_COLS = 10;
const GRID_ROWS = 9;
const CELL = 30;
const BLOCK_PALETTE = ["amber", "emerald", "rose", "sky", "violet", "orange"];
const clamp = (v, min, max) => Math.min(Math.max(v, min), max);
function hashColor(id) {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) | 0;
  return BLOCK_PALETTE[Math.abs(h) % BLOCK_PALETTE.length];
}
const BLOCK_BG = {
  amber: "bg-amber-100 border-amber-300", emerald: "bg-emerald-100 border-emerald-300",
  rose: "bg-rose-100 border-rose-300", sky: "bg-sky-100 border-sky-300",
  violet: "bg-violet-100 border-violet-300", orange: "bg-orange-100 border-orange-300",
};

const uid = () => Math.random().toString(36).slice(2, 10);
const todayISO = () => new Date().toISOString().slice(0, 10);
const fmtDate = (iso) => {
  if (!iso) return "";
  const d = new Date(iso + (iso.length === 10 ? "T00:00:00" : ""));
  return d.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
};
const daysUntil = (iso) => {
  const d = new Date(iso + "T00:00:00");
  const t = new Date(); t.setHours(0, 0, 0, 0);
  return Math.round((d - t) / 86400000);
};

/* ---------------------------------------------------------------------- */
/*  Seed data                                                             */
/* ---------------------------------------------------------------------- */

function seedState() {
  const m1 = uid(), m2 = uid(), m3 = uid(), pet1 = uid();
  const rKitchen = uid(), rLiving = uid(), rBack = uid(), rBath = uid();
  const t1 = uid(), t2 = uid(), t3 = uid(), t4 = uid(), t5 = uid();
  return {
    household: { name: "The Alden House" },
    members: [
      { id: m1, name: "Priya", role: "adult", icon: "👩", color: "emerald" },
      { id: m2, name: "Sam", role: "adult", icon: "🧑", color: "amber" },
      { id: m3, name: "Theo", role: "child", icon: "👦", color: "sky" },
    ],
    pets: [{ id: pet1, name: "Biscuit", species: "Dog", icon: "🐶" }],
    rooms: [
      { id: rKitchen, name: "Kitchen", icon: "🍳", layout: { x: 0, y: 0, w: 4, h: 3 }, furniture: [{ id: uid(), icon: "🍽️", label: "Dining table" }], kind: "room", windows: { top: false, right: false, bottom: false, left: true } },
      { id: uid(), name: "Hallway", icon: "🚪", layout: { x: 4, y: 0, w: 1, h: 5 }, furniture: [], kind: "corridor", windows: { top: false, right: false, bottom: false, left: false } },
      { id: rLiving, name: "Living Room", icon: "🛋️", layout: { x: 5, y: 0, w: 4, h: 4 }, furniture: [{ id: uid(), icon: "🛋️", label: "Sofa" }, { id: uid(), icon: "📺", label: "TV" }], kind: "room", windows: { top: true, right: true, bottom: false, left: false } },
      { id: rBath, name: "Bathroom", icon: "🛁", layout: { x: 0, y: 3, w: 3, h: 2 }, furniture: [{ id: uid(), icon: "🚿", label: "Shower" }], kind: "room", windows: { top: false, right: false, bottom: true, left: false } },
      { id: rBack, name: "Backyard", icon: "🌳", layout: { x: 0, y: 5, w: 9, h: 3 }, furniture: [{ id: uid(), icon: "🪴", label: "Garden bed" }], kind: "room", windows: { top: false, right: false, bottom: false, left: false } },
    ],
    tasks: [
      { id: t1, roomId: rKitchen, title: "Wash dishes", effortPoints: 2, recurrence: "Daily", assigneeId: m1, status: "open", lastCompletedAt: null },
      { id: t2, roomId: rBack, title: "Walk Biscuit", effortPoints: 2, recurrence: "Daily", assigneeId: m2, status: "open", lastCompletedAt: null },
      { id: t3, roomId: rLiving, title: "Vacuum", effortPoints: 3, recurrence: "Weekly", assigneeId: m1, status: "open", lastCompletedAt: null },
      { id: t4, roomId: rBath, title: "Clean bathroom", effortPoints: 4, recurrence: "Weekly", assigneeId: m2, status: "open", lastCompletedAt: null },
      { id: t5, roomId: rKitchen, title: "Take out trash", effortPoints: 1, recurrence: "Every 3rd day", assigneeId: m3, status: "open", lastCompletedAt: null },
    ],
    groceries: [
      { id: uid(), name: "Olive oil", quantity: "1", category: "Pantry", addedBy: m1, checkedOff: false },
      { id: uid(), name: "Milk", quantity: "2", category: "Dairy", addedBy: m2, checkedOff: false },
      { id: uid(), name: "Dog food", quantity: "1 bag", category: "Household", addedBy: m2, checkedOff: true },
    ],
    events: [
      { id: uid(), title: "Biscuit — vet checkup", startAt: addDays(2), endAt: addDays(2), memberIds: [m2], roomId: null, source: "manual" },
      { id: uid(), title: "Theo — soccer practice", startAt: addDays(4), endAt: addDays(4), memberIds: [m3], roomId: null, source: "manual" },
    ],
    bills: [
      { id: uid(), vendor: "Riverside Water Co.", amount: 62.4, dueDate: addDays(3), category: "Utilities", status: "unpaid", documentId: null, addedBy: m1 },
      { id: uid(), vendor: "NorthStar Internet", amount: 79.99, dueDate: addDays(10), category: "Internet", status: "autopay", documentId: null, addedBy: m2 },
    ],
    documents: [],
    devices: [
      { id: uid(), name: "Living Room Lamp", type: "Light", roomId: rLiving, on: true, value: 70 },
      { id: uid(), name: "Hallway Thermostat", type: "Thermostat", roomId: null, on: true, value: 71 },
      { id: uid(), name: "Front Door Lock", type: "Lock", roomId: null, on: true, locked: true },
      { id: uid(), name: "Kitchen Plug", type: "Plug", roomId: rKitchen, on: false },
    ],
    butlerConfig: { name: "Wren", persona: "warm, a little wry, never nags twice", tone: "gentle" },
  };
  function addDays(n) {
    const d = new Date(); d.setDate(d.getDate() + n);
    return d.toISOString().slice(0, 10);
  }
}

function migrate(d) {
  const usedSpots = [];
  function nextFreeSpot(w, h) {
    for (let y = 0; y < GRID_ROWS; y++) {
      for (let x = 0; x <= GRID_COLS - w; x++) {
        const overlaps = usedSpots.some((s) => x < s.x + s.w && x + w > s.x && y < s.y + s.h && y + h > s.y);
        if (!overlaps) return { x, y };
      }
    }
    return { x: 0, y: 0 };
  }
  const rooms = (d.rooms || []).map((r) => {
    let layout = r.layout;
    if (!layout) {
      const w = 3, h = 3;
      layout = { ...nextFreeSpot(w, h), w, h };
    }
    usedSpots.push(layout);
    return { ...r, layout, furniture: r.furniture || [], kind: r.kind || "room", windows: r.windows || { top: false, right: false, bottom: false, left: false } };
  });
  return { ...d, rooms, devices: d.devices || [] };
}

/* ---------------------------------------------------------------------- */
/*  Claude API helpers                                                    */
/* ---------------------------------------------------------------------- */

async function callClaude(messages, { maxTokens = 1024 } = {}) {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ model: "claude-sonnet-4-6", max_tokens: maxTokens, messages }),
  });
  const data = await res.json();
  const text = (data.content || []).map((b) => b.text || "").join("\n");
  return text;
}

function extractJSON(text) {
  const cleaned = text.replace(/```json/gi, "").replace(/```/g, "").trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start === -1 || end === -1) throw new Error("No JSON found");
  return JSON.parse(cleaned.slice(start, end + 1));
}

/* ---------------------------------------------------------------------- */
/*  Root App                                                              */
/* ---------------------------------------------------------------------- */

export default function HearthApp() {
  const [data, setData] = useState(null);
  const [loaded, setLoaded] = useState(false);
  const [tab, setTab] = useState("home");
  const [meId, setMeId] = useState(null);
  const [butlerOpen, setButlerOpen] = useState(false);
  const [butlerSeed, setButlerSeed] = useState("");

  // Load / seed persisted household state
  useEffect(() => {
    (async () => {
      try {
        const res = await window.storage.get("hearth-household-v1", true);
        const parsed = migrate(JSON.parse(res.value));
        setData(parsed);
        setMeId(parsed.members[0]?.id ?? null);
      } catch {
        const seed = seedState();
        setData(seed);
        setMeId(seed.members[0]?.id ?? null);
        try { await window.storage.set("hearth-household-v1", JSON.stringify(seed), true); } catch {}
      } finally {
        setLoaded(true);
      }
    })();
  }, []);

  // Persist on every change (debounced-ish via microtask)
  useEffect(() => {
    if (!loaded || !data) return;
    const t = setTimeout(() => {
      window.storage.set("hearth-household-v1", JSON.stringify(data), true).catch(() => {});
    }, 250);
    return () => clearTimeout(t);
  }, [data, loaded]);

  if (!loaded || !data) {
    return (
      <div className="min-h-[600px] flex items-center justify-center bg-stone-100">
        <style>{FONT_IMPORT}</style>
        <div className="flex flex-col items-center gap-3 text-stone-500">
          <Loader2 className="animate-spin" size={28} />
          <span style={{ fontFamily: "Inter, sans-serif" }} className="text-sm">Setting the table…</span>
        </div>
      </div>
    );
  }

  const me = data.members.find((m) => m.id === meId) || data.members[0];
  const isChild = me?.role === "child";

  const tabs = [
    { id: "home", label: "Home", icon: Home },
    { id: "tasks", label: "Tasks", icon: ListChecks },
    { id: "calendar", label: "Calendar", icon: CalendarDays },
    { id: "groceries", label: "Groceries", icon: ShoppingCart },
    ...(!isChild ? [{ id: "bills", label: "Bills", icon: Receipt }] : []),
    { id: "setup", label: "Setup", icon: Settings },
  ];

  function openButler(seedText) {
    setButlerSeed(seedText || "");
    setButlerOpen(true);
  }

  return (
    <div className="w-full min-h-[700px] bg-stone-100 rounded-3xl overflow-hidden relative" style={{ fontFamily: "Inter, sans-serif" }}>
      <style>{FONT_IMPORT}</style>

      {/* Top bar */}
      <div className="bg-stone-50 border-b border-stone-200 px-5 py-4 flex items-center justify-between">
        <div>
          <div className="text-[11px] uppercase tracking-widest text-emerald-700 font-semibold">Hearth</div>
          <div style={{ fontFamily: "Fraunces, serif" }} className="text-xl font-semibold text-stone-800 -mt-0.5">
            {data.household.name}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={me?.id}
            onChange={(e) => setMeId(e.target.value)}
            className="text-sm rounded-full border border-stone-300 bg-white pl-3 pr-7 py-1.5 text-stone-700"
            title="Viewing as"
          >
            {data.members.map((m) => (
              <option key={m.id} value={m.id}>{m.icon} {m.name} ({m.role})</option>
            ))}
          </select>
          <button
            onClick={() => openButler("")}
            className="w-10 h-10 rounded-full bg-amber-400 hover:bg-amber-500 flex items-center justify-center shadow-sm transition-colors"
            title={`Ask ${data.butlerConfig.name}`}
          >
            <Sparkles size={18} className="text-stone-800" />
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="p-5 pb-24 min-h-[560px]">
        {tab === "home" && <HomeTab data={data} setData={setData} me={me} openButler={openButler} setTab={setTab} />}
        {tab === "tasks" && <TasksTab data={data} setData={setData} me={me} openButler={openButler} />}
        {tab === "calendar" && <CalendarTab data={data} setData={setData} />}
        {tab === "groceries" && <GroceriesTab data={data} setData={setData} me={me} openButler={openButler} />}
        {tab === "bills" && !isChild && <BillsTab data={data} setData={setData} me={me} openButler={openButler} />}
        {tab === "setup" && <SetupTab data={data} setData={setData} />}
      </div>

      {/* Bottom nav */}
      <div className="absolute bottom-0 left-0 right-0 bg-stone-50 border-t border-stone-200 flex justify-around py-2">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-colors ${active ? "text-emerald-700" : "text-stone-400 hover:text-stone-600"}`}
            >
              <Icon size={20} strokeWidth={active ? 2.4 : 2} />
              <span className="text-[10px] font-medium">{t.label}</span>
            </button>
          );
        })}
      </div>

      {butlerOpen && (
        <ButlerPanel
          data={data}
          setData={setData}
          me={me}
          seedText={butlerSeed}
          onClose={() => setButlerOpen(false)}
        />
      )}
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/*  Home                                                                  */
/* ---------------------------------------------------------------------- */

function HomeTab({ data, setData, me, openButler, setTab }) {
  const myTasks = data.tasks.filter((t) => t.assigneeId === me?.id && t.status === "open");
  const upcomingBills = [...data.bills].filter((b) => b.status !== "paid").sort((a, b) => a.dueDate.localeCompare(b.dueDate)).slice(0, 3);
  const lowGroceries = data.groceries.filter((g) => !g.checkedOff).slice(0, 4);

  return (
    <div className="space-y-5">
      <div className={`${s.card} p-5`}>
        <div style={{ fontFamily: "Fraunces, serif" }} className="text-lg text-stone-800 mb-1">
          Good to see you, {me?.name}.
        </div>
        <p className="text-sm text-stone-500">Here's what the house needs from you today — and nothing more.</p>
      </div>

      <Section title="Your tasks today" icon={ListChecks} onSeeAll={() => setTab("tasks")}>
        {myTasks.length === 0 ? (
          <EmptyLine text="Nothing assigned to you right now. Enjoy it." />
        ) : (
          <div className="space-y-2">
            {myTasks.map((t) => (
              <TaskRow key={t.id} task={t} data={data} setData={setData} compact />
            ))}
          </div>
        )}
      </Section>

      <Section title="Bills coming up" icon={Receipt} onSeeAll={() => setTab("bills")}>
        {upcomingBills.length === 0 ? (
          <EmptyLine text="Nothing due soon." />
        ) : (
          <div className="space-y-2">
            {upcomingBills.map((b) => (
              <div key={b.id} className="flex items-center justify-between bg-white rounded-2xl border border-stone-200 px-4 py-2.5">
                <div>
                  <div className="text-sm font-medium text-stone-800">{b.vendor}</div>
                  <div className="text-xs text-stone-400">{fmtDate(b.dueDate)} · {daysUntil(b.dueDate) === 0 ? "due today" : daysUntil(b.dueDate) < 0 ? "overdue" : `in ${daysUntil(b.dueDate)}d`}</div>
                </div>
                <div className="text-sm font-mono text-stone-700">${b.amount.toFixed(2)}</div>
              </div>
            ))}
          </div>
        )}
      </Section>

      <Section title="Grocery list" icon={ShoppingCart} onSeeAll={() => setTab("groceries")}>
        {lowGroceries.length === 0 ? (
          <EmptyLine text="List's empty — nice." />
        ) : (
          <div className="flex flex-wrap gap-2">
            {lowGroceries.map((g) => (
              <span key={g.id} className="rounded-full bg-white border border-stone-200 px-3 py-1 text-xs text-stone-600">{g.name}</span>
            ))}
          </div>
        )}
      </Section>

      {data.devices.length > 0 && (
        <Section title="Devices" icon={Lightbulb} onSeeAll={() => setTab("setup")}>
          <div className="flex flex-wrap gap-2">
            {data.devices.slice(0, 6).map((dev) => (
              <QuickDeviceChip key={dev.id} device={dev} setData={setData} />
            ))}
          </div>
        </Section>
      )}

      <EffortBalance data={data} />
    </div>
  );
}

function QuickDeviceChip({ device, setData }) {
  const meta = DEVICE_TYPES[device.type] || { icon: "🔌" };
  const active = device.type === "Lock" ? !device.locked : device.on;
  function tap() {
    setData((d) => ({
      ...d,
      devices: d.devices.map((x) => {
        if (x.id !== device.id) return x;
        if (x.type === "Lock") return { ...x, locked: !x.locked };
        return { ...x, on: !x.on };
      }),
    }));
  }
  return (
    <button
      onClick={tap}
      className={`${s.chip} border ${active ? "bg-amber-100 text-amber-800 border-amber-300" : "bg-white text-stone-500 border-stone-200"}`}
    >
      <span>{meta.icon}</span> {device.name}
      {device.type === "Thermostat" && <span className="font-mono">{device.value}°</span>}
    </button>
  );
}

function Section({ title, icon: Icon, onSeeAll, children }) {
  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-1.5 text-stone-700">
          <Icon size={16} />
          <span className="text-sm font-semibold">{title}</span>
        </div>
        {onSeeAll && (
          <button onClick={onSeeAll} className="text-xs font-medium text-emerald-700 hover:text-emerald-800 flex items-center gap-0.5">
            See all <ChevronRight size={12} />
          </button>
        )}
      </div>
      {children}
    </div>
  );
}

function EmptyLine({ text }) {
  return <div className="text-sm text-stone-400 italic py-2">{text}</div>;
}

/* ---------------------------------------------------------------------- */
/*  Effort balance report — the "mug shelf"                               */
/* ---------------------------------------------------------------------- */

function EffortBalance({ data }) {
  const adults = data.members.filter((m) => m.role === "adult" || m.role === "guest");
  const weekAgo = Date.now() - 7 * 86400000;
  const totalWeeklyEffort = data.tasks.reduce((sum, t) => sum + t.effortPoints, 0);
  const target = adults.length ? totalWeeklyEffort / adults.length : 0;
  const carried = Object.fromEntries(adults.map((a) => [a.id, 0]));
  data.tasks.forEach((t) => {
    if (t.assigneeId && carried[t.assigneeId] !== undefined) carried[t.assigneeId] += t.effortPoints;
  });
  const max = Math.max(target, ...Object.values(carried), 1);

  return (
    <div className={`${s.card} p-5`}>
      <div className="flex items-center gap-1.5 text-stone-700 mb-1">
        <ArrowLeftRight size={16} />
        <span className="text-sm font-semibold">Effort balance</span>
      </div>
      <p className="text-xs text-stone-400 mb-4">Who's carrying how much of the invisible labor, by workload not task count.</p>
      <div className="flex items-end gap-6 justify-center pt-2">
        {adults.map((a) => {
          const pct = Math.min(100, Math.round((carried[a.id] / max) * 100));
          return (
            <div key={a.id} className="flex flex-col items-center gap-2 w-16">
              <div className="relative w-10 h-16 rounded-b-xl rounded-t-md border-2 border-stone-300 bg-white overflow-hidden flex items-end">
                <div
                  className={`w-full ${COLOR_DOT[a.color]} transition-all duration-700`}
                  style={{ height: `${pct}%` }}
                />
              </div>
              <span className="text-lg leading-none">{a.icon}</span>
              <span className="text-xs font-medium text-stone-600">{a.name}</span>
              <span className="text-[10px] font-mono text-stone-400">{carried[a.id]}/{Math.round(max)} pts</span>
            </div>
          );
        })}
      </div>
      <div className="text-[11px] text-stone-400 text-center mt-3">Target share ≈ {target.toFixed(1)} pts each this week</div>
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/*  Tasks                                                                 */
/* ---------------------------------------------------------------------- */

function TaskRow({ task, data, setData, compact }) {
  const room = data.rooms.find((r) => r.id === task.roomId);
  const assignee = data.members.find((m) => m.id === task.assigneeId);

  function complete() {
    setData((d) => ({
      ...d,
      tasks: d.tasks.map((t) => (t.id === task.id ? { ...t, lastCompletedAt: new Date().toISOString() } : t)),
    }));
  }

  function reassign(newId) {
    setData((d) => ({ ...d, tasks: d.tasks.map((t) => (t.id === task.id ? { ...t, assigneeId: newId } : t)) }));
  }

  const done = task.lastCompletedAt && new Date(task.lastCompletedAt).toDateString() === new Date().toDateString();

  return (
    <div className={`flex items-center justify-between bg-white rounded-2xl border border-stone-200 px-4 py-2.5 ${done ? "opacity-50" : ""}`}>
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={complete}
          className={`w-7 h-7 rounded-full flex items-center justify-center border-2 shrink-0 ${done ? "bg-emerald-600 border-emerald-600" : "border-stone-300 hover:border-emerald-500"}`}
        >
          {done && <Check size={14} className="text-white" />}
        </button>
        <div className="min-w-0">
          <div className="text-sm font-medium text-stone-800 truncate">{task.title}</div>
          <div className="text-xs text-stone-400 flex items-center gap-1 flex-wrap">
            {room && <span>{room.icon} {room.name}</span>}
            <span>· {task.recurrence}</span>
            <span className="font-mono">· {task.effortPoints} pts</span>
          </div>
        </div>
      </div>
      {!compact && (
        <select
          value={task.assigneeId || ""}
          onChange={(e) => reassign(e.target.value)}
          className={`text-xs rounded-full px-2.5 py-1 border-0 shrink-0 ml-2 ${assignee ? COLOR_CHIP[assignee.color] : "bg-stone-100 text-stone-500"}`}
        >
          {data.members.map((m) => (
            <option key={m.id} value={m.id}>{m.icon} {m.name}</option>
          ))}
        </select>
      )}
    </div>
  );
}

function TasksTab({ data, setData, me, openButler }) {
  const [grouping, setGrouping] = useState("room");
  const [showAdd, setShowAdd] = useState(false);

  const grouped = useMemo(() => {
    const key = grouping === "room" ? "roomId" : "assigneeId";
    const groups = {};
    data.tasks.forEach((t) => {
      const k = t[key] || "none";
      groups[k] = groups[k] || [];
      groups[k].push(t);
    });
    return groups;
  }, [data.tasks, grouping]);

  function groupLabel(k) {
    if (grouping === "room") {
      const r = data.rooms.find((r) => r.id === k);
      return r ? `${r.icon} ${r.name}` : "Unassigned room";
    }
    const m = data.members.find((m) => m.id === k);
    return m ? `${m.icon} ${m.name}` : "Unassigned";
  }

  function addTask(payload) {
    setData((d) => ({ ...d, tasks: [...d.tasks, { id: uid(), status: "open", lastCompletedAt: null, ...payload }] }));
    setShowAdd(false);
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex gap-1 bg-stone-200/60 rounded-full p-1">
          {["room", "assigneeId"].map((g) => (
            <button
              key={g}
              onClick={() => setGrouping(g)}
              className={`text-xs font-medium px-3 py-1.5 rounded-full ${grouping === g ? "bg-white shadow-sm text-stone-800" : "text-stone-500"}`}
            >
              By {g === "room" ? "room" : "person"}
            </button>
          ))}
        </div>
        <button onClick={() => setShowAdd(true)} className={s.btnPrimary}><Plus size={15} /> Add task</button>
      </div>

      {Object.keys(grouped).map((k) => (
        <div key={k}>
          <div className="text-xs font-semibold text-stone-500 uppercase tracking-wide mb-1.5">{groupLabel(k)}</div>
          <div className="space-y-2 mb-4">
            {grouped[k].map((t) => <TaskRow key={t.id} task={t} data={data} setData={setData} />)}
          </div>
        </div>
      ))}

      <EffortBalance data={data} />

      <button onClick={() => openButler("Rebalance our chores fairly this week")} className={`${s.btnSecondary} w-full justify-center`}>
        <Sparkles size={15} /> Ask the Butler to rebalance
      </button>

      {showAdd && (
        <Modal onClose={() => setShowAdd(false)} title="New task">
          <TaskForm data={data} onSubmit={addTask} />
        </Modal>
      )}
    </div>
  );
}

function TaskForm({ data, onSubmit }) {
  const [title, setTitle] = useState("");
  const [roomId, setRoomId] = useState(data.rooms[0]?.id || "");
  const [effortPoints, setEffortPoints] = useState(2);
  const [recurrence, setRecurrence] = useState("Weekly");
  const [assigneeId, setAssigneeId] = useState(data.members[0]?.id || "");

  return (
    <form onSubmit={(e) => { e.preventDefault(); if (!title.trim()) return; onSubmit({ title, roomId, effortPoints: Number(effortPoints), recurrence, assigneeId }); }} className="space-y-3">
      <div><label className={s.label}>Task</label><input className={s.input} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Water the plants" autoFocus /></div>
      <div className="grid grid-cols-2 gap-3">
        <div><label className={s.label}>Room</label>
          <select className={s.input} value={roomId} onChange={(e) => setRoomId(e.target.value)}>
            {data.rooms.map((r) => <option key={r.id} value={r.id}>{r.icon} {r.name}</option>)}
          </select>
        </div>
        <div><label className={s.label}>Effort points</label>
          <input type="number" min={1} max={10} className={s.input} value={effortPoints} onChange={(e) => setEffortPoints(e.target.value)} />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div><label className={s.label}>Recurrence</label>
          <select className={s.input} value={recurrence} onChange={(e) => setRecurrence(e.target.value)}>
            {["Daily", "Weekly", "Every 3rd day", "Once"].map((r) => <option key={r}>{r}</option>)}
          </select>
        </div>
        <div><label className={s.label}>Assign to</label>
          <select className={s.input} value={assigneeId} onChange={(e) => setAssigneeId(e.target.value)}>
            {data.members.map((m) => <option key={m.id} value={m.id}>{m.icon} {m.name}</option>)}
          </select>
        </div>
      </div>
      <button className={`${s.btnPrimary} w-full justify-center mt-2`}>Add task</button>
    </form>
  );
}

/* ---------------------------------------------------------------------- */
/*  Calendar                                                              */
/* ---------------------------------------------------------------------- */

function CalendarTab({ data, setData }) {
  const [showAdd, setShowAdd] = useState(false);
  const days = Array.from({ length: 10 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() + i);
    return d.toISOString().slice(0, 10);
  });

  function addEvent(payload) {
    setData((d) => ({ ...d, events: [...d.events, { id: uid(), source: "manual", ...payload }] }));
    setShowAdd(false);
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div style={{ fontFamily: "Fraunces, serif" }} className="text-base text-stone-800">Next 10 days</div>
        <button onClick={() => setShowAdd(true)} className={s.btnPrimary}><Plus size={15} /> Add event</button>
      </div>

      {days.map((iso) => {
        const evs = data.events.filter((e) => e.startAt === iso);
        const bills = data.bills.filter((b) => b.dueDate === iso);
        if (evs.length === 0 && bills.length === 0) return null;
        return (
          <div key={iso} className="flex gap-3">
            <div className="w-16 shrink-0 pt-1 text-right">
              <div className="text-xs font-semibold text-stone-500">{fmtDate(iso).split(" ")[0]}</div>
              <div className="text-[11px] text-stone-400">{fmtDate(iso).split(" ").slice(1).join(" ")}</div>
            </div>
            <div className="flex-1 space-y-1.5 border-l-2 border-stone-200 pl-3">
              {evs.map((e) => (
                <div key={e.id} className="bg-white rounded-xl border border-stone-200 px-3 py-2 flex items-center gap-2">
                  <div className="flex -space-x-1">
                    {e.memberIds.map((mid) => {
                      const m = data.members.find((m) => m.id === mid);
                      return m ? <span key={mid} className={`w-2 h-2 rounded-full ${COLOR_DOT[m.color]} ring-2 ring-white`} /> : null;
                    })}
                  </div>
                  <span className="text-sm text-stone-700">{e.title}</span>
                </div>
              ))}
              {bills.map((b) => (
                <div key={b.id} className="bg-orange-50 rounded-xl border border-orange-200 px-3 py-2 flex items-center gap-2">
                  <Receipt size={13} className="text-orange-600" />
                  <span className="text-sm text-orange-800">{b.vendor} due · ${b.amount.toFixed(2)}</span>
                </div>
              ))}
            </div>
          </div>
        );
      })}

      {showAdd && (
        <Modal onClose={() => setShowAdd(false)} title="New event">
          <EventForm data={data} onSubmit={addEvent} />
        </Modal>
      )}
    </div>
  );
}

function EventForm({ data, onSubmit }) {
  const [title, setTitle] = useState("");
  const [date, setDate] = useState(todayISO());
  const [memberIds, setMemberIds] = useState([]);

  function toggle(id) {
    setMemberIds((ids) => (ids.includes(id) ? ids.filter((i) => i !== id) : [...ids, id]));
  }

  return (
    <form onSubmit={(e) => { e.preventDefault(); if (!title.trim()) return; onSubmit({ title, startAt: date, endAt: date, memberIds }); }} className="space-y-3">
      <div><label className={s.label}>Event</label><input className={s.input} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Vet appointment" autoFocus /></div>
      <div><label className={s.label}>Date</label><input type="date" className={s.input} value={date} onChange={(e) => setDate(e.target.value)} /></div>
      <div>
        <label className={s.label}>Who's involved</label>
        <div className="flex flex-wrap gap-2">
          {data.members.map((m) => (
            <button type="button" key={m.id} onClick={() => toggle(m.id)}
              className={`${s.chip} border ${memberIds.includes(m.id) ? COLOR_CHIP[m.color] + " border-transparent" : "border-stone-300 text-stone-500"}`}>
              {m.icon} {m.name}
            </button>
          ))}
        </div>
      </div>
      <button className={`${s.btnPrimary} w-full justify-center mt-2`}>Add event</button>
    </form>
  );
}

/* ---------------------------------------------------------------------- */
/*  Groceries                                                             */
/* ---------------------------------------------------------------------- */

function GroceriesTab({ data, setData, me, openButler }) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState(GROCERY_CATS[0]);

  function add() {
    if (!name.trim()) return;
    setData((d) => ({ ...d, groceries: [...d.groceries, { id: uid(), name: name.trim(), quantity: "1", category, addedBy: me.id, checkedOff: false }] }));
    setName("");
  }
  function toggle(id) {
    setData((d) => ({ ...d, groceries: d.groceries.map((g) => (g.id === id ? { ...g, checkedOff: !g.checkedOff } : g)) }));
  }
  function remove(id) {
    setData((d) => ({ ...d, groceries: d.groceries.filter((g) => g.id !== id) }));
  }

  const byCat = {};
  data.groceries.forEach((g) => { byCat[g.category] = byCat[g.category] || []; byCat[g.category].push(g); });

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <input className={s.input} placeholder="Add an item… e.g. olive oil" value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === "Enter" && add()} />
        <select className="rounded-xl border border-stone-300 bg-white px-2 text-sm" value={category} onChange={(e) => setCategory(e.target.value)}>
          {GROCERY_CATS.map((c) => <option key={c}>{c}</option>)}
        </select>
        <button onClick={add} className={s.btnPrimary}><Plus size={15} /></button>
      </div>

      {Object.keys(byCat).map((cat) => (
        <div key={cat}>
          <div className="text-xs font-semibold text-stone-500 uppercase tracking-wide mb-1.5">{cat}</div>
          <div className="space-y-1.5 mb-3">
            {byCat[cat].map((g) => (
              <div key={g.id} className={`flex items-center justify-between bg-white rounded-xl border border-stone-200 px-3 py-2 ${g.checkedOff ? "opacity-45" : ""}`}>
                <button onClick={() => toggle(g.id)} className="flex items-center gap-2 flex-1 text-left">
                  <span className={`w-5 h-5 rounded-md border-2 flex items-center justify-center ${g.checkedOff ? "bg-emerald-600 border-emerald-600" : "border-stone-300"}`}>
                    {g.checkedOff && <Check size={12} className="text-white" />}
                  </span>
                  <span className={`text-sm text-stone-700 ${g.checkedOff ? "line-through" : ""}`}>{g.name}</span>
                </button>
                <button onClick={() => remove(g.id)} className="text-stone-300 hover:text-rose-500"><X size={14} /></button>
              </div>
            ))}
          </div>
        </div>
      ))}

      {data.groceries.length === 0 && <EmptyLine text="The list is clear. Tell the Butler when you run out of something." />}

      <button onClick={() => openButler("We're out of ")} className={`${s.btnSecondary} w-full justify-center`}>
        <Sparkles size={15} /> Tell the Butler what's out
      </button>
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/*  Bills + document vault                                                */
/* ---------------------------------------------------------------------- */

function BillsTab({ data, setData, me, openButler }) {
  const [showAdd, setShowAdd] = useState(false);
  const [showScan, setShowScan] = useState(false);
  const [tab, setTab] = useState("bills");

  function addBill(payload, doc) {
    let documentId = null;
    setData((d) => {
      let documents = d.documents;
      if (doc) {
        documentId = uid();
        documents = [...documents, { id: documentId, type: "bill", extractedFields: doc, uploadedAt: new Date().toISOString(), linkedBillId: null }];
      }
      const billId = uid();
      const bills = [...d.bills, { id: billId, status: "unpaid", addedBy: me.id, documentId, ...payload }];
      documents = documents.map((doc2) => (doc2.id === documentId ? { ...doc2, linkedBillId: billId } : doc2));
      return { ...d, bills, documents };
    });
    setShowAdd(false);
    setShowScan(false);
  }

  function markPaid(id) {
    setData((d) => ({ ...d, bills: d.bills.map((b) => (b.id === id ? { ...b, status: "paid" } : b)) }));
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex gap-1 bg-stone-200/60 rounded-full p-1">
          {["bills", "vault"].map((tKey) => (
            <button key={tKey} onClick={() => setTab(tKey)} className={`text-xs font-medium px-3 py-1.5 rounded-full ${tab === tKey ? "bg-white shadow-sm text-stone-800" : "text-stone-500"}`}>
              {tKey === "bills" ? "Bills" : "Document vault"}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <button onClick={() => setShowScan(true)} className={s.btnSecondary}><Camera size={15} /> Scan bill</button>
          <button onClick={() => setShowAdd(true)} className={s.btnPrimary}><Plus size={15} /> Add</button>
        </div>
      </div>

      <div className="text-xs text-stone-400 bg-stone-200/50 rounded-xl px-3 py-2">
        Bill photos are processed by the Claude API and stored only in this household's private vault.
      </div>

      {tab === "bills" ? (
        <div className="space-y-2">
          {[...data.bills].sort((a, b) => a.dueDate.localeCompare(b.dueDate)).map((b) => (
            <div key={b.id} className={`flex items-center justify-between bg-white rounded-2xl border border-stone-200 px-4 py-3 ${b.status === "paid" ? "opacity-50" : ""}`}>
              <div>
                <div className="text-sm font-medium text-stone-800">{b.vendor}</div>
                <div className="text-xs text-stone-400">{b.category} · due {fmtDate(b.dueDate)}{b.documentId && " · 📎 has document"}</div>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm font-mono text-stone-700">${b.amount.toFixed(2)}</span>
                {b.status === "unpaid" ? (
                  <button onClick={() => markPaid(b.id)} className="text-xs font-semibold text-emerald-700 hover:text-emerald-800">Mark paid</button>
                ) : (
                  <span className={`${s.chip} ${b.status === "paid" ? "bg-emerald-100 text-emerald-700" : "bg-sky-100 text-sky-700"}`}>{b.status}</span>
                )}
              </div>
            </div>
          ))}
          {data.bills.length === 0 && <EmptyLine text="No bills yet." />}
        </div>
      ) : (
        <div className="space-y-2">
          {data.documents.map((doc) => (
            <div key={doc.id} className="flex items-center gap-3 bg-white rounded-2xl border border-stone-200 px-4 py-3">
              <FileText size={18} className="text-stone-400" />
              <div className="flex-1">
                <div className="text-sm font-medium text-stone-800">{doc.extractedFields?.vendor || "Document"}</div>
                <div className="text-xs text-stone-400">{doc.type} · uploaded {new Date(doc.uploadedAt).toLocaleDateString()}</div>
              </div>
            </div>
          ))}
          {data.documents.length === 0 && <EmptyLine text="Scanned bills and important documents will show up here." />}
        </div>
      )}

      {showAdd && (
        <Modal onClose={() => setShowAdd(false)} title="Add a bill">
          <BillForm onSubmit={(payload) => addBill(payload, null)} />
        </Modal>
      )}
      {showScan && (
        <Modal onClose={() => setShowScan(false)} title="Scan a bill">
          <BillScanForm onConfirm={(payload, doc) => addBill(payload, doc)} />
        </Modal>
      )}
    </div>
  );
}

function BillForm({ onSubmit, initial }) {
  const [vendor, setVendor] = useState(initial?.vendor || "");
  const [amount, setAmount] = useState(initial?.amount ?? "");
  const [dueDate, setDueDate] = useState(initial?.dueDate || todayISO());
  const [category, setCategory] = useState(initial?.category || BILL_CATS[0]);

  return (
    <form onSubmit={(e) => { e.preventDefault(); if (!vendor.trim() || !amount) return; onSubmit({ vendor, amount: Number(amount), dueDate, category }); }} className="space-y-3">
      <div><label className={s.label}>Vendor</label><input className={s.input} value={vendor} onChange={(e) => setVendor(e.target.value)} placeholder="e.g. Riverside Water Co." autoFocus /></div>
      <div className="grid grid-cols-2 gap-3">
        <div><label className={s.label}>Amount ($)</label><input type="number" step="0.01" className={s.input} value={amount} onChange={(e) => setAmount(e.target.value)} /></div>
        <div><label className={s.label}>Due date</label><input type="date" className={s.input} value={dueDate} onChange={(e) => setDueDate(e.target.value)} /></div>
      </div>
      <div><label className={s.label}>Category</label>
        <select className={s.input} value={category} onChange={(e) => setCategory(e.target.value)}>
          {BILL_CATS.map((c) => <option key={c}>{c}</option>)}
        </select>
      </div>
      <button className={`${s.btnPrimary} w-full justify-center mt-2`}>Save bill</button>
    </form>
  );
}

function BillScanForm({ onConfirm }) {
  const [status, setStatus] = useState("idle"); // idle | reading | confirm | error
  const [extracted, setExtracted] = useState(null);
  const fileRef = useRef(null);

  async function handleFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setStatus("reading");
    try {
      const base64 = await fileToBase64(file);
      const text = await callClaude([
        {
          role: "user",
          content: [
            { type: "image", source: { type: "base64", media_type: file.type || "image/jpeg", data: base64 } },
            {
              type: "text",
              text: "This is a photo of a household bill or receipt. Extract the details and respond with ONLY a raw JSON object (no markdown fences, no preamble) in this exact shape: " +
                '{"vendor": string, "amount": number, "dueDate": "YYYY-MM-DD" or null, "category": one of ["Utilities","Rent/Mortgage","Insurance","Subscription","Internet","Other"], "accountNumber": string or null}. ' +
                "If a due date isn't visible, use null. Make your best reasonable guess for category.",
            },
          ],
        },
      ]);
      const json = extractJSON(text);
      setExtracted(json);
      setStatus("confirm");
    } catch (err) {
      setStatus("error");
    }
  }

  if (status === "confirm" && extracted) {
    return (
      <div>
        <p className="text-xs text-stone-500 mb-3">Here's what I read off the photo — check it before it saves.</p>
        <BillForm
          initial={{ vendor: extracted.vendor, amount: extracted.amount, dueDate: extracted.dueDate || todayISO(), category: BILL_CATS.includes(extracted.category) ? extracted.category : "Other" }}
          onSubmit={(payload) => onConfirm(payload, extracted)}
        />
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {status === "idle" && (
        <button onClick={() => fileRef.current?.click()} className={`${s.btnPrimary} w-full justify-center`}>
          <Camera size={16} /> Choose a photo
        </button>
      )}
      {status === "reading" && (
        <div className="flex flex-col items-center gap-2 py-6 text-stone-500">
          <Loader2 className="animate-spin" size={22} />
          <span className="text-sm">Reading the bill…</span>
        </div>
      )}
      {status === "error" && (
        <div className="text-sm text-rose-600 bg-rose-50 rounded-xl p-3">
          Couldn't read that photo clearly. Try again, or enter it manually.
          <button onClick={() => setStatus("idle")} className="block mt-2 text-xs font-semibold underline">Try again</button>
        </div>
      )}
      <input ref={fileRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={handleFile} />
    </div>
  );
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result.split(",")[1]);
    r.onerror = () => reject(new Error("read failed"));
    r.readAsDataURL(file);
  });
}

/* ---------------------------------------------------------------------- */
/*  People (members, pets, rooms)                                        */
/* ---------------------------------------------------------------------- */

function SetupTab({ data, setData }) {
  const [segment, setSegment] = useState("floorplan");
  const segments = [
    { id: "floorplan", label: "Floor plan", icon: LayoutGrid },
    { id: "devices", label: "Devices", icon: Lightbulb },
    { id: "family", label: "Family", icon: Users },
  ];
  return (
    <div className="space-y-4">
      <div className="flex gap-1 bg-stone-200/60 rounded-full p-1">
        {segments.map((sg) => {
          const Icon = sg.icon;
          return (
            <button
              key={sg.id}
              onClick={() => setSegment(sg.id)}
              className={`flex-1 flex items-center justify-center gap-1.5 text-xs font-medium px-2 py-1.5 rounded-full ${segment === sg.id ? "bg-white shadow-sm text-stone-800" : "text-stone-500"}`}
            >
              <Icon size={13} /> {sg.label}
            </button>
          );
        })}
      </div>
      {segment === "floorplan" && <FloorPlanTab data={data} setData={setData} />}
      {segment === "devices" && <DevicesTab data={data} setData={setData} />}
      {segment === "family" && <FamilyTab data={data} setData={setData} />}
    </div>
  );
}

function FamilyTab({ data, setData }) {
  const [addMember, setAddMember] = useState(false);
  const [addPet, setAddPet] = useState(false);

  function removeMember(id) {
    setData((d) => ({ ...d, members: d.members.filter((m) => m.id !== id) }));
  }
  function removePet(id) {
    setData((d) => ({ ...d, pets: d.pets.filter((p) => p.id !== id) }));
  }

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-1.5 text-stone-700"><Users size={16} /><span className="text-sm font-semibold">Family</span></div>
          <button onClick={() => setAddMember(true)} className={s.btnGhost}><Plus size={14} /> Add person</button>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {data.members.map((m) => (
            <div key={m.id} className="bg-white rounded-2xl border border-stone-200 p-3 flex items-center gap-2">
              <span className="text-2xl">{m.icon}</span>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-stone-800 truncate">{m.name}</div>
                <span className={`${s.chip} ${COLOR_CHIP[m.color]}`}>{m.role}</span>
              </div>
              <button onClick={() => removeMember(m.id)} className="text-stone-300 hover:text-rose-500"><Trash2 size={14} /></button>
            </div>
          ))}
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-1.5 text-stone-700"><PawPrint size={16} /><span className="text-sm font-semibold">Pets</span></div>
          <button onClick={() => setAddPet(true)} className={s.btnGhost}><Plus size={14} /> Add pet</button>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {data.pets.map((p) => (
            <div key={p.id} className="bg-white rounded-2xl border border-stone-200 p-3 flex items-center gap-2">
              <span className="text-2xl">{p.icon}</span>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-stone-800 truncate">{p.name}</div>
                <div className="text-xs text-stone-400">{p.species}</div>
              </div>
              <button onClick={() => removePet(p.id)} className="text-stone-300 hover:text-rose-500"><Trash2 size={14} /></button>
            </div>
          ))}
          {data.pets.length === 0 && <EmptyLine text="No pets yet." />}
        </div>
      </div>

      <div className={`${s.card} p-4 flex items-start gap-2`}>
        <ShieldCheck size={16} className="text-emerald-700 mt-0.5 shrink-0" />
        <p className="text-xs text-stone-500">Children see tasks, calendar, and groceries — bills and documents are hidden from their view and from anything the Butler does on their behalf.</p>
      </div>

      {addMember && <Modal onClose={() => setAddMember(false)} title="Add a person"><MemberForm onSubmit={(m) => { setData((d) => ({ ...d, members: [...d.members, { id: uid(), ...m }] })); setAddMember(false); }} /></Modal>}
      {addPet && <Modal onClose={() => setAddPet(false)} title="Add a pet"><PetForm onSubmit={(p) => { setData((d) => ({ ...d, pets: [...d.pets, { id: uid(), ...p }] })); setAddPet(false); }} /></Modal>}
    </div>
  );
}

function MemberForm({ onSubmit }) {
  const [name, setName] = useState("");
  const [role, setRole] = useState("adult");
  const [icon, setIcon] = useState(PERSON_ICONS[0]);
  const [color, setColor] = useState(PALETTE[0]);
  return (
    <form onSubmit={(e) => { e.preventDefault(); if (!name.trim()) return; onSubmit({ name, role, icon, color }); }} className="space-y-3">
      <div><label className={s.label}>Name</label><input className={s.input} value={name} onChange={(e) => setName(e.target.value)} autoFocus /></div>
      <div><label className={s.label}>Role</label>
        <select className={s.input} value={role} onChange={(e) => setRole(e.target.value)}>
          <option value="adult">Adult</option><option value="child">Child</option><option value="guest">Guest</option>
        </select>
      </div>
      <IconPicker label="Icon" icons={PERSON_ICONS} value={icon} onChange={setIcon} />
      <ColorPicker value={color} onChange={setColor} />
      <button className={`${s.btnPrimary} w-full justify-center mt-2`}>Add person</button>
    </form>
  );
}

function PetForm({ onSubmit }) {
  const [name, setName] = useState("");
  const [species, setSpecies] = useState("");
  const [icon, setIcon] = useState(PET_ICONS[0]);
  return (
    <form onSubmit={(e) => { e.preventDefault(); if (!name.trim()) return; onSubmit({ name, species, icon }); }} className="space-y-3">
      <div><label className={s.label}>Name</label><input className={s.input} value={name} onChange={(e) => setName(e.target.value)} autoFocus /></div>
      <div><label className={s.label}>Species</label><input className={s.input} value={species} onChange={(e) => setSpecies(e.target.value)} placeholder="e.g. Dog" /></div>
      <IconPicker label="Icon" icons={PET_ICONS} value={icon} onChange={setIcon} />
      <button className={`${s.btnPrimary} w-full justify-center mt-2`}>Add pet</button>
    </form>
  );
}

function RoomForm({ onSubmit }) {
  const [name, setName] = useState("");
  const [icon, setIcon] = useState(ROOM_ICONS[0]);
  return (
    <form onSubmit={(e) => { e.preventDefault(); if (!name.trim()) return; onSubmit({ name, icon }); }} className="space-y-3">
      <div><label className={s.label}>Room name</label><input className={s.input} value={name} onChange={(e) => setName(e.target.value)} autoFocus /></div>
      <IconPicker label="Icon" icons={ROOM_ICONS} value={icon} onChange={setIcon} />
      <button className={`${s.btnPrimary} w-full justify-center mt-2`}>Add room</button>
    </form>
  );
}

function IconPicker({ label, icons, value, onChange }) {
  return (
    <div>
      <label className={s.label}>{label}</label>
      <div className="flex flex-wrap gap-2">
        {icons.map((ic) => (
          <button type="button" key={ic} onClick={() => onChange(ic)} className={`text-xl w-9 h-9 rounded-xl flex items-center justify-center border-2 ${value === ic ? "border-emerald-600 bg-emerald-50" : "border-stone-200"}`}>{ic}</button>
        ))}
      </div>
    </div>
  );
}
function ColorPicker({ value, onChange }) {
  return (
    <div>
      <label className={s.label}>Color tag</label>
      <div className="flex gap-2">
        {PALETTE.map((c) => (
          <button type="button" key={c} onClick={() => onChange(c)} className={`w-7 h-7 rounded-full ${COLOR_DOT[c]} ${value === c ? "ring-2 ring-offset-2 ring-stone-400" : ""}`} />
        ))}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/*  Smart devices                                                         */
/* ---------------------------------------------------------------------- */

function DeviceRow({ device, data, setData, onEditRoom }) {
  const meta = DEVICE_TYPES[device.type] || { icon: "🔌", control: "toggle" };
  const room = data.rooms.find((r) => r.id === device.roomId);

  function update(patch) {
    setData((d) => ({ ...d, devices: d.devices.map((x) => (x.id === device.id ? { ...x, ...patch } : x)) }));
  }
  function remove() {
    setData((d) => ({ ...d, devices: d.devices.filter((x) => x.id !== device.id) }));
  }

  return (
    <div className="bg-white rounded-2xl border border-stone-200 px-4 py-3 flex items-center gap-3">
      <span className="text-xl shrink-0">{meta.icon}</span>
      <div className="flex-1 min-w-0">
        <div className="text-sm font-medium text-stone-800 truncate">{device.name}</div>
        <div className="text-xs text-stone-400">{device.type} · {room ? `${room.icon} ${room.name}` : "Unassigned"}</div>
      </div>

      {meta.control === "toggle" && <ToggleSwitch on={device.on} onChange={(on) => update({ on })} />}

      {meta.control === "dim" && (
        <div className="flex items-center gap-2">
          {device.on && (
            <input type="range" min={1} max={100} value={device.value ?? 70} onChange={(e) => update({ value: Number(e.target.value) })} className="w-16 accent-amber-500" />
          )}
          <ToggleSwitch on={device.on} onChange={(on) => update({ on })} />
        </div>
      )}

      {meta.control === "temp" && (
        <div className="flex items-center gap-1.5">
          <button onClick={() => update({ value: (device.value ?? 70) - 1 })} className="w-6 h-6 rounded-full bg-stone-100 flex items-center justify-center text-stone-500"><Minus size={12} /></button>
          <span className="text-sm font-mono w-9 text-center text-stone-700">{device.value ?? 70}°</span>
          <button onClick={() => update({ value: (device.value ?? 70) + 1 })} className="w-6 h-6 rounded-full bg-stone-100 flex items-center justify-center text-stone-500"><Plus size={12} /></button>
        </div>
      )}

      {meta.control === "lock" && (
        <button
          onClick={() => update({ locked: !device.locked })}
          className={`${s.chip} border ${device.locked ? "bg-stone-100 text-stone-600 border-stone-300" : "bg-rose-100 text-rose-700 border-rose-300"}`}
        >
          {device.locked ? <Lock size={12} /> : <Unlock size={12} />} {device.locked ? "Locked" : "Unlocked"}
        </button>
      )}

      <button onClick={remove} className="text-stone-300 hover:text-rose-500 shrink-0"><Trash2 size={14} /></button>
    </div>
  );
}

function ToggleSwitch({ on, onChange }) {
  return (
    <button
      onClick={() => onChange(!on)}
      className={`w-11 h-6 rounded-full relative transition-colors shrink-0 ${on ? "bg-emerald-600" : "bg-stone-300"}`}
    >
      <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${on ? "translate-x-[22px]" : "translate-x-0.5"}`} />
    </button>
  );
}

function DevicesTab({ data, setData }) {
  const [showAdd, setShowAdd] = useState(false);
  const grouped = {};
  data.devices.forEach((dev) => {
    const k = dev.roomId || "none";
    grouped[k] = grouped[k] || [];
    grouped[k].push(dev);
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="text-xs text-stone-400">{data.devices.length} device{data.devices.length === 1 ? "" : "s"} connected</div>
        <button onClick={() => setShowAdd(true)} className={s.btnPrimary}><Plus size={15} /> Add device</button>
      </div>

      {Object.keys(grouped).length === 0 && <EmptyLine text="No smart devices yet — add a light, lock, or thermostat to get started." />}

      {Object.keys(grouped).map((k) => {
        const room = data.rooms.find((r) => r.id === k);
        return (
          <div key={k}>
            <div className="text-xs font-semibold text-stone-500 uppercase tracking-wide mb-1.5">{room ? `${room.icon} ${room.name}` : "Unassigned"}</div>
            <div className="space-y-2 mb-3">
              {grouped[k].map((dev) => <DeviceRow key={dev.id} device={dev} data={data} setData={setData} />)}
            </div>
          </div>
        );
      })}

      {showAdd && (
        <Modal onClose={() => setShowAdd(false)} title="Add a device">
          <DeviceForm data={data} onSubmit={(dev) => { setData((d) => ({ ...d, devices: [...d.devices, { id: uid(), on: false, value: dev.type === "Thermostat" ? 70 : 50, locked: dev.type === "Lock" ? true : undefined, ...dev }] })); setShowAdd(false); }} />
        </Modal>
      )}
    </div>
  );
}

function DeviceForm({ data, onSubmit, initialRoomId }) {
  const [name, setName] = useState("");
  const [type, setType] = useState("Light");
  const [roomId, setRoomId] = useState(initialRoomId || "");

  return (
    <form onSubmit={(e) => { e.preventDefault(); if (!name.trim()) return; onSubmit({ name, type, roomId: roomId || null }); setName(""); }} className="space-y-3">
      <div><label className={s.label}>Device name</label><input className={s.input} value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Bedroom Lamp" autoFocus /></div>
      <div className="grid grid-cols-2 gap-3">
        <div><label className={s.label}>Type</label>
          <select className={s.input} value={type} onChange={(e) => setType(e.target.value)}>
            {Object.keys(DEVICE_TYPES).map((t) => <option key={t} value={t}>{DEVICE_TYPES[t].icon} {t}</option>)}
          </select>
        </div>
        <div><label className={s.label}>Room</label>
          <select className={s.input} value={roomId} onChange={(e) => setRoomId(e.target.value)}>
            <option value="">Unassigned</option>
            {data.rooms.map((r) => <option key={r.id} value={r.id}>{r.icon} {r.name}</option>)}
          </select>
        </div>
      </div>
      <button className={`${s.btnPrimary} w-full justify-center mt-2`}>Connect device</button>
    </form>
  );
}

/* ---------------------------------------------------------------------- */
/*  Floor plan builder                                                    */
/* ---------------------------------------------------------------------- */

function FloorPlanTab({ data, setData }) {
  const [openRoomId, setOpenRoomId] = useState(null);
  const dragRef = useRef(null);

  function updateLayout(roomId, patch) {
    setData((d) => ({ ...d, rooms: d.rooms.map((r) => (r.id === roomId ? { ...r, layout: { ...r.layout, ...patch } } : r)) }));
  }

  function addBlock(kind) {
    setData((d) => {
      const w = kind === "corridor" ? 1 : 3;
      const h = kind === "corridor" ? 4 : 3;
      let spot = { x: 0, y: 0 };
      outer: for (let y = 0; y <= GRID_ROWS - h; y++) {
        for (let x = 0; x <= GRID_COLS - w; x++) {
          const overlaps = d.rooms.some((r) => x < r.layout.x + r.layout.w && x + w > r.layout.x && y < r.layout.y + r.layout.h && y + h > r.layout.y);
          if (!overlaps) { spot = { x, y }; break outer; }
        }
      }
      const id = uid();
      const room = {
        id,
        name: kind === "corridor" ? "Hallway" : "New room",
        icon: kind === "corridor" ? "🚪" : "🚪",
        layout: { ...spot, w, h },
        furniture: [],
        kind,
        windows: { top: false, right: false, bottom: false, left: false },
      };
      return { ...d, rooms: [...d.rooms, room] };
    });
  }

  function onPointerDownBlock(e, room, mode) {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      id: room.id, mode, moved: false,
      startX: e.clientX, startY: e.clientY,
      orig: { ...room.layout },
    };
  }
  function onPointerMove(e) {
    const drag = dragRef.current;
    if (!drag) return;
    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) drag.moved = true;
    const cellsX = Math.round(dx / CELL);
    const cellsY = Math.round(dy / CELL);
    if (drag.mode === "move") {
      const x = clamp(drag.orig.x + cellsX, 0, GRID_COLS - drag.orig.w);
      const y = clamp(drag.orig.y + cellsY, 0, GRID_ROWS - drag.orig.h);
      updateLayout(drag.id, { x, y });
    } else {
      const w = clamp(drag.orig.w + cellsX, 1, GRID_COLS - drag.orig.x);
      const h = clamp(drag.orig.h + cellsY, 1, GRID_ROWS - drag.orig.y);
      updateLayout(drag.id, { w, h });
    }
  }
  function onPointerUpBlock(e, room) {
    const drag = dragRef.current;
    dragRef.current = null;
    if (drag && !drag.moved) setOpenRoomId(room.id);
  }

  const openRoom = data.rooms.find((r) => r.id === openRoomId);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs text-stone-400">Drag to move, pull the corner to stretch, tap to edit — including walls, windows, furniture and devices.</p>
        <div className="flex gap-1.5 shrink-0">
          <button onClick={() => addBlock("room")} className={s.btnPrimary}><Plus size={15} /> Room</button>
          <button onClick={() => addBlock("corridor")} className={s.btnSecondary}><Plus size={15} /> Corridor</button>
        </div>
      </div>

      <div
        className="relative bg-stone-100 rounded-2xl border-2 border-dashed border-stone-300 mx-auto touch-none select-none"
        style={{
          width: GRID_COLS * CELL,
          height: GRID_ROWS * CELL,
          backgroundImage: "radial-gradient(circle, #d6d3d1 1px, transparent 1px)",
          backgroundSize: `${CELL}px ${CELL}px`,
        }}
      >
        {data.rooms.map((room) => {
          const color = hashColor(room.id);
          const isCorridor = room.kind === "corridor";
          return (
            <div
              key={room.id}
              onPointerDown={(e) => onPointerDownBlock(e, room, "move")}
              onPointerMove={onPointerMove}
              onPointerUp={(e) => onPointerUpBlock(e, room)}
              className={`absolute rounded-lg border-2 flex flex-col items-center justify-center cursor-move transition-shadow hover:shadow-md ${isCorridor ? "border-stone-400 bg-stone-200" : BLOCK_BG[color]}`}
              style={{
                left: room.layout.x * CELL, top: room.layout.y * CELL,
                width: room.layout.w * CELL, height: room.layout.h * CELL,
                backgroundImage: isCorridor ? "repeating-linear-gradient(45deg, rgba(87,83,78,0.18) 0px, rgba(87,83,78,0.18) 4px, transparent 4px, transparent 10px)" : undefined,
              }}
            >
              {!isCorridor && <span className="text-lg leading-none">{room.icon}</span>}
              <span className={`text-[11px] font-semibold text-center px-1 leading-tight ${isCorridor ? "text-stone-600" : "text-stone-700"}`}>{room.name}</span>
              {!isCorridor && (room.furniture?.length > 0 || data.devices.some((dv) => dv.roomId === room.id)) && (
                <span className="text-[9px] text-stone-500">
                  {room.furniture?.length || 0} furn · {data.devices.filter((dv) => dv.roomId === room.id).length} dev
                </span>
              )}

              {/* window marks */}
              {room.windows?.top && <span className="absolute -top-[3px] left-1/4 right-1/4 h-[5px] bg-sky-400 rounded-full" />}
              {room.windows?.bottom && <span className="absolute -bottom-[3px] left-1/4 right-1/4 h-[5px] bg-sky-400 rounded-full" />}
              {room.windows?.left && <span className="absolute -left-[3px] top-1/4 bottom-1/4 w-[5px] bg-sky-400 rounded-full" />}
              {room.windows?.right && <span className="absolute -right-[3px] top-1/4 bottom-1/4 w-[5px] bg-sky-400 rounded-full" />}

              <div
                onPointerDown={(e) => onPointerDownBlock(e, room, "resize")}
                onPointerMove={onPointerMove}
                onPointerUp={(e) => onPointerUpBlock(e, room)}
                className="absolute bottom-0 right-0 w-4 h-4 bg-stone-500/70 rounded-tl-md cursor-nwse-resize"
              />
            </div>
          );
        })}
      </div>

      <div className="flex items-center gap-3 text-[10px] text-stone-400 px-1">
        <span className="flex items-center gap-1"><span className="w-3 h-1.5 rounded-full bg-sky-400 inline-block" /> Window</span>
        <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-stone-200 border border-stone-400 inline-block" style={{ backgroundImage: "repeating-linear-gradient(45deg, rgba(87,83,78,0.3) 0px, rgba(87,83,78,0.3) 2px, transparent 2px, transparent 5px)" }} /> Corridor</span>
      </div>

      {openRoom && (
        <RoomBlockModal room={openRoom} data={data} setData={setData} onClose={() => setOpenRoomId(null)} />
      )}
    </div>
  );
}

function RoomBlockModal({ room, data, setData, onClose }) {
  const [name, setName] = useState(room.name);
  const [icon, setIcon] = useState(room.icon);
  const [furnitureLabel, setFurnitureLabel] = useState("");
  const [furnitureIcon, setFurnitureIcon] = useState(FURNITURE_ICONS[0]);
  const [showAddDevice, setShowAddDevice] = useState(false);
  const isCorridor = room.kind === "corridor";

  function saveName() {
    setData((d) => ({ ...d, rooms: d.rooms.map((r) => (r.id === room.id ? { ...r, name, icon } : r)) }));
  }
  function setKind(kind) {
    setData((d) => ({ ...d, rooms: d.rooms.map((r) => (r.id === room.id ? { ...r, kind } : r)) }));
  }
  function toggleWindow(side) {
    setData((d) => ({ ...d, rooms: d.rooms.map((r) => (r.id === room.id ? { ...r, windows: { ...r.windows, [side]: !r.windows?.[side] } } : r)) }));
  }
  function addFurniture() {
    if (!furnitureLabel.trim()) return;
    setData((d) => ({ ...d, rooms: d.rooms.map((r) => (r.id === room.id ? { ...r, furniture: [...r.furniture, { id: uid(), icon: furnitureIcon, label: furnitureLabel.trim() }] } : r)) }));
    setFurnitureLabel("");
  }
  function removeFurniture(id) {
    setData((d) => ({ ...d, rooms: d.rooms.map((r) => (r.id === room.id ? { ...r, furniture: r.furniture.filter((f) => f.id !== id) } : r)) }));
  }
  function toggleDevice(devId, assign) {
    setData((d) => ({ ...d, devices: d.devices.map((dv) => (dv.id === devId ? { ...dv, roomId: assign ? room.id : null } : dv)) }));
  }
  function deleteRoom() {
    setData((d) => ({ ...d, rooms: d.rooms.filter((r) => r.id !== room.id) }));
    onClose();
  }

  const roomDevices = data.devices.filter((dv) => dv.roomId === room.id);
  const otherDevices = data.devices.filter((dv) => dv.roomId !== room.id);

  return (
    <Modal title="Edit room" onClose={onClose}>
      <div className="space-y-4">
        <div className="flex gap-2">
          <input className={s.input} value={name} onChange={(e) => setName(e.target.value)} onBlur={saveName} placeholder="Room name" />
        </div>

        <div>
          <label className={s.label}>Type</label>
          <div className="flex gap-1 bg-stone-200/60 rounded-full p-1">
            {[{ id: "room", label: "🚪 Room" }, { id: "corridor", label: "🧱 Corridor" }].map((k) => (
              <button
                key={k.id}
                type="button"
                onClick={() => setKind(k.id)}
                className={`flex-1 text-xs font-medium px-2 py-1.5 rounded-full ${room.kind === k.id || (!room.kind && k.id === "room") ? "bg-white shadow-sm text-stone-800" : "text-stone-500"}`}
              >
                {k.label}
              </button>
            ))}
          </div>
        </div>

        {!isCorridor && (
          <IconPicker label="Icon" icons={ROOM_ICONS} value={icon} onChange={(ic) => { setIcon(ic); setData((d) => ({ ...d, rooms: d.rooms.map((r) => (r.id === room.id ? { ...r, icon: ic } : r)) })); }} />
        )}

        <div>
          <label className={s.label}>Windows</label>
          <p className="text-[11px] text-stone-400 mb-1.5">Mark which walls of this {isCorridor ? "corridor" : "room"} have a window.</p>
          <div className="grid grid-cols-2 gap-1.5">
            {[{ id: "top", label: "↑ North wall" }, { id: "right", label: "→ East wall" }, { id: "bottom", label: "↓ South wall" }, { id: "left", label: "← West wall" }].map((w) => (
              <button
                key={w.id}
                type="button"
                onClick={() => toggleWindow(w.id)}
                className={`${s.chip} justify-center border ${room.windows?.[w.id] ? "bg-sky-100 text-sky-700 border-sky-300" : "bg-white text-stone-500 border-stone-200"}`}
              >
                {w.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className={s.label}>Furniture</label>
          <div className="flex flex-wrap gap-1.5 mb-2">
            {room.furniture.map((f) => (
              <span key={f.id} className={`${s.chip} bg-stone-100 text-stone-600`}>
                {f.icon} {f.label}
                <button onClick={() => removeFurniture(f.id)} className="ml-0.5 text-stone-400 hover:text-rose-500"><X size={11} /></button>
              </span>
            ))}
            {room.furniture.length === 0 && <span className="text-xs text-stone-400 italic">None yet</span>}
          </div>
          <div className="flex gap-1.5 flex-wrap mb-2">
            {FURNITURE_ICONS.map((ic) => (
              <button key={ic} onClick={() => setFurnitureIcon(ic)} className={`text-base w-7 h-7 rounded-lg flex items-center justify-center border-2 ${furnitureIcon === ic ? "border-emerald-600 bg-emerald-50" : "border-stone-200"}`}>{ic}</button>
            ))}
          </div>
          <div className="flex gap-2">
            <input className={s.input} value={furnitureLabel} onChange={(e) => setFurnitureLabel(e.target.value)} placeholder="e.g. Bookshelf" onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addFurniture())} />
            <button type="button" onClick={addFurniture} className={s.btnSecondary}><Plus size={14} /></button>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className={s.label + " mb-0"}>Smart devices</label>
            <button onClick={() => setShowAddDevice((v) => !v)} className="text-xs font-medium text-emerald-700">+ New device</button>
          </div>
          {showAddDevice && (
            <div className="mb-2 bg-stone-100 rounded-xl p-2.5">
              <DeviceForm data={data} initialRoomId={room.id} onSubmit={(dev) => { setData((d) => ({ ...d, devices: [...d.devices, { id: uid(), on: false, value: dev.type === "Thermostat" ? 70 : 50, locked: dev.type === "Lock" ? true : undefined, ...dev }] })); setShowAddDevice(false); }} />
            </div>
          )}
          <div className="space-y-1.5">
            {roomDevices.map((dv) => (
              <button key={dv.id} onClick={() => toggleDevice(dv.id, false)} className={`${s.chip} w-full justify-between bg-emerald-100 text-emerald-800`}>
                <span>{DEVICE_TYPES[dv.type]?.icon} {dv.name}</span><X size={12} />
              </button>
            ))}
          </div>
          {otherDevices.length > 0 && (
            <details className="mt-2">
              <summary className="text-xs text-stone-400 cursor-pointer">Assign an existing device…</summary>
              <div className="flex flex-wrap gap-1.5 mt-1.5">
                {otherDevices.map((dv) => (
                  <button key={dv.id} onClick={() => toggleDevice(dv.id, true)} className={`${s.chip} bg-stone-100 text-stone-600`}>
                    {DEVICE_TYPES[dv.type]?.icon} {dv.name}
                  </button>
                ))}
              </div>
            </details>
          )}
        </div>

        <button onClick={deleteRoom} className="w-full text-center text-xs font-medium text-rose-500 hover:text-rose-600 pt-1">Delete this room</button>
      </div>
    </Modal>
  );
}

/* ---------------------------------------------------------------------- */
/*  Modal                                                                  */
/* ---------------------------------------------------------------------- */

function Modal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 bg-stone-900/40 flex items-end sm:items-center justify-center z-40 p-0 sm:p-4" onClick={onClose}>
      <div className="bg-stone-50 rounded-t-3xl sm:rounded-3xl w-full sm:max-w-sm p-5 max-h-[85vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <div style={{ fontFamily: "Fraunces, serif" }} className="text-lg text-stone-800">{title}</div>
          <button onClick={onClose} className="text-stone-400 hover:text-stone-600"><X size={18} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------- */
/*  Butler — tool-calling chat panel                                      */
/* ---------------------------------------------------------------------- */

function applyButlerActions(actions, data, me) {
  let d = JSON.parse(JSON.stringify(data));
  const notes = [];
  const findMember = (name) => d.members.find((m) => m.name.toLowerCase() === String(name || "").toLowerCase())
    || d.members.find((m) => String(name || "").toLowerCase().includes(m.name.toLowerCase()));
  const findRoom = (name) => d.rooms.find((r) => r.name.toLowerCase() === String(name || "").toLowerCase())
    || d.rooms.find((r) => String(name || "").toLowerCase().includes(r.name.toLowerCase()));
  const findTask = (title) => d.tasks.find((t) => t.title.toLowerCase() === String(title || "").toLowerCase())
    || d.tasks.find((t) => t.title.toLowerCase().includes(String(title || "").toLowerCase()));
  const findBill = (vendor) => d.bills.find((b) => b.vendor.toLowerCase().includes(String(vendor || "").toLowerCase()));
  const findDevice = (name) => d.devices.find((dv) => dv.name.toLowerCase() === String(name || "").toLowerCase())
    || d.devices.find((dv) => dv.name.toLowerCase().includes(String(name || "").toLowerCase()));

  for (const a of actions || []) {
    try {
      const p = a.params || {};
      switch (a.tool) {
        case "create_task": {
          const room = findRoom(p.roomName);
          const assignee = findMember(p.assigneeName) || d.members[0];
          d.tasks.push({ id: uid(), roomId: room?.id || d.rooms[0]?.id, title: p.title, effortPoints: Number(p.effortPoints) || 2, recurrence: p.recurrence || "Weekly", assigneeId: assignee?.id, status: "open", lastCompletedAt: null });
          break;
        }
        case "complete_task": {
          const t = findTask(p.taskTitle);
          if (t) t.lastCompletedAt = new Date().toISOString();
          break;
        }
        case "reassign_task": {
          const t = findTask(p.taskTitle);
          const assignee = findMember(p.assigneeName);
          if (t && assignee) t.assigneeId = assignee.id;
          break;
        }
        case "add_grocery_item": {
          d.groceries.push({ id: uid(), name: p.name, quantity: p.quantity || "1", category: p.category || "Other", addedBy: me.id, checkedOff: false });
          break;
        }
        case "remove_grocery_item": {
          d.groceries = d.groceries.filter((g) => !g.name.toLowerCase().includes(String(p.name || "").toLowerCase()));
          break;
        }
        case "create_calendar_event": {
          const memberIds = (p.memberNames || []).map(findMember).filter(Boolean).map((m) => m.id);
          d.events.push({ id: uid(), title: p.title, startAt: p.date, endAt: p.date, memberIds: memberIds.length ? memberIds : [me.id], roomId: null, source: "butler" });
          break;
        }
        case "mark_bill_paid": {
          if (me.role === "child") { notes.push("Bill actions aren't available to child accounts."); break; }
          const b = findBill(p.vendor);
          if (b) b.status = "paid";
          break;
        }
        case "control_device": {
          const dv = findDevice(p.deviceName);
          if (!dv) { notes.push(`I couldn't find a device called "${p.deviceName}".`); break; }
          if (p.action === "on") dv.on = true;
          else if (p.action === "off") dv.on = false;
          else if (p.action === "lock") dv.locked = true;
          else if (p.action === "unlock") dv.locked = false;
          else if (p.action === "set_temp" || p.action === "set_value") dv.value = Number(p.value) || dv.value;
          break;
        }
        default:
          break;
      }
    } catch (e) { /* skip malformed action */ }
  }
  return { data: d, notes };
}

function ButlerPanel({ data, setData, me, seedText, onClose }) {
  const [messages, setMessages] = useState([
    { role: "assistant", text: `Hi, I'm ${data.butlerConfig.name}. I can add tasks, update groceries, control your smart devices, put things on the calendar, and (for adults) handle bills. What do you need?` },
  ]);
  const [input, setInput] = useState(seedText || "");
  const [sending, setSending] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => { scrollRef.current?.scrollTo({ top: 999999, behavior: "smooth" }); }, [messages, sending]);

  async function send() {
    const text = input.trim();
    if (!text || sending) return;
    setInput("");
    const nextMessages = [...messages, { role: "user", text }];
    setMessages(nextMessages);
    setSending(true);

    const isChild = me.role === "child";
    const stateSummary = {
      members: data.members.map((m) => ({ name: m.name, role: m.role })),
      pets: data.pets.map((p) => p.name),
      rooms: data.rooms.map((r) => r.name),
      openTasks: data.tasks.filter((t) => !t.lastCompletedAt).map((t) => ({ title: t.title, room: data.rooms.find((r) => r.id === t.roomId)?.name, assignee: data.members.find((m) => m.id === t.assigneeId)?.name, effortPoints: t.effortPoints, recurrence: t.recurrence })),
      groceries: data.groceries.filter((g) => !g.checkedOff).map((g) => g.name),
      devices: data.devices.map((dv) => ({ name: dv.name, type: dv.type, room: data.rooms.find((r) => r.id === dv.roomId)?.name || "unassigned", on: dv.on, value: dv.value, locked: dv.locked })),
      ...(isChild ? {} : { bills: data.bills.filter((b) => b.status !== "paid").map((b) => ({ vendor: b.vendor, amount: b.amount, dueDate: b.dueDate, status: b.status })) }),
    };

    const baseTools = ["create_task", "complete_task", "reassign_task", "add_grocery_item", "remove_grocery_item", "create_calendar_event", "control_device"];
    const availableTools = isChild ? baseTools : [...baseTools, "mark_bill_paid"];

    const systemPrompt =
      `You are ${data.butlerConfig.name}, the household Butler for "${data.household.name}". Persona: ${data.butlerConfig.persona}. Tone: ${data.butlerConfig.tone}. ` +
      `You are talking to ${me.name}, whose role is "${me.role}". ${isChild ? "This is a child account — you must NEVER take bill or document actions, and should redirect financial questions to an adult." : ""} ` +
      `Today's date is ${todayISO()}. Current household state: ${JSON.stringify(stateSummary)}. ` +
      `You can take actions using these tools: ${availableTools.join(", ")}. ` +
      `Respond with ONLY a raw JSON object, no markdown fences, no extra text, in exactly this shape: {"reply": string, "actions": [{"tool": string, "params": object}]}. ` +
      `The "reply" should be short, warm, and specific (like a real butler texting back), never robotic. Use "actions": [] if no action is needed. ` +
      `Tool params: create_task{title, roomName, effortPoints, recurrence, assigneeName}, complete_task{taskTitle}, reassign_task{taskTitle, assigneeName}, add_grocery_item{name, category, quantity}, remove_grocery_item{name}, create_calendar_event{title, date:"YYYY-MM-DD", memberNames:[]}, mark_bill_paid{vendor}, control_device{deviceName, action: one of "on"|"off"|"lock"|"unlock"|"set_temp", value?: number (for set_temp)}.`;

    const history = nextMessages.slice(-8).map((m) => ({ role: m.role === "assistant" ? "assistant" : "user", content: m.text }));

    try {
      const raw = await callClaude([{ role: "user", content: systemPrompt }, ...history]);
      const parsed = extractJSON(raw);
      const { data: newData, notes } = applyButlerActions(parsed.actions, data, me);
      setData(newData);
      const replyText = [parsed.reply, ...notes].filter(Boolean).join(" ");
      setMessages((m) => [...m, { role: "assistant", text: replyText || "Done." }]);
    } catch (err) {
      setMessages((m) => [...m, { role: "assistant", text: "I couldn't quite get that — could you try rephrasing?" }]);
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-stone-900/40 flex items-end sm:items-center justify-center z-50" onClick={onClose}>
      <div className="bg-stone-50 rounded-t-3xl sm:rounded-3xl w-full sm:max-w-sm h-[80vh] sm:h-[600px] flex flex-col" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-5 py-4 border-b border-stone-200">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-full bg-amber-400 flex items-center justify-center"><Sparkles size={16} className="text-stone-800" /></div>
            <div>
              <div style={{ fontFamily: "Fraunces, serif" }} className="text-base text-stone-800 leading-tight">{data.butlerConfig.name}</div>
              <div className="text-[11px] text-stone-400">Household Butler</div>
            </div>
          </div>
          <button onClick={onClose} className="text-stone-400 hover:text-stone-600"><X size={18} /></button>
        </div>

        <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-3 space-y-2.5">
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[80%] rounded-2xl px-3.5 py-2 text-sm ${m.role === "user" ? "bg-emerald-700 text-stone-50" : "bg-white border border-stone-200 text-stone-700"}`}>
                {m.text}
              </div>
            </div>
          ))}
          {sending && (
            <div className="flex justify-start">
              <div className="bg-white border border-stone-200 rounded-2xl px-3.5 py-2 text-sm text-stone-400 flex items-center gap-1.5">
                <Loader2 size={13} className="animate-spin" /> thinking
              </div>
            </div>
          )}
        </div>

        <div className="p-3 border-t border-stone-200 flex gap-2">
          <input
            className={s.input}
            placeholder={me.role === "child" ? "Ask about tasks, groceries, or the calendar…" : "Ask anything — I can act on it…"}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && send()}
            autoFocus
          />
          <button onClick={send} disabled={sending} className={s.btnPrimary}><Send size={15} /></button>
        </div>
      </div>
    </div>
  );
}
