import React, { Component } from "react";
import { api } from "./api";

// ─── STYLES ───────────────────────────────────────────────────────
const S = {
  input: { width: "100%", padding: "9px 12px", border: "1.5px solid #d4dace", borderRadius: 6, fontSize: 14, outline: "none", boxSizing: "border-box", fontFamily: "inherit", background: "#fff", color: "#1a2218" },
  page: { minHeight: "100vh", background: "#f2f4f0", fontFamily: "'Georgia', serif" },
  card: { background: "#fff", border: "1.5px solid #dde3d8", borderRadius: 8, padding: "16px 20px" },
  row: (i) => ({ display: "flex", alignItems: "center", gap: 12, padding: "11px 18px", background: i % 2 === 0 ? "#fff" : "#f8faf6", borderTop: i > 0 ? "1px solid #eaede7" : "none" }),
};

const SUBJECT_DOTS = { Mathematics: "#2563eb", Physics: "#7c3aed", Chemistry: "#059669", Biology: "#d97706", English: "#db2777", default: "#374151" };
const BATCH_COLORS = [
  { bg: "#e8f4ea", text: "#2d6a35", border: "#b6d9ba" }, { bg: "#fdf3e3", text: "#8a5a00", border: "#f6d8a0" },
  { bg: "#eee8f8", text: "#5b3d9e", border: "#c9b8ed" }, { bg: "#e0effe", text: "#1d4ed8", border: "#a8c8f8" },
];

// ─── HELPER COMPONENTS (functional, used inside class components) ──
function Avatar({ name, photo, size = 36 }) {
  const colors = ["#c8dfc8", "#d9cff0", "#fde8c8", "#cce5f5", "#f5cccc", "#d0ece7"];
  const bg = colors[name.charCodeAt(0) % colors.length];
  const initials = name.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();
  if (photo) return <img src={photo} alt={name} style={{ width: size, height: size, borderRadius: "50%", objectFit: "cover", border: "2px solid #dde3e8", flexShrink: 0 }} />;
  return <div style={{ width: size, height: size, borderRadius: "50%", background: bg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: size * 0.33, fontWeight: 700, color: "#3a4a3a", border: "2px solid #dde3e8", flexShrink: 0 }}>{initials}</div>;
}

function Btn({ children, onClick, variant = "primary", small, full, disabled }) {
  const base = { borderRadius: 6, cursor: disabled ? "not-allowed" : "pointer", fontWeight: 600, fontFamily: "inherit", fontSize: small ? 12 : 13, padding: small ? "5px 12px" : "9px 18px", opacity: disabled ? 0.5 : 1, width: full ? "100%" : undefined };
  const v = { primary: { background: "#2d5a27", color: "#fff", border: "1.5px solid #2d5a27" }, ghost: { background: "#fff", color: "#3a4a3a", border: "1.5px solid #c8d0c4" }, danger: { background: "#fff", color: "#b91c1c", border: "1.5px solid #fca5a5" } };
  return <button onClick={disabled ? undefined : onClick} style={{ ...base, ...v[variant] }}>{children}</button>;
}

function Badge({ children, color = "green" }) {
  const c = { green: { bg: "#e8f4ea", text: "#2d6a35" }, orange: { bg: "#fef3e2", text: "#b45309" }, blue: { bg: "#e0effe", text: "#1d4ed8" } };
  return <span style={{ fontSize: 11, fontWeight: 700, padding: "3px 10px", borderRadius: 20, background: c[color].bg, color: c[color].text }}>{children}</span>;
}

function BatchPill({ name, batches = [] }) {
  const idx = batches.indexOf(name);
  const c = BATCH_COLORS[idx % BATCH_COLORS.length] || BATCH_COLORS[0];
  return <span style={{ fontSize: 12, fontWeight: 700, padding: "3px 10px", borderRadius: 20, background: c.bg, color: c.text, border: `1px solid ${c.border}`, display: "inline-block" }}>Batch {name}</span>;
}

function Field({ label, children }) {
  return <div style={{ marginBottom: 14 }}>{label && <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: "#7a8a7a", marginBottom: 5, textTransform: "uppercase", letterSpacing: 0.8 }}>{label}</label>}{children}</div>;
}

function Modal({ title, onClose, children }) {
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(30,36,30,0.38)", zIndex: 200, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ background: "#fafaf7", borderRadius: 10, padding: "28px 30px", minWidth: 340, maxWidth: 480, width: "92%", boxShadow: "0 8px 40px rgba(0,0,0,0.18)", maxHeight: "90vh", overflowY: "auto", border: "1px solid #dde3d8" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 22 }}>
          <h3 style={{ margin: 0, fontSize: 17, fontWeight: 700, color: "#1a2218" }}>{title}</h3>
          <button onClick={onClose} style={{ background: "none", border: "none", fontSize: 22, cursor: "pointer", color: "#7a8a7a" }}>×</button>
        </div>
        {children}
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════
// OOP: BASE PAGE COMPONENT (Abstract-like base class)
// All tab content components extend this
// ════════════════════════════════════════════════════════════════
class BasePage extends Component {
  constructor(props) {
    super(props);
    this.state = { loading: false, error: null };
  }

  setLoading(loading) { this.setState({ loading }); }
  setError(error) { this.setState({ error }); }

  async safeCall(fn) {
    this.setLoading(true);
    this.setError(null);
    try { await fn(); }
    catch (e) { this.setError(e.message); }
    finally { this.setLoading(false); }
  }

  renderError() {
    const { error } = this.state;
    if (!error) return null;
    return <div style={{ background: "#fee2e2", border: "1.5px solid #fca5a5", borderRadius: 8, padding: "12px 16px", marginBottom: 16, fontSize: 13, color: "#b91c1c" }}>⚠ {error}</div>;
  }

  // Subclasses override this — OOP POLYMORPHISM
  renderContent() { return null; }

  render() {
    return (
      <div>
        {this.renderError()}
        {this.state.loading && <div style={{ textAlign: "center", padding: 20, color: "#9aaa9a", fontSize: 14 }}>Loading…</div>}
        {!this.state.loading && this.renderContent()}
      </div>
    );
  }
}

// ════════════════════════════════════════════════════════════════
// OOP: STUDENTS PAGE — extends BasePage (INHERITANCE)
// ════════════════════════════════════════════════════════════════
class StudentsPage extends BasePage {
  constructor(props) {
    super(props);
    this.state = { ...this.state, students: [], search: "", batchFilter: "all", showModal: false, editStudent: null, form: { name: "", batch: "", phone: "", photoUrl: "" } };
  }

  componentDidMount() { this.loadStudents(); }

  loadStudents() {
    this.safeCall(async () => {
      const students = await api.students.getAll();
      this.setState({ students });
    });
  }

  openAdd() { this.setState({ showModal: true, editStudent: null, form: { name: "", batch: this.props.batches[0] || "", phone: "", photoUrl: "" } }); }
  openEdit(s) { this.setState({ showModal: true, editStudent: s, form: { name: s.name, batch: s.batch?.name || "", phone: s.phone, photoUrl: s.photoUrl || "" } }); }

  handleSave() {
    const { form, editStudent } = this.state;
    this.safeCall(async () => {
      if (editStudent) await api.students.update(editStudent.id, form);
      this.setState({ showModal: false });
      this.loadStudents();
    });
  }

  handleVerify(id) { this.safeCall(async () => { await api.students.verify(id); this.loadStudents(); }); }
  handleDelete(id) { this.safeCall(async () => { await api.students.delete(id); this.loadStudents(); }); }

  // OOP POLYMORPHISM — overrides BasePage.renderContent()
  renderContent() {
    const { students, search, batchFilter, showModal, form } = this.state;
    const { batches } = this.props;
    const pending = students.filter(s => !s.verified);
    const filtered = students.filter(s =>
      (batchFilter === "all" || s.batch?.name === batchFilter) &&
      s.name.toLowerCase().includes(search.toLowerCase())
    );

    return (
      <div>
        {pending.length > 0 && (
          <div style={{ background: "#fef3e2", border: "1.5px solid #f6c166", borderRadius: 8, padding: "14px 18px", marginBottom: 20 }}>
            <div style={{ fontWeight: 700, fontSize: 13, color: "#b45309", marginBottom: 10 }}>⏳ Pending Verification ({pending.length})</div>
            {pending.map(s => (
              <div key={s.id} style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8, flexWrap: "wrap" }}>
                <Avatar name={s.name} size={30} />
                <span style={{ flex: 1, fontWeight: 600, fontSize: 13 }}>{s.name} · {s.phone} · {s.batch?.name && <BatchPill name={s.batch.name} batches={batches} />}</span>
                <Btn small onClick={() => this.handleVerify(s.id)}>✓ Verify</Btn>
                <Btn small variant="danger" onClick={() => this.handleDelete(s.id)}>Reject</Btn>
              </div>
            ))}
          </div>
        )}
        <div style={{ display: "flex", gap: 10, marginBottom: 18, flexWrap: "wrap" }}>
          <input value={search} onChange={e => this.setState({ search: e.target.value })} placeholder="Search…" style={{ ...S.input, flex: 1 }} />
          <select value={batchFilter} onChange={e => this.setState({ batchFilter: e.target.value })} style={{ ...S.input, width: "auto" }}>
            <option value="all">All Batches</option>
            {batches.map(b => <option key={b} value={b}>Batch {b}</option>)}
          </select>
          <Btn onClick={() => this.openAdd()}>+ Add Student</Btn>
        </div>
        <div style={{ background: "#f0f2ee", borderRadius: "8px 8px 0 0", padding: "10px 18px", display: "grid", gridTemplateColumns: "40px 1fr 120px 140px 90px 80px", gap: 10, fontSize: 11, fontWeight: 700, color: "#7a8a7a", textTransform: "uppercase", letterSpacing: 0.8, border: "1.5px solid #dde3d8", borderBottom: "none" }}>
          <span></span><span>Name</span><span>Batch</span><span>Phone</span><span>Status</span><span style={{ textAlign: "right" }}>Actions</span>
        </div>
        <div style={{ border: "1.5px solid #dde3d8", borderRadius: "0 0 8px 8px", overflow: "hidden" }}>
          {filtered.map((s, i) => (
            <div key={s.id} style={{ ...S.row(i), display: "grid", gridTemplateColumns: "40px 1fr 120px 140px 90px 80px", gap: 10 }}>
              <Avatar name={s.name} photo={s.photoUrl} size={30} />
              <span style={{ fontWeight: 600, fontSize: 13 }}>{s.name}</span>
              <span>{s.batch ? <BatchPill name={s.batch.name} batches={batches} /> : "—"}</span>
              <span style={{ fontSize: 12, color: "#5a6a5a" }}>{s.phone}</span>
              <span>{s.verified ? <Badge color="green">Verified</Badge> : <Badge color="orange">Pending</Badge>}</span>
              <div style={{ display: "flex", gap: 5, justifyContent: "flex-end" }}>
                <Btn small variant="ghost" onClick={() => this.openEdit(s)}>Edit</Btn>
                <Btn small variant="danger" onClick={() => this.handleDelete(s.id)}>Del</Btn>
              </div>
            </div>
          ))}
          {filtered.length === 0 && <div style={{ textAlign: "center", padding: 32, color: "#a0a8a0", fontSize: 14 }}>No students found.</div>}
        </div>

        {showModal && (
          <Modal title={this.state.editStudent ? "Edit Student" : "Add Student"} onClose={() => this.setState({ showModal: false })}>
            <Field label="Full Name *"><input value={form.name} onChange={e => this.setState({ form: { ...form, name: e.target.value } })} style={S.input} placeholder="e.g. Priya Sharma" /></Field>
            <Field label="Phone *"><input value={form.phone} onChange={e => this.setState({ form: { ...form, phone: e.target.value } })} style={S.input} placeholder="10-digit number" /></Field>
            <Field label="Batch">
              <select value={form.batch} onChange={e => this.setState({ form: { ...form, batch: e.target.value } })} style={S.input}>
                {batches.map(b => <option key={b} value={b}>Batch {b}</option>)}
              </select>
            </Field>
            <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 6 }}>
              <Btn variant="ghost" onClick={() => this.setState({ showModal: false })}>Cancel</Btn>
              <Btn onClick={() => this.handleSave()}>Save</Btn>
            </div>
          </Modal>
        )}
      </div>
    );
  }
}

