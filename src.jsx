import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  LayoutDashboard,
  FlaskConical,
  History,
  Settings,
  CalendarDays,
  Plus,
  ChevronDown,
  Moon,
  Zap,
  Smile,
  Target,
  ArrowRight,
  X,
  Dumbbell,
  BookOpen,
  Brain,
  Flower2,
  Check,
  Activity,
  Trash2,
  Sparkles,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";
import "@fontsource-variable/inter";
import "./style.css";
import Night from "./Night";
import { dateKey, sleep, duration, avg, fresh, sample, groups } from "./data";

const metrics = [
  ["sleep", "Sleep duration", Moon, "#4265ee"],
  ["productivity", "Productivity", Target, "#f28a37"],
  ["energy", "Energy", Zap, "#10aa87"],
  ["mood", "Mood", Smile, "#9860e8"],
];
const ratings = [...metrics.slice(1), ["quality", "Sleep quality"]];
const format = (day, options = { month: "short", day: "numeric" }) =>
  new Date(day + "T12:00").toLocaleDateString("en-US", options);
const rowsOf = (db) =>
  Object.keys(db.logs)
    .sort()
    .map((day) => ({ ...db.logs[day], day, sleep: sleep(db.logs[day]) }));
const score = (n) => (n == null ? "—" : n.toFixed(1));
const icons = { move: Dumbbell, read: BookOpen, work: Brain, quiet: Flower2 };
const demo = sample();
const key = "selfgraph.v1";

