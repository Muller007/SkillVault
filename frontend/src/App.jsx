import { useEffect, useState } from "react";
import { api } from "./api";

const LABELS = { plumbing: "Plumbing", electrical: "Electrical", cleaning: "Cleaning" };

export default function App() {
  const [tab, setTab] = useState("find");
  const [skills, setSkills] = useState([]);

  useEffect(() => {
    api.skills().then((d) => setSkills(d.skills)).catch(() => setSkills(Object.keys(LABELS)));
  }, []);

  return (
    <div className="container">
      <header>
        <h1>SkillVault</h1>
        <p className="tagline">Verified skills for workers. Trusted hires for customers.</p>
        <nav>
          <button className={tab === "find" ? "active" : ""} onClick={() => setTab("find")}>Find workers</button>
          <button className={tab === "join" ? "active" : ""} onClick={() => setTab("join")}>Join & get verified</button>
          <button className={tab === "gig" ? "active" : ""} onClick={() => setTab("gig")}>Post a job</button>
        </nav>
      </header>

      {tab === "find" && <FindWorkers skills={skills} />}
      {tab === "join" && <JoinAsWorker skills={skills} />}
      {tab === "gig" && <PostGig skills={skills} />}

      <footer>SkillVault MVP</footer>
    </div>
  );
}

function FindWorkers({ skills }) {
  const [skill, setSkill] = useState("");
  const [verifiedOnly, setVerifiedOnly] = useState(true);
  const [workers, setWorkers] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    api.workers(skill, verifiedOnly).then(setWorkers).catch((e) => setError(e.message));
  }, [skill, verifiedOnly]);

  return (
    <section className="card">
      <h2>Find workers</h2>
      <div className="row">
        <select value={skill} onChange={(e) => setSkill(e.target.value)}>
          <option value="">All skills</option>
          {skills.map((s) => <option key={s} value={s}>{LABELS[s] || s}</option>)}
        </select>
        <label className="check">
          <input type="checkbox" checked={verifiedOnly} onChange={(e) => setVerifiedOnly(e.target.checked)} />
          Verified only
        </label>
      </div>
      {error && <p className="error">{error}</p>}
      {workers.length === 0 && !error && <p className="muted">No workers yet. Be the first to get verified.</p>}
      <ul className="list">
        {workers.map((w) => (
          <li key={w.id}>
            <div>
              <strong>{w.name}</strong> {w.verified && <span className="badge">Verified</span>}
              <div className="muted">{LABELS[w.skill] || w.skill} · {w.location || "Location not set"}</div>
            </div>
            {w.score !== null && <div className="score">{w.score}%</div>}
          </li>
        ))}
      </ul>
    </section>
  );
}

function JoinAsWorker({ skills }) {
  const [form, setForm] = useState({ name: "", phone: "", location: "", skill: "" });
  const [worker, setWorker] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState([]);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const update = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function signup(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const w = await api.createWorker(form);
      const test = await api.test(form.skill);
      setWorker(w);
      setQuestions(test.questions);
      setAnswers(new Array(test.questions.length).fill(-1));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function submitTest(e) {
    e.preventDefault();
    if (answers.includes(-1)) return setError("Please answer every question.");
    setError("");
    setBusy(true);
    try {
      setResult(await api.submitTest(worker.id, answers));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  if (result) {
    return (
      <section className="card">
        <h2>{result.verified ? "You're verified!" : "Not verified yet"}</h2>
        <p className="big">{result.score}%</p>
        <p className="muted">Pass mark is {result.pass_mark}%.</p>
        {!result.verified && <p>Review the basics and try again later.</p>}
      </section>
    );
  }

  if (worker) {
    return (
      <section className="card">
        <h2>Skills test: {LABELS[worker.skill] || worker.skill}</h2>
        <form onSubmit={submitTest}>
          {questions.map((q, qi) => (
            <fieldset key={qi}>
              <legend>{qi + 1}. {q.q}</legend>
              {q.options.map((opt, oi) => (
                <label key={oi} className="option">
                  <input
                    type="radio"
                    name={`q${qi}`}
                    checked={answers[qi] === oi}
                    onChange={() => setAnswers(answers.map((a, i) => (i === qi ? oi : a)))}
                  />
                  {opt}
                </label>
              ))}
            </fieldset>
          ))}
          {error && <p className="error">{error}</p>}
          <button type="submit" disabled={busy}>{busy ? "Scoring..." : "Submit test"}</button>
        </form>
      </section>
    );
  }

  return (
    <section className="card">
      <h2>Join SkillVault</h2>
      <form onSubmit={signup}>
        <input placeholder="Full name" value={form.name} onChange={update("name")} required minLength={2} />
        <input placeholder="Phone (e.g. 0821234567)" value={form.phone} onChange={update("phone")} required minLength={7} />
        <input placeholder="Area (e.g. Soweto)" value={form.location} onChange={update("location")} />
        <select value={form.skill} onChange={update("skill")} required>
          <option value="">Choose your main skill</option>
          {skills.map((s) => <option key={s} value={s}>{LABELS[s] || s}</option>)}
        </select>
        {error && <p className="error">{error}</p>}
        <button type="submit" disabled={busy}>{busy ? "Saving..." : "Continue to test"}</button>
      </form>
    </section>
  );
}

function PostGig({ skills }) {
  const [form, setForm] = useState({ title: "", skill: "", location: "", budget: "" });
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  const update = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setError("");
    try {
      await api.createGig({ ...form, budget: Number(form.budget) });
      setDone(true);
    } catch (err) {
      setError(err.message);
    }
  }

  if (done) {
    return (
      <section className="card">
        <h2>Job posted</h2>
        <p>Verified workers in this skill will see it.</p>
        <button onClick={() => { setDone(false); setForm({ title: "", skill: "", location: "", budget: "" }); }}>
          Post another
        </button>
      </section>
    );
  }

  return (
    <section className="card">
      <h2>Post a job</h2>
      <form onSubmit={submit}>
        <input placeholder="What do you need done?" value={form.title} onChange={update("title")} required minLength={3} />
        <select value={form.skill} onChange={update("skill")} required>
          <option value="">Choose skill</option>
          {skills.map((s) => <option key={s} value={s}>{LABELS[s] || s}</option>)}
        </select>
        <input placeholder="Area" value={form.location} onChange={update("location")} />
        <input type="number" min="1" placeholder="Budget (ZAR)" value={form.budget} onChange={update("budget")} required />
        {error && <p className="error">{error}</p>}
        <button type="submit">Post job</button>
      </form>
    </section>
  );
}