// ════════════════════════════════════════════════════════════════
// OOP: BATCHES PAGE — extends BasePage
// ════════════════════════════════════════════════════════════════
class BatchesPage extends BasePage {
  constructor(props) {
    super(props);
    this.state = { ...this.state, newBatch: "" };
  }

  handleAdd() {
    const { newBatch } = this.state;
    if (!newBatch.trim()) return;
    this.safeCall(async () => {
      await api.batches.create(newBatch.trim());
      this.setState({ newBatch: "" });
      this.props.onBatchesChanged();
    });
  }

  handleDelete(id) {
    this.safeCall(async () => {
      await api.batches.delete(id);
      this.props.onBatchesChanged();
    });
  }

  renderContent() {
    const { batchObjects, students } = this.props;
    const { newBatch } = this.state;
    return (
      <div style={{ maxWidth: 600 }}>
        <div style={{ ...S.card, marginBottom: 20 }}>
          <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 14 }}>Add New Batch</div>
          <div style={{ display: "flex", gap: 10 }}>
            <input value={newBatch} onChange={e => this.setState({ newBatch: e.target.value })} onKeyDown={e => e.key === "Enter" && this.handleAdd()} placeholder="e.g. 11.1, 12.A…" style={{ ...S.input, flex: 1 }} />
            <Btn onClick={() => this.handleAdd()}>+ Add</Btn>
          </div>
        </div>
        <div style={{ background: "#f0f2ee", borderRadius: "8px 8px 0 0", padding: "10px 18px", display: "grid", gridTemplateColumns: "1fr 100px 80px", gap: 10, fontSize: 11, fontWeight: 700, color: "#7a8a7a", textTransform: "uppercase", letterSpacing: 0.8, border: "1.5px solid #dde3d8", borderBottom: "none" }}>
          <span>Batch</span><span style={{ textAlign: "center" }}>Students</span><span style={{ textAlign: "right" }}>Action</span>
        </div>
        <div style={{ border: "1.5px solid #dde3d8", borderRadius: "0 0 8px 8px", overflow: "hidden" }}>
          {batchObjects.map((b, i) => {
            const count = students.filter(s => s.batch?.name === b.name).length;
            return (
              <div key={b.id} style={{ ...S.row(i), display: "grid", gridTemplateColumns: "1fr 100px 80px", gap: 10 }}>
                <BatchPill name={b.name} batches={batchObjects.map(x => x.name)} />
                <div style={{ textAlign: "center", fontSize: 13, fontWeight: 600 }}>{count}</div>
                <div style={{ textAlign: "right" }}><Btn small variant="danger" onClick={() => this.handleDelete(b.id)}>Delete</Btn></div>
              </div>
            );
          })}
          {batchObjects.length === 0 && <div style={{ textAlign: "center", padding: 32, color: "#a0a8a0", fontSize: 14 }}>No batches yet.</div>}
        </div>
      </div>
    );
  }
}

// ════════════════════════════════════════════════════════════════
// OOP: FEES PAGE — extends BasePage
// ════════════════════════════════════════════════════════════════
class FeesPage extends BasePage {
  constructor(props) {
    super(props);
    this.state = { ...this.state, batchFilter: "all" };
  }

  handleToggle(id) {
    this.safeCall(async () => { await api.students.toggleFees(id); this.props.onStudentsChanged(); });
  }

  renderContent() {
    const { students, batches } = this.props;
    const { batchFilter } = this.state;
    const filtered = batchFilter === "all" ? students : students.filter(s => s.batch?.name === batchFilter);
    const paid = filtered.filter(s => s.feesPaid).length;
    const pct = filtered.length ? Math.round((paid / filtered.length) * 100) : 0;

    return (
      <div>
        <div style={{ display: "flex", gap: 12, marginBottom: 20, flexWrap: "wrap", alignItems: "center" }}>
          <select value={batchFilter} onChange={e => this.setState({ batchFilter: e.target.value })} style={{ ...S.input, width: "auto" }}>
            <option value="all">All Batches</option>
            {batches.map(b => <option key={b} value={b}>Batch {b}</option>)}
          </select>
          {[{ l: "Shown", v: filtered.length, c: "#1a2218" }, { l: "Paid", v: paid, c: "#2d5a27" }, { l: "Pending", v: filtered.length - paid, c: "#b45309" }].map(({ l, v, c }) => (
            <div key={l} style={{ ...S.card, padding: "10px 16px" }}><div style={{ fontSize: 22, fontWeight: 800, color: c }}>{v}</div><div style={{ fontSize: 11, color: "#7a8a7a", fontWeight: 600 }}>{l}</div></div>
          ))}
          <div style={{ ...S.card, padding: "10px 16px", minWidth: 90 }}>
            <div style={{ fontSize: 22, fontWeight: 800 }}>{pct}%</div>
            <div style={{ height: 4, background: "#e8ede4", borderRadius: 4, marginTop: 6 }}><div style={{ height: "100%", width: `${pct}%`, background: "#2d5a27", borderRadius: 4 }} /></div>
          </div>
        </div>
        <div style={{ border: "1.5px solid #dde3d8", borderRadius: 8, overflow: "hidden" }}>
          <div style={{ background: "#f0f2ee", padding: "10px 18px", display: "grid", gridTemplateColumns: "1fr 110px 110px 70px", gap: 12, fontSize: 11, fontWeight: 700, color: "#7a8a7a", textTransform: "uppercase", letterSpacing: 0.8 }}>
            <span>Student</span><span>Batch</span><span style={{ textAlign: "center" }}>Status</span><span style={{ textAlign: "center" }}>Mark</span>
          </div>
          {filtered.map((s, i) => (
            <div key={s.id} style={{ ...S.row(i), display: "grid", gridTemplateColumns: "1fr 110px 110px 70px", gap: 12 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}><Avatar name={s.name} photo={s.photoUrl} size={30} /><span style={{ fontWeight: 600, fontSize: 13 }}>{s.name}</span></div>
              <span>{s.batch ? <BatchPill name={s.batch.name} batches={batches} /> : "—"}</span>
              <div style={{ textAlign: "center" }}><Badge color={s.feesPaid ? "green" : "orange"}>{s.feesPaid ? "PAID" : "PENDING"}</Badge></div>
              <div style={{ textAlign: "center" }}><input type="checkbox" checked={s.feesPaid} onChange={() => this.handleToggle(s.id)} style={{ width: 18, height: 18, cursor: "pointer", accentColor: "#2d5a27" }} /></div>
            </div>
          ))}
        </div>
      </div>
    );
  }
}

// ════════════════════════════════════════════════════════════════
// OOP: HOMEWORK PAGE — extends BasePage
// ════════════════════════════════════════════════════════════════
class HomeworkPage extends BasePage {
  constructor(props) {
    super(props);
    const today = new Date().toISOString().split("T")[0];
    this.state = { ...this.state, homeworks: [], batchFilter: "all", showModal: false, form: { subject: "", question: "", date: today, batchNames: [] } };
  }