function Chart({ rows, series, mini = false, open }) {
  const values = rows
    .flatMap((r) => series.map(([id]) => r[id]))
    .filter((v) => v != null);
  if (!values.length)
    return mini ? null : (
      <p className="empty">Log a day to see your trends here.</p>
    );
  return (
    <ResponsiveContainer width="100%" height="100%" minWidth={0}>
      <AreaChart
        data={rows}
        margin={
          mini
            ? { top: 4, left: 1, right: 1, bottom: 1 }
            : { left: 0, right: 18, top: 10, bottom: 0 }
        }
        onClick={(s) => {
          if (open && s.activeLabel) open(s.activeLabel);
        }}
      >
        <defs>
          {series.map(([id, , , color]) => (
            <linearGradient key={id} id={id + mini} x2="0" y2="1">
              <stop stopColor={color} stopOpacity={mini ? 0.23 : 0.14} />
              <stop offset="1" stopColor={color} stopOpacity="0" />
            </linearGradient>
          ))}
        </defs>
        {!mini && (
          <CartesianGrid
            vertical={false}
            strokeDasharray="4 4"
            stroke="#e3e8f1"
          />
        )}
        <YAxis
          hide={mini}
          domain={
            mini
              ? ["dataMin - 1", "dataMax"]
              : [0, Math.max(10, Math.ceil(Math.max(...values)))]
          }
          width={32}
          tickCount={6}
          axisLine={false}
          tickLine={false}
          tickMargin={12}
        />
        <XAxis
          hide={mini}
          dataKey="day"
          tickFormatter={(d) => format(d)}
          tickLine={false}
          axisLine={false}
          tickMargin={10}
          minTickGap={16}
        />
        {!mini && (
          <Tooltip
            labelFormatter={(d) => format(d)}
            formatter={(v, n) => [
              n === "Sleep duration" ? duration(v) : v + "/10",
              n,
            ]}
          />
        )}
        {series.map(([id, label, , color]) => (
          <Area
            key={id}
            type="monotone"
            dataKey={id}
            name={label}
            stroke={color}
            strokeWidth={mini ? 2 : 2.6}
            fill={"url(#" + id + mini + ")"}
            dot={
              !mini && rows.length <= 30
                ? { fill: "white", strokeWidth: 2, r: 3 }
                : values.length === 1
            }
            isAnimationActive={false}
          />
        ))}
      </AreaChart>
    </ResponsiveContainer>
  );
}
function App() {
  const [data, setData] = useState(() =>
    JSON.parse(localStorage.getItem(key) || "null"),
  );
  const db = data || demo;
  const [page, setPage] = useState("Overview"),
    [days, setDays] = useState(14),
    [modal, show] = useState(""),
    [day, setDay] = useState(dateKey()),
    [out, setOut] = useState(1);
  const all = rowsOf(db),
    dates = Array.from({ length: days }, (_, i) => dateKey(i - days + 1));
  const rows = dates.map((day) => all.find((r) => r.day === day) || { day });
  const [outId, outName] = metrics[out];
  const bands = groups(rows, outId),
    rank = bands.filter((b) => b.n >= 3).sort((a, b) => b.value - a.value);
  const best =
    rank.length >= 2 && rank[0].value > rank[1].value ? rank[0] : null;
  const personal = data || fresh();
  function save(next) {
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      alert("Could not save. Check browser storage.");
      return;
    }
    setData(next);
    show("");
  }
  function edit(d) {
    setDay(d);
    show("Daily log");
  }
  function navigate(p) {
    setPage(p);
    window.scrollTo(0, 0);
  }
  useEffect(() => {
    const esc = (e) => {
      if (e.key === "Escape") show("");
    };
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, []);
  const range = (
    <label className="range">
      <CalendarDays size={17} />
      Last {days} days
      <ChevronDown size={16} />
      <select
        aria-label="Date range"
        value={days}
        onChange={(e) => setDays(+e.target.value)}
      >
        {[7, 14, 30, 90].map((n) => (
          <option key={n} value={n}>
            Last {n} days
          </option>
        ))}
      </select>
    </label>
  );
  const compare = (
    <label className="range">
      {outName}
      <ChevronDown size={15} />
      <select
        aria-label="Compare sleep with"
        value={out}
        onChange={(e) => setOut(+e.target.value)}
      >
        {metrics.slice(1).map(([, name], i) => (
          <option key={name} value={i + 1}>
            {name}
          </option>
        ))}
      </select>
    </label>
  );
  return (
    <>
      <header>
        <div className="wrap bar">
          <strong className="brand">
            <svg width="35" height="35" viewBox="0 0 36 36">
              <rect width="36" height="36" rx="11" fill="#4062ed" />
              <path
                d="M6 23l8-10 7 8 9-12"
                fill="none"
                stroke="white"
                strokeWidth="2.6"
              />
              {[
                [6, 23],
                [14, 13],
                [21, 21],
                [30, 9],
              ].map(([x, y]) => (
                <circle key={x} cx={x} cy={y} r="2.5" fill="white" />
              ))}
            </svg>
            SelfGraph
          </strong>
          <nav>
            {[
              ["Overview", LayoutDashboard],
              ["Experiments", FlaskConical],
              ["History", History],
            ].map(([p, I]) => (
              <button
                key={p}
                className={p === page ? "active" : ""}
                onClick={() => navigate(p)}
              >
                <I size={18} />
                {p}
              </button>
            ))}
          </nav>
          <button aria-label="Settings" onClick={() => show("Settings")}>
            <Settings size={20} />
          </button>
          <button className="avatar" onClick={() => show("Settings")}>
            Y
          </button>
        </div>
      </header>
      <main className="wrap">
        <div className="row title">
          <h1>{page}</h1>
          {!data && (
            <button className="badge" onClick={() => show("Sample data")}>
              Sample data
            </button>
          )}
          <span className="push" />
          {page !== "History" && range}
          <button className="primary" onClick={() => edit(dateKey())}>
            <Plus size={19} />
            Log day
          </button>
        </div>
        {page === "Overview" && (
          <>
            <section className="cards">
              {metrics.map(([id, name, I, color], i) => {
                const v = avg(rows.map((r) => r[id]).filter((v) => v != null));
                return (
                  <article key={id}>
                    <div className="row">
                      <i style={{ color, background: color + "16" }}>
                        <I size={19} />
                      </i>
                      {name}
                    </div>
                    <div className="row value">
                      {i === 0 ? (
                        duration(v)
                      ) : (
                        <>
                          {score(v)}
                          <small>/10</small>
                        </>
                      )}
                      <div className="spark">
                        <Chart mini rows={rows} series={[metrics[i]]} />
                      </div>
                    </div>
                  </article>
                );
              })}
            </section>
            <section className="split">
              <article className="graph">
                <div className="row">
                  <h2>Sleep & {outName.toLowerCase()}</h2>
                  <span className="push" />
                  {compare}
                </div>
                <div className="row legend">
                  {[metrics[0], metrics[out]].map(([id, label, , color]) => (
                    <span key={id}>
                      <b style={{ background: color }} />
                      {label} {id === "sleep" ? "(h)" : "(/10)"}
                    </span>
                  ))}
                </div>
                <div className="plot">
                  <Chart
                    rows={rows}
                    series={[metrics[0], metrics[out]]}
                    open={edit}
                  />
                </div>
              </article>
              <article className="insight">
                <Night />
                <div>
                  <strong className="row">
                    <Sparkles size={16} />
                    Sleep insight
                  </strong>
                  <h2>
                    {best ? best.label + " of sleep" : "Finding your range"}
                  </h2>
                  <p>
                    {best
                      ? "Your highest average " +
                        outName.toLowerCase() +
                        " was " +
                        score(best.value) +
                        "/10 after this much sleep, across " +
                        best.n +
                        " days."
                      : "Record sleep and " +
                        outName.toLowerCase() +
                        " on at least three days in each of two sleep ranges to compare results."}
                  </p>
                  <button
                    className="link"
                    onClick={() => navigate("Experiments")}
                  >
                    View experiment <ArrowRight size={16} />
                  </button>
                </div>
              </article>
            </section>
          </>
        )}
        {page === "Experiments" && (
          <article>
            <div className="row">
              <h2>Sleep duration vs. {outName.toLowerCase()}</h2>
              <span className="push" />
              {compare}
            </div>
            <p>
              Which nights are followed by your best days? Each bar shows the
              average rating for that range. Ranges include the lower bound
              only.
            </p>
            {bands.map((b) => (
              <div className="band" key={b.label}>
                {b.label}
                <div>
                  <div style={{ width: (b.value || 0) * 10 + "%" }} />
                </div>
                {score(b.value)}
                <small>{b.n} days</small>
              </div>
            ))}
            <p>
              {best
                ? "Highest average among ranges with at least three days each: " +
                  best.label +
                  ". "
                : "No clear leader among ranges with three or more days yet. "}
              These associations cannot establish cause or your ideal sleep
              need. Consider stress, illness and changes in routine.
            </p>
          </article>
        )}
        {page !== "History" ? (
          <article>
            <div className="row">
              <h2>
                {page === "Overview" ? "Habit tracker" : "Habit experiments"}
              </h2>
              <span className="push" />
              <button className="outline" onClick={() => show("Add habit")}>
                <Plus size={16} />
                Add habit
              </button>
            </div>
            {page === "Overview" ? (
              <div
                className="scroll"
                ref={(el) => {
                  if (el) el.scrollLeft = el.scrollWidth;
                }}
              >
                <table>
                  <thead>
                    <tr>
                      <th>Habit</th>
                      {dates.map((d) => (
                        <th key={d}>
                          {format(d, { weekday: "short" })}
                          <br />
                          {Number(d.slice(-2))}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {db.habits.map(({ name, id, unit }, k) => {
                      const I = icons[id] || Activity,
                        color = ["#496af3", "#11ad90", "#9960e7", "#f59041"][
                          k % 4
                        ];
                      return (
                        <tr key={id}>
                          <td>
                            <span className="row">
                              <I color={color} size={18} />
                              {name}
                            </span>
                          </td>
                          {rows.map((r) => (
                            <td key={r.day}>
                              <button
                                onClick={() => edit(r.day)}
                                title={
                                  name +
                                  " · " +
                                  r.day +
                                  " · " +
                                  (r[id] ?? "Unlogged") +
                                  " " +
                                  unit
                                }
                                style={{
                                  background:
                                    r[id] > 0
                                      ? color
                                      : r[id] === 0
                                        ? "#d4dae6"
                                        : "#f0f3f9",
                                }}
                              >
                                {r[id] > 0 ? (
                                  <Check size={15} />
                                ) : r[id] === 0 ? (
                                  "–"
                                ) : (
                                  ""
                                )}
                              </button>
                            </td>
                          ))}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              db.habits.map((h) => {
                const series = rows.filter(
                  (r) => r[h.id] != null && r[outId] != null,
                );
                return (
                  <div className="experiment" key={h.id}>
                    <h3>
                      {h.name} · {h.unit}
                    </h3>
                    <p>
                      {h.question ||
                        "How does this relate to my " +
                          outName.toLowerCase() +
                          "?"}
                    </p>
                    {["Days with activity", "Days logged as zero"].map(
                      (title, i) => {
                        const set = series.filter((r) =>
                          i ? r[h.id] === 0 : r[h.id] > 0,
                        );
                        return (
                          <p key={title}>
                            {title} ({set.length}) · Average{" "}
                            {outName.toLowerCase()}{" "}
                            <strong>
                              {score(avg(set.map((r) => r[outId])))}
                            </strong>
                          </p>
                        );
                      },
                    )}
                    <button className="link" onClick={() => show(h)}>
                      Manage habit
                    </button>
                  </div>
                );
              })
            )}
          </article>
        ) : (
          <HistoryList all={all} db={db} edit={edit} />
        )}
      </main>
      {modal && (
        <div
          className="shade"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) show("");
          }}
        >
          <article role="dialog" aria-modal="true" className="dialog">
            <div className="row">
              <h2>{modal.name || modal}</h2>
              <span className="push" />
              <button aria-label="Close" onClick={() => show("")}>
                <X />
              </button>
            </div>
            {!data && (
              <p>
                You're viewing sample data. Saving starts your personal tracker
                with no sample entries.
              </p>
            )}
            {modal === "Sample data" && (
              <button className="primary" onClick={() => save(fresh())}>
                Start empty tracker
              </button>
            )}
            {modal === "Daily log" && (
              <Log key={day} {...{ day, setDay, personal, save }} />
            )}
            {(modal === "Add habit" || modal.id) && (
              <Habit {...{ modal, personal, save }} />
            )}
            {modal === "Settings" && <SettingsPanel {...{ data, save }} />}
          </article>
        </div>
      )}
    </>
  );
}
function HistoryList({ all, db, edit }) {
  return (
    <article>
      <h2>Daily entries</h2>
      {!all.length && <p>No entries yet.</p>}
      {all.reverse().map((r) => (
        <button key={r.day} className="entry" onClick={() => edit(r.day)}>
          <strong>{format(r.day, { dateStyle: "medium" })}</strong>
          <p>
            Sleep {duration(r.sleep)} ·{" "}
            {ratings
              .filter(([id]) => r[id] != null)
              .map(([id, name]) => name + " " + r[id])
              .join(" · ")}
          </p>
          {db.habits
            .filter((h) => r[h.id] != null)
            .map((h) => h.name + " " + r[h.id] + " " + h.unit)
            .join(" · ")}
          {r.notes && <p>{r.notes}</p>}
        </button>
      ))}
    </article>
  );
}
function Log({ day, setDay, personal, save }) {
  const [entry, set] = useState(personal.logs[day] || {});
  const field = (id) => ({
    value: entry[id] ?? "",
    onChange: (e) => set({ ...entry, [id]: e.target.value }),
  });
  function submit(e) {
    e.preventDefault();
    const clean = {};
    for (const [id, v] of Object.entries(entry))
      if (v !== "")
        clean[id] = ["notes", "start", "end"].includes(id) ? v : Number(v);
    if (!Object.keys(clean).length)
      return alert("Enter at least one measurement or note.");
    if ((clean.start || clean.end || clean.awake) && !(sleep(clean) > 0))
      return alert("Enter both sleep times and check awake minutes.");
    save({ ...personal, logs: { ...personal.logs, [day]: clean } });
  }
  return (
    <form onSubmit={submit}>
      <label>
        Wake date
        <input
          type="date"
          value={day}
          max={dateKey()}
          onChange={(e) => {
            if (e.target.value && e.target.value <= dateKey())
              setDay(e.target.value);
          }}
        />
      </label>
      <h3>Morning</h3>
      <div className="fields">
        <label>
          Fell asleep
          <input type="time" {...field("start")} />
        </label>
        <label>
          Woke up
          <input type="time" {...field("end")} />
        </label>
        <label>
          Minutes awake
          <input type="number" min="0" {...field("awake")} />
        </label>
        <label>
          Total sleep<h2>{duration(sleep(entry) > 0 ? sleep(entry) : null)}</h2>
        </label>
      </div>
      {[ratings[3], ...ratings.slice(0, 3)].map(([id, name], i) => (
        <div key={id}>
          {i === 1 && <h3>Evening</h3>}
          <label>{name}</label>
          <div className="scale">
            {Array.from({ length: 10 }, (_, j) => (
              <button
                key={j}
                type="button"
                className={entry[id] === j + 1 ? "primary" : "outline"}
                onClick={() =>
                  set({ ...entry, [id]: entry[id] === j + 1 ? "" : j + 1 })
                }
              >
                {j + 1}
              </button>
            ))}
          </div>
        </div>
      ))}
      <h3>Habits</h3>
      <div className="fields">
        {personal.habits.map((h) => (
          <label key={h.id}>
            {h.name} ({h.unit})
            <input type="number" min="0" step="any" {...field(h.id)} />
          </label>
        ))}
      </div>
      <label>
        Daily reflection
        <textarea
          placeholder="How did you feel? What helped or got in the way?"
          {...field("notes")}
        />
      </label>
      <div className="row">
        {personal.logs[day] && (
          <button
            type="button"
            onClick={() => {
              if (confirm("Delete this entry?")) {
                const logs = { ...personal.logs };
                delete logs[day];
                save({ ...personal, logs });
              }
            }}
          >
            <Trash2 size={16} />
            Delete
          </button>
        )}
        <span className="push" />
        <button className="primary">Save entry</button>
      </div>
    </form>
  );
}
function Habit({ modal, personal, save }) {
  const rest = personal.habits.filter((h) => h.id !== modal.id);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const h = {
          id: modal.id || "habit-" + Date.now(),
          ...Object.fromEntries(new FormData(e.target)),
        };
        if (
          !h.name.trim() ||
          !h.unit.trim() ||
          rest.some((x) => x.name.toLowerCase() === h.name.trim().toLowerCase())
        )
          return alert("Enter a unique name and a unit.");
        save({
          ...personal,
          habits: modal.id
            ? personal.habits.map((x) => (x.id === h.id ? h : x))
            : [...rest, h],
        });
      }}
    >
      <label>
        Habit name
        <input
          name="name"
          defaultValue={modal.name}
          required
          maxLength="40"
          placeholder="Caffeine"
        />
      </label>
      <label>
        Daily unit
        <input
          name="unit"
          required
          defaultValue={modal.unit}
          placeholder="cups"
          readOnly={!!modal.id}
        />
      </label>
      <label>
        Experiment question
        <textarea
          name="question"
          defaultValue={modal.question}
          placeholder="How does this affect my energy?"
        />
      </label>
      <p>
        Log positive amounts for activity, zero for none, or leave blank for
        missing data.
      </p>
      <div className="row">
        {modal.id && (
          <button
            type="button"
            onClick={() => {
              if (confirm("Remove habit and all its measurements?")) {
                const logs = structuredClone(personal.logs);
                Object.values(logs).forEach((r) => delete r[modal.id]);
                save({ habits: rest, logs });
              }
            }}
          >
            Remove
          </button>
        )}
        <span className="push" />
        <button className="primary">Save habit</button>
      </div>
    </form>
  );
}
function SettingsPanel({ data, save }) {
  return (
    <>
      <p>
        Records stay in this browser on this device. Download a backup before
        clearing site data or changing devices.
      </p>
      {data && (
        <a
          download="selfgraph.json"
          href={
            "data:application/json;charset=utf-8," +
            encodeURIComponent(JSON.stringify(data))
          }
        >
          Download JSON backup
        </a>
      )}
      <label>
        Restore JSON backup
        <input
          type="file"
          accept=".json"
          onChange={async (e) => {
            const file = e.target.files[0];
            if (!file) return;
            try {
              const db = JSON.parse(await file.text());
              if (
                !Array.isArray(db.habits) ||
                !db.habits.every(
                  (h) =>
                    h &&
                    typeof h.name === "string" &&
                    typeof h.unit === "string" &&
                    typeof h.id === "string" &&
                    (!h.question || typeof h.question === "string"),
                ) ||
                !db.logs ||
                Array.isArray(db.logs) ||
                typeof db.logs !== "object"
              )
                throw Error();
              for (const [day, r] of Object.entries(db.logs)) {
                if (
                  !/^\d{4}-\d\d-\d\d$/.test(day) ||
                  isNaN(Date.parse(day)) ||
                  !r ||
                  typeof r !== "object" ||
                  Array.isArray(r)
                )
                  throw Error();
                for (const [k, v] of Object.entries(r))
                  if (
                    ["notes", "start", "end"].includes(k)
                      ? typeof v !== "string"
                      : !Number.isFinite(v)
                  )
                    throw Error();
              }
              if (confirm("Replace current records with this backup?"))
                save(db);
            } catch {
              alert("Invalid backup.");
            }
          }}
        />
      </label>
      <button
        className="outline"
        onClick={() => {
          if (!data || confirm("Delete all personal data from this browser?"))
            save(fresh());
        }}
      >
        {data ? "Erase all records and reset habits" : "Start empty tracker"}
      </button>
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
