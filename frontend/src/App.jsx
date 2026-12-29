import React, { useState, useEffect, useRef } from "react";
import {
  Compass,
  ContactRound,
  ClipboardList,
  BriefcaseBusiness,
  MapPin,
  Search,
  ChevronRight,
  ArrowUpRight,
  Menu,
  X,
  Info,
  RefreshCw,
  Check,
  Plus,
  FileText,
  Shield,
  Download,
  Pencil,
  Trash2,
  Hammer,
  Scissors,
  Sparkles,
  Shirt,
  Sprout,
  Monitor,
  ArrowRight,
  Users,
  CalendarDays,
} from "lucide-react";
import {
  KEY,
  CATEGORIES,
  AREAS,
  KINDS,
  professionals,
  initial,
  read,
  searchPros,
  saveProfile,
  addEvidence,
  makeRequest,
  allowed,
  changeStatus,
  today,
  dateLabel,
} from "./vault.js";
const tabs = [
  ["Discover", Compass],
  ["My passport", ContactRound],
  ["Service requests", ClipboardList],
];
const icons = [Hammer, Scissors, Sparkles, Shirt, Sprout, Monitor];
const initials = (name) =>
  name
    .split(" ")
    .filter(Boolean)
    .map((s) => s[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
function Evidence({ items, onRemove }) {
  return items.length ? (
    <div className="evidence-list">
      {items.map((e) => (
        <article key={e.id} className="evidence">
          <div className="entry-icon">
            <FileText size={20} />
          </div>
          <div>
            <strong>{e.title}</strong>
            <span>{e.kind} · Self-submitted</span>
            <p>{e.description}</p>
          </div>
          {onRemove && (
            <button
              className="icon-button danger"
              onClick={() => onRemove(e.id)}
              aria-label={"Remove evidence " + e.title}
            >
              <Trash2 size={18} />
            </button>
          )}
        </article>
      ))}
    </div>
  ) : (
    <p className="empty">No evidence added yet.</p>
  );
}
export default function App() {
  const [data, setData] = useState(() => {
      try {
        return read(localStorage);
      } catch {
        return initial();
      }
    }),
    [page, setPage] = useState("Discover"),
    [query, setQuery] = useState(""),
    [category, setCategory] = useState("All categories"),
    [area, setArea] = useState("All areas"),
    [evidenceOnly, setEvidenceOnly] = useState(false),
    [detail, setDetail] = useState(null),
    [modal, setModal] = useState(null),
    [fields, setFields] = useState({}),
    [error, setError] = useState(""),
    [toast, setToast] = useState(""),
    [mobile, setMobile] = useState(false),
    [storageError, setStorageError] = useState(false);
  const dialog = useRef(null),
    p = data.profile;
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
      setStorageError(false);
    } catch {
      setStorageError(true);
    }
  }, [data]);
  useEffect(() => {
    if (modal && !dialog.current.open) dialog.current.showModal();
    else if (!modal && dialog.current.open) dialog.current.close();
  }, [modal]);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 3400);
    return () => clearTimeout(t);
  }, [toast]);
  const list = searchPros(professionals, {
    query,
    category,
    area,
    evidenceOnly,
  });
  const jump = (page) => {
    setPage(page);
    setMobile(false);
    setDetail(null);
  };
  const open = (m, f = {}) => {
      setError("");
      setFields(f);
      setModal(m);
    },
    close = () => {
      setModal(null);
      setError("");
    },
    update = (k, v) => setFields((f) => ({ ...f, [k]: v }));
  function submit(e) {
    e.preventDefault();
    try {
      if (modal === "profile") {
        const profile = saveProfile(fields, p);
        setData((d) => ({ ...d, profile }));
        setToast("Passport updated on this device");
      } else if (modal === "evidence") {
        const evidence = addEvidence(fields);
        setData((d) => ({
          ...d,
          profile: {
            ...d.profile,
            evidence: [evidence, ...d.profile.evidence],
          },
        }));
        setToast("Self-submitted evidence added");
      } else if (modal === "request") {
        const request = makeRequest(detail, fields);
        setData((d) => ({ ...d, requests: [request, ...d.requests] }));
        setToast("Demo request created — nothing was sent");
        jump("Service requests");
      }
      close();
    } catch (err) {
      setError(err.message);
    }
  }
  function edit() {
    open("profile", { ...p, skills: p.skills.join(", ") });
  }
  function request(pro) {
    setDetail(pro);
    open("request", { description: "", date: today() });
  }
  function remove(id) {
    if (confirm("Remove this evidence from your demo passport?"))
      setData((d) => ({
        ...d,
        profile: {
          ...d.profile,
          evidence: d.profile.evidence.filter((e) => e.id !== id),
        },
      }));
  }
  function reset() {
    if (confirm("Reset your local passport and all demo service requests?")) {
      setData(initial());
      jump("Discover");
      setToast("Demo reset");
    }
  }
  function change(req, status) {
    if (status === "Cancelled" && !confirm("Cancel this demo request?")) return;
    try {
      const next = changeStatus(req, status);
      setData((d) => ({
        ...d,
        requests: d.requests.map((r) => (r.id === req.id ? next : r)),
      }));
      setToast("Demo status: " + status);
    } catch (err) {
      setToast(err.message);
    }
  }
  function exportProfile() {
    const url = URL.createObjectURL(
      new Blob(
        [
          JSON.stringify(
            { demo: true, verification: "Not verified", passport: p },
            null,
            2,
          ),
        ],
        { type: "application/json" },
      ),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "skillvault-demo-passport.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setToast("Demo passport downloaded");
  }
  const iconFor = (cat) => icons[CATEGORIES.indexOf(cat)] || BriefcaseBusiness;
  function card(pro) {
    const Icon = iconFor(pro.category);
    return (
      <article className="pro-card card" key={pro.id}>
        <div className={"pro-banner " + pro.color}>
          <Icon size={45} strokeWidth={1.45} />
          <span>Fictional profile</span>
        </div>
        <div className="pro-body">
          <div className={"pro-avatar " + pro.color}>{initials(pro.name)}</div>
          <div className="pro-name">
            <h2>{pro.name}</h2>
            <p>{pro.title}</p>
          </div>
          <span className="location">
            <MapPin size={15} />
            {pro.area}
          </span>
          <p className="description">{pro.description}</p>
          <div className="skills">
            {pro.skills.slice(0, 3).map((s) => (
              <span key={s}>{s}</span>
            ))}
          </div>
          <div className="pro-foot">
            <span>
              <FileText size={15} />
              {pro.evidence.length} evidence{" "}
              {pro.evidence.length === 1 ? "item" : "items"}
            </span>
            <button className="text-button" onClick={() => setDetail(pro)}>
              View profile <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </article>
    );
  }
  return (
    <div className="shell">
      {mobile && (
        <button
          className="overlay"
          aria-label="Close navigation"
          onClick={() => setMobile(false)}
        />
      )}
      <aside className={"sidebar " + (mobile ? "open" : "")}>
        <a
          href="#"
          className="brand"
          onClick={(e) => {
            e.preventDefault();
            jump("Discover");
          }}
        >
          <span className="brand-mark">
            <Shield size={26} />
          </span>
          <span>
            <b>
              SkillVault<span>.</span>
            </b>
            <small>BY ASILI TECH</small>
          </span>
        </a>
        <div className="side-divider" />
        <small className="nav-label">WORKSPACE</small>
        <nav>
          {tabs.map(([name, Icon]) => (
            <button
              key={name}
              className={page === name ? "active" : ""}
              aria-current={page === name ? "page" : undefined}
              onClick={() => jump(name)}
            >
              <Icon size={19} />
              {name}
              {page === name && (
                <ChevronRight size={16} className="nav-arrow" />
              )}
            </button>
          ))}
        </nav>
        <div className="side-bottom">
          <div className="side-note">
            <Info size={18} />
            <div>
              <strong>Demo workspace</strong>
              <p>
                All people and requests are fictional. Do not enter real names,
                numbers or documents.
              </p>
            </div>
          </div>
          <button onClick={reset}>
            <RefreshCw size={17} /> Reset sample data
          </button>
          <a
            href="https://asilitech-website.vercel.app/skillvault"
            target="_blank"
            rel="noreferrer"
          >
            An Asili Tech product <ArrowUpRight size={14} />
          </a>
        </div>
      </aside>
      <main>
        <header className="topbar">
          <div>
            <button
              className="icon-button mobile-menu"
              aria-label="Open navigation"
              onClick={() => setMobile(true)}
            >
              <Menu />
            </button>
            <span className="breadcrumb">
              Workspace <ChevronRight size={14} /> <b>{page}</b>
            </span>
          </div>
          <div className="top-right">
            <span className="demo-label">
              <i /> Local demo
            </span>
            <button
              className="avatar"
              aria-label="Open my passport"
              onClick={() => jump("My passport")}
            >
              {initials(p.name)}
            </button>
          </div>
        </header>
        <div className="main-content">
          {storageError && (
            <p className="alert" role="alert">
              Browser storage is unavailable. Your changes may be lost on
              reload.
            </p>
          )}
          {page === "Discover" && !detail && (
            <>
              <section className="market-hero">
                <div>
                  <span className="hero-label">
                    <MapPin size={15} /> Johannesburg pilot concept
                  </span>
                  <h1>
                    Find the skills.
                    <br />
                    Build the trust.
                  </h1>
                  <p>
                    Explore sample local professionals, see their skills and
                    work evidence, and try a service request.
                  </p>
                  <button
                    className="hero-button"
                    onClick={() => jump("My passport")}
                  >
                    Create your passport <ArrowRight size={18} />
                  </button>
                </div>
                <div
                  className="hero-art"
                  role="img"
                  aria-label="Illustration of a skills passport"
                >
                  <div className="passport-art">
                    <span>
                      <Shield size={24} /> SKILLVAULT
                    </span>
                    <div className="art-row">
                      <div className="art-avatar">
                        <Users size={30} />
                      </div>
                      <div>
                        <i />
                        <i />
                      </div>
                    </div>
                    <div className="art-line" />
                    <div className="art-tags">
                      <span>
                        <Hammer size={19} />
                      </span>
                      <span>
                        <FileText size={19} />
                      </span>
                      <span>
                        <MapPin size={19} />
                      </span>
                    </div>
                    <div className="art-caption">SKILLS PASSPORT</div>
                  </div>
                  <div className="floating-art">
                    <FileText size={21} />
                    <div>
                      <b>Work evidence</b>
                      <small>Self-submitted</small>
                    </div>
                  </div>
                </div>
              </section>
              <div className="section-heading">
                <div>
                  <h2>Discover professionals</h2>
                  <p>Six fictional profiles to explore</p>
                </div>
              </div>
              <section className="filters card">
                <label className="search">
                  <Search size={19} />
                  <input
                    aria-label="Search skills or services"
                    placeholder="Search skills or services…"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                </label>
                <select
                  aria-label="Filter category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  {["All categories", ...CATEGORIES].map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
                <select
                  aria-label="Filter area"
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                >
                  {["All areas", ...AREAS].map((a) => (
                    <option key={a}>{a}</option>
                  ))}
                </select>
                <label className="check-label">
                  <input
                    type="checkbox"
                    checked={evidenceOnly}
                    onChange={(e) => setEvidenceOnly(e.target.checked)}
                  />{" "}
                  Has evidence
                </label>
              </section>
              <div className="results">
                <span>
                  {list.length} {list.length === 1 ? "profile" : "profiles"}{" "}
                  found
                </span>
                <button
                  className="text-button"
                  onClick={() => {
                    setQuery("");
                    setCategory("All categories");
                    setArea("All areas");
                    setEvidenceOnly(false);
                  }}
                >
                  Clear filters
                </button>
              </div>
              {list.length ? (
                <div className="pro-grid">{list.map(card)}</div>
              ) : (
                <section className="card empty">
                  No demo professionals match these filters.
                </section>
              )}
            </>
          )}
          {page === "Discover" && detail && (
            <>
              <button
                className="text-button back-link"
                onClick={() => setDetail(null)}
              >
                ← Back to discovery
              </button>
              <section className="profile-header card">
                <div className={"pro-avatar large " + detail.color}>
                  {initials(detail.name)}
                </div>
                <div>
                  <span className="status">
                    Fictional profile · Not verified
                  </span>
                  <h1>{detail.name}</h1>
                  <p>
                    {detail.title} · {detail.area}
                  </p>
                </div>
                <button className="primary" onClick={() => request(detail)}>
                  <Plus size={18} /> Request service
                </button>
              </section>
              <div className="profile-grid">
                <section className="card">
                  <h2>About this professional</h2>
                  <p>{detail.description}</p>
                  <h3>Skills</h3>
                  <div className="skills">
                    {detail.skills.map((s) => (
                      <span key={s}>{s}</span>
                    ))}
                  </div>
                </section>
                <section className="card">
                  <div className="card-heading">
                    <div>
                      <h2>Work evidence</h2>
                      <p>Fictional examples, not independently checked.</p>
                    </div>
                    <FileText size={22} />
                  </div>
                  <Evidence items={detail.evidence} />
                </section>
              </div>
              <div className="notice">
                <Shield size={22} />
                <div>
                  <strong>Evidence is not verification.</strong>
                  <p>
                    These profiles are examples. No identity checks, references
                    or background checks have been performed.
                  </p>
                </div>
              </div>
            </>
          )}
          {page === "My passport" && (
            <>
              <div className="page-heading">
                <div>
                  <p className="eyebrow">
                    <ContactRound size={15} /> Professional workspace
                  </p>
                  <h1>My skills passport</h1>
                  <p>Keep a record of your skills and examples of your work.</p>
                </div>
                <button className="primary" onClick={edit}>
                  <Pencil size={18} /> Edit profile
                </button>
              </div>
              <section className="profile-header card">
                <div className="pro-avatar large mint">{initials(p.name)}</div>
                <div>
                  <span className="status">Local demo · Not verified</span>
                  <h1>{p.name}</h1>
                  <p>
                    {p.title} · {p.area}
                  </p>
                </div>
                <button className="secondary" onClick={exportProfile}>
                  <Download size={18} /> Export passport
                </button>
              </section>
              <div className="profile-grid">
                <section className="card">
                  <h2>Professional profile</h2>
                  <p>{p.description}</p>
                  <h3>Category</h3>
                  <p>{p.category}</p>
                  <h3>Skills</h3>
                  <div className="skills">
                    {p.skills.map((s) => (
                      <span key={s}>{s}</span>
                    ))}
                  </div>
                </section>
                <section className="card">
                  <div className="card-heading">
                    <div>
                      <h2>Work evidence ({p.evidence.length})</h2>
                      <p>Only fictional descriptions, no uploads.</p>
                    </div>
                    <button
                      className="secondary"
                      onClick={() =>
                        open("evidence", {
                          title: "",
                          kind: KINDS[0],
                          description: "",
                        })
                      }
                    >
                      <Plus size={17} /> Add
                    </button>
                  </div>
                  <Evidence items={p.evidence} onRemove={remove} />
                </section>
              </div>
              <div className="notice">
                <Shield size={22} />
                <div>
                  <strong>Your demo passport stays on this device.</strong>
                  <p>
                    Self-submitted records do not establish a verified
                    qualification. Do not put personal documents or contact
                    information here.
                  </p>
                </div>
              </div>
            </>
          )}
          {page === "Service requests" && (
            <>
              <div className="page-heading">
                <div>
                  <p className="eyebrow">
                    <ClipboardList size={15} /> Customer workspace
                  </p>
                  <h1>Service requests</h1>
                  <p>
                    Practice the request lifecycle. All status changes are
                    simulated locally.
                  </p>
                </div>
                <button className="primary" onClick={() => jump("Discover")}>
                  <Plus size={18} /> Find a service
                </button>
              </div>
              <div className="stats-grid">
                {["Requested", "Accepted", "Completed"].map((s) => (
                  <section className="card request-stat" key={s}>
                    <span>{s}</span>
                    <strong>
                      {data.requests.filter((r) => r.status === s).length}
                    </strong>
                  </section>
                ))}
              </div>
              <section className="card">
                <div className="card-heading">
                  <div>
                    <h2>My requests</h2>
                    <p>Nothing is sent to a real professional.</p>
                  </div>
                  <ClipboardList size={22} />
                </div>
                {data.requests.length ? (
                  <div className="request-list">
                    {data.requests.map((r) => (
                      <article className="request-row" key={r.id}>
                        <div className="entry-icon">
                          <BriefcaseBusiness size={20} />
                        </div>
                        <div className="request-content">
                          <strong>
                            {r.title} · {r.professionalName}
                          </strong>
                          <p>{r.description}</p>
                          <span className="location">
                            <CalendarDays size={14} /> {dateLabel(r.date)}
                          </span>
                        </div>
                        <div className="request-actions">
                          <span className={"status " + r.status.toLowerCase()}>
                            {r.status}
                          </span>
                          {allowed(r.status).map((status) => (
                            <button
                              key={status}
                              className={
                                status === "Cancelled"
                                  ? "text-button danger"
                                  : "secondary"
                              }
                              onClick={() => change(r, status)}
                            >
                              {status === "Accepted"
                                ? "Simulate acceptance"
                                : status === "Completed"
                                  ? "Simulate completion"
                                  : "Cancel request"}
                            </button>
                          ))}
                        </div>
                      </article>
                    ))}
                  </div>
                ) : (
                  <div className="empty">
                    <BriefcaseBusiness size={32} />
                    <h3>No requests yet</h3>
                    <p>Choose a fictional profile and create a demo request.</p>
                    <button
                      className="primary"
                      onClick={() => jump("Discover")}
                    >
                      Browse professionals <ArrowRight size={17} />
                    </button>
                  </div>
                )}
              </section>
            </>
          )}
          <footer>
            SkillVault · Asili Tech{" "}
            <span>
              Local demonstration only — no real bookings, document checks or
              payments.
            </span>
          </footer>
        </div>
      </main>
      <dialog
        ref={dialog}
        className="modal"
        aria-labelledby="modal-title"
        onCancel={close}
        onClose={close}
      >
        {modal && (
          <form onSubmit={submit}>
            <div className="card-heading">
              <div>
                <h2 id="modal-title">
                  {modal === "profile"
                    ? "Edit passport"
                    : modal === "evidence"
                      ? "Add work evidence"
                      : "Request a demo service"}
                </h2>
                <p>
                  {modal === "request"
                    ? "For " + detail?.name + " (fictional)"
                    : "Use fictional details only."}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close form"
                className="icon-button"
                onClick={close}
              >
                <X />
              </button>
            </div>
            {modal === "profile" && (
              <>
                <label>
                  Display name
                  <input
                    required
                    maxLength={50}
                    value={fields.name}
                    onChange={(e) => update("name", e.target.value)}
                  />
                </label>
                <label>
                  Service title
                  <input
                    required
                    maxLength={70}
                    value={fields.title}
                    onChange={(e) => update("title", e.target.value)}
                  />
                </label>
                <div className="form-grid">
                  <label>
                    Category
                    <select
                      value={fields.category}
                      onChange={(e) => update("category", e.target.value)}
                    >
                      {CATEGORIES.map((c) => (
                        <option key={c}>{c}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Area
                    <select
                      value={fields.area}
                      onChange={(e) => update("area", e.target.value)}
                    >
                      {AREAS.map((a) => (
                        <option key={a}>{a}</option>
                      ))}
                    </select>
                  </label>
                </div>
                <label>
                  About your services
                  <textarea
                    required
                    maxLength={320}
                    value={fields.description}
                    onChange={(e) => update("description", e.target.value)}
                  />
                </label>
                <label>
                  Skills (comma separated)
                  <input
                    required
                    maxLength={300}
                    value={fields.skills}
                    onChange={(e) => update("skills", e.target.value)}
                  />
                </label>
              </>
            )}
            {modal === "evidence" && (
              <>
                <label>
                  Evidence title
                  <input
                    required
                    maxLength={80}
                    value={fields.title}
                    onChange={(e) => update("title", e.target.value)}
                    placeholder="e.g. Shelving assembly"
                  />
                </label>
                <label>
                  Evidence type
                  <select
                    value={fields.kind}
                    onChange={(e) => update("kind", e.target.value)}
                  >
                    {KINDS.map((k) => (
                      <option key={k}>{k}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Fictional work description
                  <textarea
                    required
                    maxLength={350}
                    value={fields.description}
                    onChange={(e) => update("description", e.target.value)}
                    placeholder="Describe the sample project"
                  />
                </label>
                <p className="notice-small">
                  Saved as self-submitted, not verified. Do not include personal
                  data.
                </p>
              </>
            )}
            {modal === "request" && (
              <>
                <label>
                  Describe the fictional job
                  <textarea
                    required
                    maxLength={300}
                    value={fields.description}
                    onChange={(e) => update("description", e.target.value)}
                    placeholder="e.g. Assemble a bookshelf"
                  />
                </label>
                <label>
                  Preferred date
                  <input
                    type="date"
                    required
                    min={today()}
                    value={fields.date}
                    onChange={(e) => update("date", e.target.value)}
                  />
                </label>
                <p className="notice-small">
                  This creates a local practice record. No message, booking or
                  payment is sent.
                </p>
              </>
            )}
            {error && (
              <p role="alert" className="alert">
                {error}
              </p>
            )}
            <div className="modal-actions">
              <button type="button" className="secondary" onClick={close}>
                Cancel
              </button>
              <button type="submit" className="primary">
                <Check size={18} />
                {modal === "profile"
                  ? "Save profile"
                  : modal === "evidence"
                    ? "Save evidence"
                    : "Create demo request"}
              </button>
            </div>
          </form>
        )}
      </dialog>
      {toast && (
        <div className="toast" role="status">
          <Check size={18} />
          {toast}
        </div>
      )}
    </div>
  );
}