  componentDidMount() { this.load(); }

  load() {
    this.safeCall(async () => {
      const homeworks = await api.homework.getAll();
      this.setState({ homeworks });
    });
  }

  toggleBatch(b) {
    const { form } = this.state;
    const batchNames = form.batchNames.includes(b) ? form.batchNames.filter(x => x !== b) : [...form.batchNames, b];
    this.setState({ form: { ...form, batchNames } });
  }

  handleAdd() {
    const { form } = this.state;
    if (!form.subject || !form.question || form.batchNames.length === 0) return;
    this.safeCall(async () => {
      await api.homework.create(form);
      this.setState({ showModal: false });
      this.load();
    });
  }

  handleDelete(id) { this.safeCall(async () => { await api.homework.delete(id); this.load(); }); }

  renderContent() {
    const { homeworks, batchFilter, showModal, form } = this.state;
    const { batches } = this.props;
    const filtered = batchFilter === "all" ? homeworks : homeworks.filter(hw => hw.batchNames?.includes(batchFilter));

    return (
      <div>
        <div style={{ display: "flex", gap: 10, marginBottom: 18, alignItems: "center" }}>
          <select value={batchFilter} onChange={e => this.setState({ batchFilter: e.target.value })} style={{ ...S.input, width: "auto" }}>
            <option value="all">All Batches</option>
            {batches.map(b => <option key={b} value={b}>Batch {b}</option>)}
          </select>
          <div style={{ flex: 1 }} />
          <Btn onClick={() => this.setState({ showModal: true })}>+ Assign Homework</Btn>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {filtered.map(hw => (
            <div key={hw.id} style={{ ...S.card, display: "flex", gap: 14 }}>
              <div style={{ width: 9, height: 9, borderRadius: "50%", background: SUBJECT_DOTS[hw.subject] || SUBJECT_DOTS.default, marginTop: 5, flexShrink: 0 }} />
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 6, flexWrap: "wrap" }}>
                  <span style={{ fontWeight: 700, fontSize: 14 }}>{hw.subject}</span>
                  <span style={{ fontSize: 12, color: "#9aaa9a" }}>· {hw.date}</span>
                  {hw.batchNames?.map(b => <BatchPill key={b} name={b} batches={batches} />)}
                </div>
                <div style={{ fontSize: 14, color: "#3a4a3a", lineHeight: 1.65 }}>{hw.question}</div>
              </div>
              <button onClick={() => this.handleDelete(hw.id)} style={{ background: "none", border: "none", color: "#c4b8b8", fontSize: 18, cursor: "pointer", alignSelf: "flex-start" }}>×</button>
            </div>
          ))}
          {filtered.length === 0 && <div style={{ textAlign: "center", color: "#b0b8b0", padding: 40, fontSize: 14 }}>No homework for this batch.</div>}
        </div>
        {showModal && (
          <Modal title="Assign Homework" onClose={() => this.setState({ showModal: false })}>
            <Field label="Date"><input type="date" value={form.date} onChange={e => this.setState({ form: { ...form, date: e.target.value } })} style={S.input} /></Field>
            <Field label="Subject *"><input value={form.subject} onChange={e => this.setState({ form: { ...form, subject: e.target.value } })} style={S.input} placeholder="e.g. Mathematics…" /></Field>
            <Field label="Question *"><textarea value={form.question} onChange={e => this.setState({ form: { ...form, question: e.target.value } })} rows={4} style={{ ...S.input, resize: "vertical" }} /></Field>
            <Field label="Batches *">
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {batches.map(b => {
                  const sel = form.batchNames.includes(b);
                  const idx = batches.indexOf(b); const c = BATCH_COLORS[idx % BATCH_COLORS.length];
                  return <button key={b} onClick={() => this.toggleBatch(b)} style={{ padding: "5px 14px", borderRadius: 20, border: `1.5px solid ${sel ? c.text : c.border}`, background: sel ? c.bg : "#fff", color: sel ? c.text : "#9aaa9a", fontWeight: sel ? 700 : 500, fontSize: 13, cursor: "pointer", fontFamily: "inherit" }}>Batch {b}</button>;
                })}
              </div>
            </Field>
            <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 6 }}><Btn variant="ghost" onClick={() => this.setState({ showModal: false })}>Cancel</Btn><Btn onClick={() => this.handleAdd()}>Assign</Btn></div>
          </Modal>
        )}
      </div>
    );
  }
}

// ════════════════════════════════════════════════════════════════
// OOP: TOPICS PAGE — extends BasePage
// ════════════════════════════════════════════════════════════════
class TopicsPage extends BasePage {
  constructor(props) {
    super(props);
    const today = new Date().toISOString().split("T")[0];
    this.state = { ...this.state, topics: [], batchFilter: "all", dateFilter: today, showModal: false, form: { subject: "", topicName: "", notes: "", date: today, batchNames: [] } };
  }

  componentDidMount() { this.load(); }
  load() { this.safeCall(async () => { const topics = await api.topics.getAll(); this.setState({ topics }); }); }

  toggleBatch(b) {
    const { form } = this.state;
    const batchNames = form.batchNames.includes(b) ? form.batchNames.filter(x => x !== b) : [...form.batchNames, b];
    this.setState({ form: { ...form, batchNames } });
  }

  handleAdd() {
    const { form } = this.state;
    if (!form.subject || !form.topicName || form.batchNames.length === 0) return;
    this.safeCall(async () => { await api.topics.create(form); this.setState({ showModal: false }); this.load(); });
  }

  handleDelete(id) { this.safeCall(async () => { await api.topics.delete(id); this.load(); }); }

  renderContent() {
    const { topics, batchFilter, dateFilter, showModal, form } = this.state;
    const { batches } = this.props;
    const filtered = topics
      .filter(t => batchFilter === "all" || t.batchNames?.includes(batchFilter))
      .filter(t => !dateFilter || t.date === dateFilter);
    const grouped = filtered.reduce((a, t) => { a[t.date] = a[t.date] || []; a[t.date].push(t); return a; }, {});
    const sortedDates = Object.keys(grouped).sort((a, b) => b.localeCompare(a));

    return (
      <div>
        <div style={{ display: "flex", gap: 10, marginBottom: 18, alignItems: "center", flexWrap: "wrap" }}>
          <input type="date" value={dateFilter} onChange={e => this.setState({ dateFilter: e.target.value })} style={{ ...S.input, width: "auto" }} />
          <select value={batchFilter} onChange={e => this.setState({ batchFilter: e.target.value })} style={{ ...S.input, width: "auto" }}>
            <option value="all">All Batches</option>
            {batches.map(b => <option key={b} value={b}>Batch {b}</option>)}
          </select>
          <button onClick={() => this.setState({ dateFilter: "" })} style={{ fontSize: 12, background: "none", border: "1.5px solid #c8d0c4", borderRadius: 6, padding: "7px 12px", cursor: "pointer", color: "#5a6a5a", fontFamily: "inherit" }}>Show All</button>
          <div style={{ flex: 1 }} /><Btn onClick={() => this.setState({ showModal: true })}>+ Log Topic</Btn>
        </div>
        {sortedDates.map(date => (
          <div key={date} style={{ marginBottom: 22 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: "#7a8a7a", textTransform: "uppercase", letterSpacing: 1, marginBottom: 8 }}>{new Date(date + "T00:00:00").toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</div>
            <div style={{ border: "1.5px solid #dde3d8", borderRadius: 8, overflow: "hidden" }}>
              {grouped[date].map((t, i) => (
                <div key={t.id} style={{ ...S.row(i), gap: 12 }}>
                  <div style={{ width: 9, height: 9, borderRadius: "50%", background: SUBJECT_DOTS[t.subject] || SUBJECT_DOTS.default, flexShrink: 0 }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ display: "flex", gap: 8, marginBottom: 3, flexWrap: "wrap" }}><span style={{ fontWeight: 700, fontSize: 13 }}>{t.subject}</span><span style={{ color: "#ccc" }}>·</span><span style={{ fontSize: 13 }}>{t.topicName}</span>{t.batchNames?.map(b => <BatchPill key={b} name={b} batches={batches} />)}</div>
                    {t.notes && <div style={{ fontSize: 13, color: "#7a8a7a" }}>{t.notes}</div>}
                  </div>
                  <button onClick={() => this.handleDelete(t.id)} style={{ background: "none", border: "none", color: "#c4b8b8", fontSize: 18, cursor: "pointer" }}>×</button>
                </div>
              ))}
            </div>
          </div>
        ))}
        {sortedDates.length === 0 && <div style={{ textAlign: "center", color: "#b0b8b0", padding: 40, fontSize: 14 }}>No topics logged.</div>}
        {showModal && (
          <Modal title="Log Topic" onClose={() => this.setState({ showModal: false })}>
            <Field label="Date"><input type="date" value={form.date} onChange={e => this.setState({ form: { ...form, date: e.target.value } })} style={S.input} /></Field>
            <Field label="Subject *"><input value={form.subject} onChange={e => this.setState({ form: { ...form, subject: e.target.value } })} style={S.input} /></Field>
            <Field label="Topic *"><input value={form.topicName} onChange={e => this.setState({ form: { ...form, topicName: e.target.value } })} style={S.input} /></Field>
            <Field label="Notes"><textarea value={form.notes} onChange={e => this.setState({ form: { ...form, notes: e.target.value } })} rows={3} style={{ ...S.input, resize: "vertical" }} /></Field>
            <Field label="Batches *">
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {batches.map(b => {
                  const sel = form.batchNames.includes(b); const idx = batches.indexOf(b); const c = BATCH_COLORS[idx % BATCH_COLORS.length];
                  return <button key={b} onClick={() => this.toggleBatch(b)} style={{ padding: "5px 14px", borderRadius: 20, border: `1.5px solid ${sel ? c.text : c.border}`, background: sel ? c.bg : "#fff", color: sel ? c.text : "#9aaa9a", fontWeight: sel ? 700 : 500, fontSize: 13, cursor: "pointer", fontFamily: "inherit" }}>Batch {b}</button>;
                })}
              </div>
            </Field>
            <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 6 }}><Btn variant="ghost" onClick={() => this.setState({ showModal: false })}>Cancel</Btn><Btn onClick={() => this.handleAdd()}>Save</Btn></div>
          </Modal>
        )}
      </div>
    );
  }
}

// ════════════════════════════════════════════════════════════════
// OOP: TEST MARKS PAGE — extends BasePage
// ════════════════════════════════════════════════════════════════
class TestMarksPage extends BasePage {
  constructor(props) {
    super(props);
    const today = new Date().toISOString().split("T")[0];
    this.state = { ...this.state, tests: [], batchFilter: "all", editing: null, showModal: false, form: { subject: "", totalMarks: "", date: today, batchName: "" }, marksForm: {} };
  }

  componentDidMount() { this.load(); }
  load() { this.safeCall(async () => { const tests = await api.tests.getAll(); this.setState({ tests }); }); }

  handleSave() {
    const { form, marksForm } = this.state;
    if (!form.subject || !form.totalMarks || !form.batchName) return;
    this.safeCall(async () => {
      const test = await api.tests.create({ ...form, totalMarks: Number(form.totalMarks) });
      if (Object.keys(marksForm).length > 0) {
        const marks = {};
        Object.entries(marksForm).forEach(([k, v]) => { if (v !== "") marks[Number(k)] = Number(v); });
        await api.tests.updateMarks(test.id, marks);
      }
      this.setState({ showModal: false, marksForm: {} });
      this.load();
    });
  }

  handleUpdateMark(testId, studentId, val) {
    this.safeCall(async () => {
      await api.tests.updateMarks(testId, { [studentId]: val === "" ? null : Number(val) });
      this.load();
    });
  }

  handleDelete(id) { this.safeCall(async () => { await api.tests.delete(id); this.load(); }); }

  grade(m, total) {
    const p = (m / total) * 100;
    if (p >= 90) return { g: "A+", c: "#15803d" }; if (p >= 75) return { g: "A", c: "#16a34a" };
    if (p >= 60) return { g: "B", c: "#2563eb" }; if (p >= 45) return { g: "C", c: "#d97706" };
    if (p >= 33) return { g: "D", c: "#ea580c" }; return { g: "F", c: "#dc2626" };
  }

  renderContent() {
    const { tests, batchFilter, editing, showModal, form, marksForm } = this.state;
    const { batches, students } = this.props;
    const filtered = batchFilter === "all" ? tests : tests.filter(t => t.batchName === batchFilter);

    return (
      <div>
        <div style={{ display: "flex", gap: 10, marginBottom: 18, alignItems: "center" }}>
          <select value={batchFilter} onChange={e => this.setState({ batchFilter: e.target.value })} style={{ ...S.input, width: "auto" }}>
            <option value="all">All Batches</option>
            {batches.map(b => <option key={b} value={b}>Batch {b}</option>)}
          </select>
          <div style={{ flex: 1 }} />
          <Btn onClick={() => { this.setState({ showModal: true, form: { subject: "", totalMarks: "", date: new Date().toISOString().split("T")[0], batchName: batches[0] || "" }, marksForm: {} }); }}>+ New Test</Btn>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {filtered.map(test => {
            const batchStudents = students.filter(s => s.batch?.name === test.batchName);
            return (
              <div key={test.id} style={{ background: "#fff", border: "1.5px solid #dde3d8", borderRadius: 8, overflow: "hidden" }}>
                <div style={{ padding: "12px 18px", background: "#f6f8f4", borderBottom: "1px solid #dde3d8", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span style={{ fontWeight: 700, fontSize: 15 }}>{test.subject}</span>
                    <BatchPill name={test.batchName} batches={batches} />
                    <span style={{ fontSize: 12, color: "#9aaa9a" }}>{test.date} · Max: {test.totalMarks}</span>
                  </div>
                  <div style={{ display: "flex", gap: 8 }}>
                    <Btn small variant="ghost" onClick={() => this.setState({ editing: editing === test.id ? null : test.id })}>{editing === test.id ? "Done" : "Edit Marks"}</Btn>
                    <button onClick={() => this.handleDelete(test.id)} style={{ background: "none", border: "none", color: "#c4b8b8", fontSize: 18, cursor: "pointer" }}>×</button>
                  </div>
                </div>
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                  <thead><tr style={{ background: "#fafaf7" }}>{["Student", "Marks", "Grade", "%"].map(h => <th key={h} style={{ padding: "9px 16px", textAlign: h === "Student" ? "left" : "center", fontSize: 11, fontWeight: 700, color: "#7a8a7a", textTransform: "uppercase", letterSpacing: 0.7, borderBottom: "1px solid #eaede7" }}>{h}</th>)}</tr></thead>
                  <tbody>
                    {batchStudents.map((s, i) => {
                      const m = test.marks?.[s.id]; const hasM = m !== undefined && m !== null; const g = hasM ? this.grade(m, test.totalMarks) : null;
                      return (
                        <tr key={s.id} style={{ background: i % 2 === 0 ? "#fff" : "#fafaf7", borderTop: "1px solid #eaede7" }}>
                          <td style={{ padding: "10px 16px" }}><div style={{ display: "flex", alignItems: "center", gap: 8 }}><Avatar name={s.name} photo={s.photoUrl} size={26} /><span style={{ fontSize: 13, fontWeight: 600 }}>{s.name}</span></div></td>
                          <td style={{ padding: "10px 16px", textAlign: "center" }}>
                            {editing === test.id
                              ? <input type="number" min="0" max={test.totalMarks} defaultValue={m ?? ""} onBlur={e => this.handleUpdateMark(test.id, s.id, e.target.value)} style={{ width: 56, padding: "5px 8px", border: "1.5px solid #c8d0c4", borderRadius: 5, fontSize: 13, textAlign: "center", outline: "none", fontFamily: "inherit" }} />
                              : <span style={{ fontSize: 13, fontWeight: 600 }}>{hasM ? `${m}/${test.totalMarks}` : "—"}</span>}
                          </td>
                          <td style={{ padding: "10px 16px", textAlign: "center" }}>{g ? <span style={{ fontSize: 13, fontWeight: 800, color: g.c }}>{g.g}</span> : <span style={{ color: "#ccc" }}>—</span>}</td>
                          <td style={{ padding: "10px 16px", textAlign: "center", fontSize: 13, color: "#7a8a7a" }}>{hasM ? `${Math.round((m / test.totalMarks) * 100)}%` : "—"}</td>
                        </tr>
                      );
                    })}
                    {batchStudents.length === 0 && <tr><td colSpan={4} style={{ textAlign: "center", padding: 20, color: "#a0a8a0", fontSize: 13 }}>No students in this batch.</td></tr>}
                  </tbody>
                </table>
              </div>
            );
          })}
          {filtered.length === 0 && <div style={{ textAlign: "center", color: "#b0b8b0", padding: 40, fontSize: 14 }}>No tests yet.</div>}
        </div>
        {showModal && (
          <Modal title="New Test" onClose={() => this.setState({ showModal: false })}>
            <Field label="Date"><input type="date" value={form.date} onChange={e => this.setState({ form: { ...form, date: e.target.value } })} style={S.input} /></Field>
            <Field label="Subject *"><input value={form.subject} onChange={e => this.setState({ form: { ...form, subject: e.target.value } })} style={S.input} /></Field>
            <Field label="Total Marks *"><input type="number" value={form.totalMarks} onChange={e => this.setState({ form: { ...form, totalMarks: e.target.value } })} style={S.input} /></Field>
            <Field label="Batch *"><select value={form.batchName} onChange={e => this.setState({ form: { ...form, batchName: e.target.value } })} style={S.input}>{batches.map(b => <option key={b} value={b}>Batch {b}</option>)}</select></Field>
            <Field label="Enter Marks (optional)">
              {students.filter(s => s.batch?.name === form.batchName).map(s => (
                <div key={s.id} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
                  <Avatar name={s.name} size={26} /><span style={{ flex: 1, fontSize: 13, fontWeight: 600 }}>{s.name}</span>
                  <input type="number" placeholder="–" value={marksForm[s.id] ?? ""} onChange={e => this.setState({ marksForm: { ...marksForm, [s.id]: e.target.value } })} style={{ width: 60, padding: "5px 8px", border: "1.5px solid #c8d0c4", borderRadius: 5, fontSize: 13, textAlign: "center", outline: "none", fontFamily: "inherit" }} />
                </div>
              ))}
            </Field>
            <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 6 }}><Btn variant="ghost" onClick={() => this.setState({ showModal: false })}>Cancel</Btn><Btn onClick={() => this.handleSave()}>Save</Btn></div>
          </Modal>
        )}
      </div>
    );
  }
}

// ════════════════════════════════════════════════════════════════
// OOP: ATTENDANCE PAGE — extends BasePage
// ════════════════════════════════════════════════════════════════
class AttendancePage extends BasePage {
  constructor(props) {
    super(props);
    const today = new Date().toISOString().split("T")[0];
    this.state = { 
      ...this.state, 
      attendances: [], 
      batchFilter: "all", 
      dateFilter: today,
      showModal: false, 
      form: { date: today, topicTaught: "", batchName: "" },
      recordsForm: {},
      editing: null
    };
  }

  componentDidMount() { this.load(); }
  load() { this.safeCall(async () => { const attendances = await api.attendance.getAll(); this.setState({ attendances }); }); }

  handleSave() {
    const { form, recordsForm } = this.state;
    if (!form.date || !form.topicTaught || !form.batchName) return;
    this.safeCall(async () => {
      const attendance = await api.attendance.create(form);
      if (Object.keys(recordsForm).length > 0) {
        const records = {};
        Object.entries(recordsForm).forEach(([k, v]) => { records[Number(k)] = v; });
        await api.attendance.updateRecords(attendance.id, records);
      }
      this.setState({ showModal: false, recordsForm: {} });
      this.load();
    });
  }

  handleToggleRecord(attendanceId, studentId, currentStatus) {
    this.safeCall(async () => {
      await api.attendance.updateRecords(attendanceId, { [studentId]: !currentStatus });
      this.load();
    });
  }

  handleDelete(id) { this.safeCall(async () => { await api.attendance.delete(id); this.load(); }); }

  renderContent() {
    const { attendances, batchFilter, dateFilter, showModal, form, recordsForm, editing } = this.state;
    const { batches, students } = this.props;
    
    const filtered = attendances
      .filter(a => batchFilter === "all" || a.batchName === batchFilter)
      .filter(a => !dateFilter || a.date === dateFilter);

    return (
      <div>
        <div style={{ display: "flex", gap: 10, marginBottom: 18, alignItems: "center", flexWrap: "wrap" }}>
          <input type="date" value={dateFilter} onChange={e => this.setState({ dateFilter: e.target.value })} style={{ ...S.input, width: "auto" }} />
          <select value={batchFilter} onChange={e => this.setState({ batchFilter: e.target.value })} style={{ ...S.input, width: "auto" }}>
            <option value="all">All Batches</option>
            {batches.map(b => <option key={b} value={b}>Batch {b}</option>)}
          </select>
          <button onClick={() => this.setState({ dateFilter: "" })} style={{ fontSize: 12, background: "none", border: "1.5px solid #c8d0c4", borderRadius: 6, padding: "7px 12px", cursor: "pointer", color: "#5a6a5a", fontFamily: "inherit" }}>Show All</button>
          <div style={{ flex: 1 }} />
          <Btn onClick={() => { 
            this.setState({ 
              showModal: true, 
              form: { date: new Date().toISOString().split("T")[0], topicTaught: "", batchName: batches[0] || "" }, 
              recordsForm: {} 
            }); 
            // Initialize recordsForm with all present by default for the first batch
            if (batches.length > 0) {
                const initRecords = {};
                students.filter(s => s.batch?.name === batches[0]).forEach(s => initRecords[s.id] = true);
                this.setState({ recordsForm: initRecords });
            }
          }}>+ Log Attendance</Btn>
        </div>
        
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {filtered.map(att => {
            const batchStudents = students.filter(s => s.batch?.name === att.batchName);
            const presentCount = batchStudents.filter(s => att.records?.[s.id]).length;
            
            return (
              <div key={att.id} style={{ background: "#fff", border: "1.5px solid #dde3d8", borderRadius: 8, overflow: "hidden" }}>
                <div style={{ padding: "12px 18px", background: "#f6f8f4", borderBottom: "1px solid #dde3d8", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span style={{ fontWeight: 700, fontSize: 15 }}>{att.topicTaught}</span>
                    <BatchPill name={att.batchName} batches={batches} />
                    <span style={{ fontSize: 12, color: "#9aaa9a" }}>{new Date(att.date + "T00:00:00").toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" })} · {presentCount}/{batchStudents.length} Present</span>
                  </div>
                  <div style={{ display: "flex", gap: 8 }}>
                    <Btn small variant="ghost" onClick={() => this.setState({ editing: editing === att.id ? null : att.id })}>{editing === att.id ? "Done" : "Mark"}</Btn>
                    <button onClick={() => this.handleDelete(att.id)} style={{ background: "none", border: "none", color: "#c4b8b8", fontSize: 18, cursor: "pointer" }}>×</button>
                  </div>
                </div>
                
                {editing === att.id && (
                  <table style={{ width: "100%", borderCollapse: "collapse" }}>
                    <thead>
                      <tr style={{ background: "#fafaf7" }}>
                        <th style={{ padding: "9px 16px", textAlign: "left", fontSize: 11, fontWeight: 700, color: "#7a8a7a", textTransform: "uppercase", letterSpacing: 0.7, borderBottom: "1px solid #eaede7" }}>Student</th>
                        <th style={{ padding: "9px 16px", textAlign: "center", fontSize: 11, fontWeight: 700, color: "#7a8a7a", textTransform: "uppercase", letterSpacing: 0.7, borderBottom: "1px solid #eaede7" }}>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {batchStudents.map((s, i) => {
                        const isPresent = att.records?.[s.id] || false;
                        return (
                          <tr key={s.id} style={{ background: i % 2 === 0 ? "#fff" : "#fafaf7", borderTop: "1px solid #eaede7", cursor: "pointer" }} onClick={() => this.handleToggleRecord(att.id, s.id, isPresent)}>
                            <td style={{ padding: "10px 16px" }}><div style={{ display: "flex", alignItems: "center", gap: 8 }}><Avatar name={s.name} photo={s.photoUrl} size={26} /><span style={{ fontSize: 13, fontWeight: 600 }}>{s.name}</span></div></td>
                            <td style={{ padding: "10px 16px", textAlign: "center" }}>
                              <Badge color={isPresent ? "green" : "orange"}>{isPresent ? "Present" : "Absent"}</Badge>
                            </td>
                          </tr>
                        );
                      })}
                      {batchStudents.length === 0 && <tr><td colSpan={2} style={{ textAlign: "center", padding: 20, color: "#a0a8a0", fontSize: 13 }}>No students in this batch.</td></tr>}
                    </tbody>
                  </table>
                )}
              </div>
            );
          })}
          {filtered.length === 0 && <div style={{ textAlign: "center", color: "#b0b8b0", padding: 40, fontSize: 14 }}>No attendance records found.</div>}
        </div>
        
        {showModal && (
          <Modal title="Log Attendance" onClose={() => this.setState({ showModal: false })}>
            <Field label="Date *"><input type="date" value={form.date} onChange={e => this.setState({ form: { ...form, date: e.target.value } })} style={S.input} /></Field>
            <Field label="Topic Taught *"><input value={form.topicTaught} onChange={e => this.setState({ form: { ...form, topicTaught: e.target.value } })} style={S.input} placeholder="e.g. Algebra Intro" /></Field>
            <Field label="Batch *">
              <select 
                value={form.batchName} 
                onChange={e => {
                  const newBatch = e.target.value;
                  const newRecords = {};
                  students.filter(s => s.batch?.name === newBatch).forEach(s => newRecords[s.id] = true);
                  this.setState({ form: { ...form, batchName: newBatch }, recordsForm: newRecords });
                }} 
                style={S.input}
              >
                {batches.map(b => <option key={b} value={b}>Batch {b}</option>)}
              </select>
            </Field>
            
            <Field label="Students (Uncheck if absent)">
              <div style={{ maxHeight: 200, overflowY: "auto", border: "1.5px solid #dde3d8", borderRadius: 6, padding: "4px 8px", background: "#f8faf6" }}>
                {students.filter(s => s.batch?.name === form.batchName).map(s => (
                  <div key={s.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "6px 4px", borderBottom: "1px solid #eaede7" }} onClick={() => this.setState(prev => ({ recordsForm: { ...prev.recordsForm, [s.id]: !prev.recordsForm[s.id] } }))}>
                    <input type="checkbox" checked={recordsForm[s.id] ?? true} readOnly style={{ width: 16, height: 16, cursor: "pointer", accentColor: "#2d5a27" }} />
                    <Avatar name={s.name} size={22} />
                    <span style={{ flex: 1, fontSize: 13, fontWeight: 600 }}>{s.name}</span>
                    <Badge color={recordsForm[s.id] !== false ? "green" : "orange"}>{recordsForm[s.id] !== false ? "Present" : "Absent"}</Badge>
                  </div>
                ))}
                {students.filter(s => s.batch?.name === form.batchName).length === 0 && <div style={{ fontSize: 12, color: "#9aaa9a", padding: 10, textAlign: "center" }}>No students in this batch</div>}
              </div>
            </Field>
            
            <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 12 }}>
              <Btn variant="ghost" onClick={() => this.setState({ showModal: false })}>Cancel</Btn>
              <Btn onClick={() => this.handleSave()}>Save</Btn>
            </div>
          </Modal>
        )}
      </div>
    );
  }
}

// ════════════════════════════════════════════════════════════════
// OOP: STUDENT PORTAL PAGES — extend BasePage
// ════════════════════════════════════════════════════════════════
class StudentMarksPage extends BasePage {
  constructor(props) { super(props); this.state = { ...this.state, tests: [] }; }
  componentDidMount() { this.safeCall(async () => { const tests = await api.tests.getByBatch(this.props.student.batch?.name); this.setState({ tests }); }); }

  grade(m, total) {
    const p = (m / total) * 100;
    if (p >= 90) return { g: "A+", c: "#15803d" }; if (p >= 75) return { g: "A", c: "#16a34a" };
    if (p >= 60) return { g: "B", c: "#2563eb" }; if (p >= 45) return { g: "C", c: "#d97706" };
    if (p >= 33) return { g: "D", c: "#ea580c" }; return { g: "F", c: "#dc2626" };
  }

  renderContent() {
    const { tests } = this.state; const { student } = this.props;
    const done = tests.filter(t => t.marks?.[student.id] != null);
    const avg = done.length ? Math.round(done.reduce((a, t) => a + (t.marks[student.id] / t.totalMarks) * 100, 0) / done.length) : null;
    return (
      <div>
        {avg !== null && (
          <div style={{ ...S.card, marginBottom: 20, display: "flex", gap: 20, alignItems: "center" }}>
            <div><div style={{ fontSize: 36, fontWeight: 800, color: "#2d5a27" }}>{avg}%</div><div style={{ fontSize: 12, color: "#7a8a7a", fontWeight: 600 }}>Overall Average</div></div>
            <div style={{ flex: 1, height: 8, background: "#e8ede4", borderRadius: 8 }}><div style={{ height: "100%", width: `${avg}%`, background: avg >= 60 ? "#2d5a27" : avg >= 40 ? "#d97706" : "#dc2626", borderRadius: 8 }} /></div>
            <div style={{ textAlign: "right" }}><div style={{ fontSize: 14, fontWeight: 700 }}>{done.length} tests</div><div style={{ fontSize: 12, color: "#9aaa9a" }}>completed</div></div>
          </div>
        )}
        {tests.map(test => {
          const m = test.marks?.[student.id]; const hasM = m != null; const g = hasM ? this.grade(m, test.totalMarks) : null;
          return (
            <div key={test.id} style={{ ...S.card, display: "flex", alignItems: "center", gap: 14, marginBottom: 10, opacity: hasM ? 1 : 0.55 }}>
              <div style={{ width: 9, height: 9, borderRadius: "50%", background: SUBJECT_DOTS[test.subject] || SUBJECT_DOTS.default, flexShrink: 0 }} />
              <div style={{ flex: 1 }}><div style={{ fontWeight: 700, fontSize: 14 }}>{test.subject}</div><div style={{ fontSize: 12, color: "#9aaa9a" }}>{test.date} · Out of {test.totalMarks}</div></div>
              {hasM ? <div style={{ textAlign: "right" }}><div style={{ fontSize: 22, fontWeight: 800, color: g.c }}>{m}<span style={{ fontSize: 13, color: "#9aaa9a", fontWeight: 400 }}>/{test.totalMarks}</span></div><div style={{ fontSize: 13, fontWeight: 700, color: g.c }}>{g.g} · {Math.round((m / test.totalMarks) * 100)}%</div></div>
                : <div style={{ fontSize: 13, color: "#c4c4c4", fontStyle: "italic" }}>Not entered yet</div>}
            </div>
          );
        })}
        {tests.length === 0 && <div style={{ textAlign: "center", color: "#b0b8b0", padding: 40, fontSize: 14 }}>No tests for your batch yet.</div>}
      </div>
    );
  }
}

class StudentHomeworkPage extends BasePage {
  constructor(props) { super(props); this.state = { ...this.state, homeworks: [] }; }
  componentDidMount() { this.safeCall(async () => { const homeworks = await api.homework.getByBatch(this.props.student.batch?.name); this.setState({ homeworks }); }); }

  renderContent() {
    const { homeworks } = this.state; const { batches } = this.props;
    return (
      <div>
        {homeworks.map(hw => (
          <div key={hw.id} style={{ ...S.card, display: "flex", gap: 14, marginBottom: 10 }}>
            <div style={{ width: 9, height: 9, borderRadius: "50%", background: SUBJECT_DOTS[hw.subject] || SUBJECT_DOTS.default, marginTop: 5, flexShrink: 0 }} />
            <div style={{ flex: 1 }}>
              <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 6, flexWrap: "wrap" }}><span style={{ fontWeight: 700, fontSize: 14 }}>{hw.subject}</span><span style={{ fontSize: 12, color: "#9aaa9a" }}>· {hw.date}</span></div>
              <div style={{ fontSize: 14, color: "#3a4a3a", lineHeight: 1.7, background: "#f8faf6", padding: "10px 14px", borderRadius: 6, borderLeft: "3px solid #dde3d8" }}>{hw.question}</div>
            </div>
          </div>
        ))}
        {homeworks.length === 0 && <div style={{ textAlign: "center", color: "#b0b8b0", padding: 40, fontSize: 14 }}>No homework for your batch yet.</div>}
      </div>
    );
  }
}

class StudentTopicsPage extends BasePage {
  constructor(props) {
    super(props);
    this.state = { ...this.state, topics: [], dateFilter: new Date().toISOString().split("T")[0] };
  }
  componentDidMount() { this.safeCall(async () => { const topics = await api.topics.getByBatch(this.props.student.batch?.name); this.setState({ topics }); }); }

  renderContent() {
    const { topics, dateFilter } = this.state; const { batches } = this.props;
    const filtered = dateFilter ? topics.filter(t => t.date === dateFilter) : topics;
    const grouped = filtered.reduce((a, t) => { a[t.date] = a[t.date] || []; a[t.date].push(t); return a; }, {});
    const sortedDates = Object.keys(grouped).sort((a, b) => b.localeCompare(a));
    return (
      <div>
        <div style={{ display: "flex", gap: 10, marginBottom: 18 }}>
          <input type="date" value={dateFilter} onChange={e => this.setState({ dateFilter: e.target.value })} style={{ ...S.input, width: "auto" }} />
          <button onClick={() => this.setState({ dateFilter: "" })} style={{ fontSize: 12, background: "none", border: "1.5px solid #c8d0c4", borderRadius: 6, padding: "7px 12px", cursor: "pointer", color: "#5a6a5a", fontFamily: "inherit" }}>Show All</button>
        </div>
        {sortedDates.map(date => (
          <div key={date} style={{ marginBottom: 22 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: "#7a8a7a", textTransform: "uppercase", letterSpacing: 1, marginBottom: 8 }}>{new Date(date + "T00:00:00").toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</div>
            <div style={{ border: "1.5px solid #dde3d8", borderRadius: 8, overflow: "hidden" }}>
              {grouped[date].map((t, i) => (
                <div key={t.id} style={{ ...S.row(i), gap: 12 }}>
                  <div style={{ width: 9, height: 9, borderRadius: "50%", background: SUBJECT_DOTS[t.subject] || SUBJECT_DOTS.default, flexShrink: 0 }} />
                  <div><div style={{ display: "flex", gap: 8, marginBottom: 3 }}><span style={{ fontWeight: 700, fontSize: 13 }}>{t.subject}</span><span style={{ color: "#ccc" }}>·</span><span style={{ fontSize: 13 }}>{t.topicName}</span></div>{t.notes && <div style={{ fontSize: 13, color: "#7a8a7a" }}>{t.notes}</div>}</div>
                </div>
              ))}
            </div>
          </div>
        ))}
        {sortedDates.length === 0 && <div style={{ textAlign: "center", color: "#b0b8b0", padding: 40, fontSize: 14 }}>No topics for your batch on this date.</div>}
      </div>
    );
  }
}

class StudentAttendancePage extends BasePage {
  constructor(props) { super(props); this.state = { ...this.state, attendances: [] }; }
  componentDidMount() { this.safeCall(async () => { const attendances = await api.attendance.getByBatch(this.props.student.batch?.name); this.setState({ attendances }); }); }

  renderContent() {
    const { attendances } = this.state; const { student } = this.props;
    
    // Sort backward by date
    const sortedAtts = [...attendances].sort((a, b) => b.date.localeCompare(a.date));
    
    let presentCount = 0;
    let totalCount = sortedAtts.length;
    
    sortedAtts.forEach(att => {
        if (att.records?.[student.id]) presentCount++;
    });

    const avg = totalCount > 0 ? Math.round((presentCount / totalCount) * 100) : null;

    return (
      <div>
        {avg !== null && (
          <div style={{ ...S.card, marginBottom: 20, display: "flex", gap: 20, alignItems: "center" }}>
            <div><div style={{ fontSize: 36, fontWeight: 800, color: avg >= 75 ? "#16a34a" : avg >= 50 ? "#d97706" : "#dc2626" }}>{avg}%</div><div style={{ fontSize: 12, color: "#7a8a7a", fontWeight: 600 }}>Overall Attendance</div></div>
            <div style={{ flex: 1, height: 8, background: "#e8ede4", borderRadius: 8 }}><div style={{ height: "100%", width: `${avg}%`, background: avg >= 75 ? "#16a34a" : avg >= 50 ? "#d97706" : "#dc2626", borderRadius: 8 }} /></div>
            <div style={{ textAlign: "right" }}><div style={{ fontSize: 14, fontWeight: 700 }}>{presentCount} / {totalCount}</div><div style={{ fontSize: 12, color: "#9aaa9a" }}>Days Present</div></div>
          </div>
        )}
        
        <div style={{ border: "1.5px solid #dde3d8", borderRadius: 8, overflow: "hidden" }}>
          {sortedAtts.map((att, i) => {
            const isPresent = att.records?.[student.id] || false;
            return (
              <div key={att.id} style={{ ...S.row(i), gap: 16 }}>
                <div style={{ flexShrink: 0, width: 44, height: 44, borderRadius: 8, background: "#f6f8f4", border: "1px solid #eaede7", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
                    <div style={{ fontSize: 11, fontWeight: 700, color: "#9aaa9a", textTransform: "uppercase" }}>{new Date(att.date + "T00:00:00").toLocaleDateString("en-IN", { month: "short" })}</div>
                    <div style={{ fontSize: 15, fontWeight: 800, color: "#1a2218", lineHeight: 1.1 }}>{new Date(att.date + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric" })}</div>
                </div>
                <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 4 }}>{att.topicTaught}</div>
                    <div style={{ fontSize: 12, color: "#7a8a7a" }}>{new Date(att.date + "T00:00:00").toLocaleDateString("en-IN", { weekday: "long", year: "numeric" })}</div>
                </div>
                <div style={{ textAlign: "right" }}>
                    <Badge color={isPresent ? "green" : "orange"}>{isPresent ? "Present" : "Absent"}</Badge>
                </div>
              </div>
            );
          })}
          {sortedAtts.length === 0 && <div style={{ textAlign: "center", padding: 32, color: "#a0a8a0", fontSize: 14 }}>No attendance records found for your batch.</div>}
        </div>
      </div>
    );
  }
}

// ════════════════════════════════════════════════════════════════
// OOP: ROOT APP — main class component, manages all state
// ════════════════════════════════════════════════════════════════
class App extends Component {
  constructor(props) {
    super(props);
    this.state = {
      screen: "landing",   // landing | teacherLogin | studentAuth | teacher | student
      currentStudent: null,
      batches: [],
      batchObjects: [],
      students: [],
      teacherTab: 0,
      studentTab: 0,
      authMode: "login",
      loginPhone: "",
      signupForm: { name: "", batch: "", phone: "", photoUrl: "" },
      teacherPass: "",
      authError: "",
    };
  }

  componentDidMount() { this.loadAll(); }

  async loadAll() {
    try {
      const [batchObjects, students] = await Promise.all([api.batches.getAll(), api.students.getAll()]);
      this.setState({ batchObjects, batches: batchObjects.map(b => b.name), students });
    } catch (e) {
      this.setState({ authError: "Cannot connect to backend. Make sure the Java server is running on port 8080." });
    }
  }

  async reloadBatches() {
    const batchObjects = await api.batches.getAll();
    this.setState({ batchObjects, batches: batchObjects.map(b => b.name) });
  }

  async reloadStudents() {
    const students = await api.students.getAll();
    this.setState({ students });
  }

  handleTeacherLogin() {
    if (this.state.teacherPass === "teacher123") this.setState({ screen: "teacher", authError: "" });
    else this.setState({ authError: "Incorrect password." });
  }

  async handleStudentLogin() {
    try {
      const student = await api.students.login(this.state.loginPhone);
      this.setState({ screen: "student", currentStudent: student, authError: "" });
    } catch (e) { this.setState({ authError: e.message }); }
  }

  async handleStudentSignup() {
    const { signupForm } = this.state;
    if (!signupForm.name || !signupForm.phone || !signupForm.batch) { this.setState({ authError: "Name, phone and batch are required." }); return; }
    try {
      const student = await api.students.signup(signupForm);
      await this.reloadStudents();
      this.setState({ screen: "student", currentStudent: student, authError: "" });
    } catch (e) { this.setState({ authError: e.message }); }
  }

  // ── RENDER HELPERS ─────────────────────────────────────────────
  renderHeader(title, subtitle, onLogout) {
    return (
      <div style={{ background: "#1a2218", padding: "0 28px" }}>
        <div style={{ maxWidth: 1000, margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center", height: 56 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ fontSize: 20 }}>{title.includes("Teacher") ? "👩‍🏫" : "👨‍🎓"}</span>
            <div><div style={{ fontSize: 15, fontWeight: 700, color: "#f2f4f0" }}>{title}</div>{subtitle && <div style={{ fontSize: 11, color: "#6a8a6a" }}>{subtitle}</div>}</div>
          </div>
          <button onClick={onLogout} style={{ background: "none", border: "1px solid #3a5a34", borderRadius: 6, color: "#9aaa8a", fontSize: 12, cursor: "pointer", padding: "5px 12px", fontFamily: "inherit" }}>Logout</button>
        </div>
      </div>
    );
  }

  renderTabs(tabs, activeTab, onSelect) {
    return (
      <div style={{ background: "#fff", borderBottom: "1.5px solid #dde3d8" }}>
        <div style={{ maxWidth: 1000, margin: "0 auto", display: "flex" }}>
          {tabs.map((t, i) => (
            <button key={i} onClick={() => onSelect(i)} style={{ flex: 1, padding: "12px 6px", border: "none", background: "none", cursor: "pointer", fontSize: 12, fontWeight: activeTab === i ? 700 : 500, color: activeTab === i ? "#1a2218" : "#7a8a7a", borderBottom: activeTab === i ? "2.5px solid #2d5a27" : "2.5px solid transparent", fontFamily: "inherit", display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
              <span style={{ fontSize: 14, color: activeTab === i ? "#2d5a27" : "#a0a8a0" }}>{t.icon}</span>{t.label}
            </button>
          ))}
        </div>
      </div>
    );
  }

  // ── SCREENS ────────────────────────────────────────────────────
  renderLanding() {
    const { authError } = this.state;
    return (
      <div style={{ minHeight: "100vh", background: "#f2f4f0", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: "'Georgia', serif", padding: 24 }}>
        <div style={{ textAlign: "center", marginBottom: 48 }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>🎓</div>
          <h1 style={{ margin: 0, fontSize: 28, fontWeight: 800, color: "#1a2218" }}>Tuition Manager</h1>
        </div>
        {authError && <div style={{ background: "#fee2e2", border: "1.5px solid #fca5a5", borderRadius: 8, padding: "12px 20px", marginBottom: 20, fontSize: 13, color: "#b91c1c", maxWidth: 400, textAlign: "center" }}>{authError}</div>}
        <div style={{ display: "flex", gap: 20, flexWrap: "wrap", justifyContent: "center" }}>
          <div onClick={() => this.setState({ screen: "teacherLogin", authError: "" })} style={{ background: "#1a2218", color: "#f2f4f0", borderRadius: 12, padding: "32px 44px", cursor: "pointer", minWidth: 200, textAlign: "center" }}>
            <div style={{ fontSize: 32, marginBottom: 10 }}>👩‍🏫</div>
            <div style={{ fontWeight: 700, fontSize: 17 }}>I'm a Teacher</div>
            <div style={{ fontSize: 13, color: "#9aaa8a", marginTop: 6 }}>Admin access</div>
          </div>
          <div onClick={() => this.setState({ screen: "studentAuth", authError: "" })} style={{ background: "#fff", color: "#1a2218", borderRadius: 12, padding: "32px 44px", cursor: "pointer", minWidth: 200, textAlign: "center", border: "1.5px solid #dde3d8" }}>
            <div style={{ fontSize: 32, marginBottom: 10 }}>👨‍🎓</div>
            <div style={{ fontWeight: 700, fontSize: 17 }}>I'm a Student</div>
            <div style={{ fontSize: 13, color: "#9aaa9a", marginTop: 6 }}>View your progress</div>
          </div>
        </div>
      </div>
    );
  }

  renderTeacherLogin() {
    const { teacherPass, authError } = this.state;
    return (
      <div style={{ minHeight: "100vh", background: "#f2f4f0", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Georgia', serif" }}>
        <div style={{ background: "#fff", borderRadius: 12, padding: "36px 40px", width: 340, border: "1.5px solid #dde3d8", boxShadow: "0 4px 20px rgba(0,0,0,0.08)" }}>
          <button onClick={() => this.setState({ screen: "landing", authError: "" })} style={{ background: "none", border: "none", color: "#7a8a7a", cursor: "pointer", fontSize: 13, marginBottom: 20, padding: 0 }}>← Back</button>
          <div style={{ fontSize: 28, marginBottom: 8 }}>👩‍🏫</div>
          <h2 style={{ margin: "0 0 4px", fontSize: 20, fontWeight: 700, color: "#1a2218" }}>Teacher Login</h2>
          <p style={{ margin: "0 0 24px", fontSize: 13, color: "#9aaa9a" }}>Password: <code>teacher123</code></p>
          <Field label="Password"><input type="password" value={teacherPass} onChange={e => this.setState({ teacherPass: e.target.value, authError: "" })} onKeyDown={e => e.key === "Enter" && this.handleTeacherLogin()} style={S.input} placeholder="Enter password" /></Field>
          {authError && <div style={{ color: "#b91c1c", fontSize: 13, marginBottom: 12 }}>{authError}</div>}
          <Btn full onClick={() => this.handleTeacherLogin()}>Login</Btn>
        </div>
      </div>
    );
  }

  renderStudentAuth() {
    const { authMode, loginPhone, signupForm, authError, batches } = this.state;
    return (
      <div style={{ minHeight: "100vh", background: "#f2f4f0", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Georgia', serif" }}>
        <div style={{ background: "#fff", borderRadius: 12, padding: "36px 40px", width: 370, border: "1.5px solid #dde3d8", boxShadow: "0 4px 20px rgba(0,0,0,0.08)" }}>
          <button onClick={() => this.setState({ screen: "landing", authError: "" })} style={{ background: "none", border: "none", color: "#7a8a7a", cursor: "pointer", fontSize: 13, marginBottom: 20, padding: 0 }}>← Back</button>
          <div style={{ fontSize: 28, marginBottom: 8 }}>👨‍🎓</div>
          <div style={{ display: "flex", marginBottom: 24, border: "1.5px solid #dde3d8", borderRadius: 8, overflow: "hidden" }}>
            {["login", "signup"].map(m => <button key={m} onClick={() => this.setState({ authMode: m, authError: "" })} style={{ flex: 1, padding: "9px", border: "none", background: authMode === m ? "#1a2218" : "#fff", color: authMode === m ? "#fff" : "#7a8a7a", fontFamily: "inherit", fontWeight: 600, fontSize: 13, cursor: "pointer" }}>{m === "login" ? "Login" : "Sign Up"}</button>)}
          </div>
          {authMode === "login" ? (
            <>
              <Field label="Phone Number"><input value={loginPhone} onChange={e => this.setState({ loginPhone: e.target.value, authError: "" })} onKeyDown={e => e.key === "Enter" && this.handleStudentLogin()} style={S.input} placeholder="Your 10-digit number" /></Field>
              {authError && <div style={{ color: "#b91c1c", fontSize: 13, marginBottom: 12 }}>{authError}</div>}
              <Btn full onClick={() => this.handleStudentLogin()}>Login</Btn>
            </>
          ) : (
            <>
              <Field label="Full Name *"><input value={signupForm.name} onChange={e => this.setState({ signupForm: { ...signupForm, name: e.target.value }, authError: "" })} style={S.input} placeholder="e.g. Priya Sharma" /></Field>
              <Field label="Phone *"><input value={signupForm.phone} onChange={e => this.setState({ signupForm: { ...signupForm, phone: e.target.value }, authError: "" })} style={S.input} placeholder="10-digit number" /></Field>
              <Field label="Batch *">
                <select value={signupForm.batch} onChange={e => this.setState({ signupForm: { ...signupForm, batch: e.target.value } })} style={S.input}>
                  <option value="">Select batch…</option>
                  {batches.map(b => <option key={b} value={b}>Batch {b}</option>)}
                </select>
              </Field>
              {authError && <div style={{ color: "#b91c1c", fontSize: 13, marginBottom: 12 }}>{authError}</div>}
              <Btn full onClick={() => this.handleStudentSignup()}>Create Account</Btn>
              <p style={{ fontSize: 12, color: "#9aaa9a", marginTop: 12, textAlign: "center" }}>Your account needs teacher verification.</p>
            </>
          )}
        </div>
      </div>
    );
  }

  renderTeacher() {
    const { teacherTab, batches, batchObjects, students } = this.state;
    const TABS = [{ label: "Students", icon: "◉" }, { label: "Batches", icon: "⊞" }, { label: "Fees", icon: "₹" }, { label: "Attendance", icon: "📅" }, { label: "Homework", icon: "✎" }, { label: "Test Marks", icon: "◈" }, { label: "Topics", icon: "▦" }];
    const pending = students.filter(s => !s.verified).length;
    return (
      <div style={S.page}>
        {this.renderHeader("Teacher Dashboard", `${students.length} students · ${batches.length} batches`, () => this.setState({ screen: "landing" }))}
        <div style={{ background: "#fff", borderBottom: "1.5px solid #dde3d8" }}>
          <div style={{ maxWidth: 1000, margin: "0 auto", display: "flex" }}>
            {TABS.map((t, i) => (
              <button key={i} onClick={() => this.setState({ teacherTab: i })} style={{ flex: 1, padding: "12px 6px", border: "none", background: "none", cursor: "pointer", fontSize: 12, fontWeight: teacherTab === i ? 700 : 500, color: teacherTab === i ? "#1a2218" : "#7a8a7a", borderBottom: teacherTab === i ? "2.5px solid #2d5a27" : "2.5px solid transparent", fontFamily: "inherit", display: "flex", flexDirection: "column", alignItems: "center", gap: 2, position: "relative" }}>
                <span style={{ fontSize: 14, color: teacherTab === i ? "#2d5a27" : "#a0a8a0" }}>{t.icon}</span>{t.label}
                {t.label === "Students" && pending > 0 && <span style={{ position: "absolute", top: 6, right: "calc(50% - 18px)", background: "#b45309", color: "#fff", fontSize: 10, fontWeight: 800, borderRadius: "50%", width: 16, height: 16, display: "flex", alignItems: "center", justifyContent: "center" }}>{pending}</span>}
              </button>
            ))}
          </div>
        </div>
        <div style={{ maxWidth: 1000, margin: "0 auto", padding: "26px 20px" }}>
          {teacherTab === 0 && <StudentsPage batches={batches} />}
          {teacherTab === 1 && <BatchesPage batchObjects={batchObjects} students={students} onBatchesChanged={() => { this.reloadBatches(); this.reloadStudents(); }} />}
          {teacherTab === 2 && <FeesPage students={students} batches={batches} onStudentsChanged={() => this.reloadStudents()} />}
          {teacherTab === 3 && <AttendancePage batches={batches} students={students} />}
          {teacherTab === 4 && <HomeworkPage batches={batches} />}
          {teacherTab === 5 && <TestMarksPage batches={batches} students={students} />}
          {teacherTab === 6 && <TopicsPage batches={batches} />}
        </div>
      </div>
    );
  }

  renderStudent() {
    const { currentStudent, students, batches, studentTab } = this.state;
    const live = students.find(s => s.id === currentStudent?.id) || currentStudent;
    if (!live) return null;
    const TABS = [{ label: "My Marks", icon: "◈" }, { label: "Attendance", icon: "📅" }, { label: "Homework", icon: "✎" }, { label: "Topics", icon: "▦" }];
    return (
      <div style={S.page}>
        {this.renderHeader(`${live.name}`, `Batch ${live.batch?.name || "?"} · ${live.phone}`, () => this.setState({ screen: "landing", currentStudent: null }))}
        {!live.verified && <div style={{ background: "#fef3e2", borderBottom: "1.5px solid #f6c166", padding: "10px 28px", textAlign: "center", fontSize: 13, color: "#b45309" }}>⏳ Awaiting teacher verification.</div>}
        {this.renderTabs(TABS, studentTab, (i) => this.setState({ studentTab: i }))}
        <div style={{ maxWidth: 800, margin: "0 auto", padding: "26px 20px" }}>
          {studentTab === 0 && <StudentMarksPage student={live} />}
          {studentTab === 1 && <StudentAttendancePage student={live} batches={batches} />}
          {studentTab === 2 && <StudentHomeworkPage student={live} batches={batches} />}
          {studentTab === 3 && <StudentTopicsPage student={live} batches={batches} />}
        </div>
      </div>
    );
  }

  // OOP: main render — delegates to screen-specific methods
  render() {
    const { screen } = this.state;
    if (screen === "landing") return this.renderLanding();
    if (screen === "teacherLogin") return this.renderTeacherLogin();
    if (screen === "studentAuth") return this.renderStudentAuth();
    if (screen === "teacher") return this.renderTeacher();
    if (screen === "student") return this.renderStudent();
    return null;
  }
}

export default App;
