import { useCallback, useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  adminListEcgLearn, adminGetEcgLearn, adminSaveEcgLearn, adminToggleEcgLearn,
  adminReorderEcgLearn, adminSaveEcgLearnHome, adminSaveEcgLearnImage, adminImportEcgLearn,
} from '../../../../shared/api/ecg.api.js';
import { getErrorMessage } from '../../../../shared/api/client.js';
import { optimizeImageFile } from '../../../../shared/utils/imageOptimizer.js';

/**
 * ECG Library → Learn tab (docs/ecg/ECG_LEARN_PLAN.md phase 3).
 * The 14 interactive lessons students open in the phone app. Each lesson is a
 * JSON document of text + strip settings; the app draws the strips, calipers
 * and sliders from it. Saving here raises the content version, so phones get
 * the change on their next open.
 */

const ICONS = ['grid', 'target', 'pulse', 'ruler', 'heart', 'layers', 'activity', 'clipboard', 'book', 'chart', 'clock'];
const TONES = ['blue', 'teal', 'red', 'purple', 'orange'];
const DEFAULT_SLOTS = ['chest', 'limb'];

export function EcgLearnManager() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState(null); // slug | null
  const [homeOpen, setHomeOpen] = useState(false);
  const [notice, setNotice] = useState('');

  const load = useCallback(async () => {
    setError(null);
    try {
      setData(await adminListEcgLearn());
    } catch (e) {
      setError(getErrorMessage(e));
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const lessons = data?.lessons || [];
  // The lesson pictures. Real ECG tracings and Library card pictures share the
  // slot table (real-*) but belong to the ECG Library topics, not here.
  const images = useMemo(() => (data?.images || []).filter((i) => String(i.mime || '').startsWith('image/') && !String(i.slot).startsWith('real-')), [data]);
  const slots = useMemo(() => {
    const fromHome = Object.keys(data?.home?.images || {});
    return Array.from(new Set([...DEFAULT_SLOTS, ...fromHome, ...images.map((i) => i.slot)]));
  }, [data, images]);

  async function run(fn, done) {
    setBusy(true);
    setError(null);
    try {
      await fn();
      if (done) setNotice(done);
      await load();
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  function move(index, delta) {
    const next = [...lessons];
    const target = index + delta;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    void run(() => adminReorderEcgLearn(next.map((l) => l.slug)), 'Order saved');
  }

  async function handleImport(e) {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (!files.length) return;
    try {
      const parsed = await Promise.all(files.map(async (f) => ({ name: f.name, json: JSON.parse(await f.text()) })));
      const home = parsed.find((p) => !p.json.slug && p.json.title && p.json.images)?.json;
      const lessonDocs = parsed.filter((p) => p.json.slug && p.json.content).map((p) => p.json);
      if (!home && !lessonDocs.length) throw new Error('No lesson files found (expected 00-home.json and 01-…14-….json).');
      const msg = `Import ${lessonDocs.length} lesson${lessonDocs.length === 1 ? '' : 's'}${home ? ' and the list text' : ''}? Lessons with the same id are replaced; nothing is deleted.`;
      if (!window.confirm(msg)) return;
      await run(() => adminImportEcgLearn({ home, lessons: lessonDocs }), `Imported ${lessonDocs.length} lessons`);
    } catch (err) {
      setError('Import failed: ' + getErrorMessage(err));
    }
  }

  async function handleImage(slot, file) {
    if (!file) return;
    await run(async () => {
      const result = await optimizeImageFile(file, { maxWidth: 1400 });
      await adminSaveEcgLearnImage(slot, result.src);
    }, `Image "${slot}" saved`);
  }

  if (!data && !error) return <p className="aep-loading">Loading…</p>;

  return (
    <div className="ael-root">
      <div className="aep-quiz-head">
        <p className="aep-sub">
          {lessons.length} interactive lesson{lessons.length === 1 ? '' : 's'} · shown in the phone app only (students with a plan).
        </p>
        <div className="ael-head-actions">
          <button className="aep-btn aep-btn--ghost aep-btn--sm" onClick={() => setHomeOpen(true)} disabled={busy}>Edit list text</button>
          <label className={`aep-btn aep-btn--ghost aep-btn--sm ${busy ? 'is-disabled' : ''}`}>
            Import lesson files
            <input type="file" accept="application/json,.json" multiple hidden onChange={handleImport} disabled={busy} />
          </label>
        </div>
      </div>

      {error && <p className="aep-error">{error}</p>}
      {notice && !error && <p className="ael-notice" onAnimationEnd={() => setNotice('')}>{notice}</p>}

      {lessons.length === 0 ? (
        <p className="aep-empty">No lessons yet. Use “Import lesson files” and pick every file in docs/ecg/lessons.</p>
      ) : (
        <div className="ael-list">
          {lessons.map((l, i) => (
            <div key={l.slug} className={`ael-row ${l.is_active ? '' : 'is-hidden'}`}>
              <span className={`ael-num ael-tone--${l.tone}`}>{String(i + 1).padStart(2, '0')}</span>
              <div className="ael-main">
                <div className="ael-title-row">
                  <strong>{l.title}</strong>
                  <span className={`aep-status aep-status--${l.is_active ? 'active' : 'hidden'}`}>{l.is_active ? 'Active' : 'Hidden'}</span>
                </div>
                <small>{l.short}</small>
                <span className="ael-meta">{l.slug} · {(l.docChars / 1024).toFixed(1)} KB</span>
              </div>
              <div className="ael-actions">
                <button className="aep-btn aep-btn--ghost aep-btn--sm" aria-label="Move up" disabled={busy || i === 0} onClick={() => move(i, -1)}>↑</button>
                <button className="aep-btn aep-btn--ghost aep-btn--sm" aria-label="Move down" disabled={busy || i === lessons.length - 1} onClick={() => move(i, 1)}>↓</button>
                <button className="aep-btn aep-btn--primary aep-btn--sm" disabled={busy} onClick={() => setEditing(l.slug)}>Edit</button>
                <button className="aep-btn aep-btn--ghost aep-btn--sm" disabled={busy}
                  onClick={() => run(() => adminToggleEcgLearn(l.slug, !l.is_active), l.is_active ? 'Lesson hidden' : 'Lesson shown')}>
                  {l.is_active ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <h3 className="ael-section-title">Images</h3>
      <p className="aep-hint">Lead-placement pictures used by ECG Basics and Lead Placement. Label positions are in the list text (Edit list text → images).</p>
      <div className="ael-images">
        {slots.map((slot) => {
          const img = images.find((i) => i.slot === slot);
          return (
            <div key={slot} className="ael-image">
              <div className="ael-image-box">
                {img?.url ? <img src={img.url} alt={`${slot} image`} /> : <span>No image yet</span>}
              </div>
              <div className="ael-image-foot">
                <span><strong>{slot}</strong>{img ? ` · ${Math.round(img.bytes / 1024)} KB` : ''}</span>
                <label className={`aep-btn aep-btn--ghost aep-btn--sm ${busy ? 'is-disabled' : ''}`}>
                  {img ? 'Replace' : 'Upload'}
                  <input type="file" accept="image/png,image/jpeg,image/webp" hidden disabled={busy}
                    onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; void handleImage(slot, f); }} />
                </label>
              </div>
            </div>
          );
        })}
      </div>

      {editing && (
        <LessonEditor slug={editing} onClose={() => setEditing(null)}
          onSaved={() => { setEditing(null); setNotice('Lesson saved'); void load(); }} />
      )}
      {homeOpen && (
        <HomeEditor home={data?.home} onClose={() => setHomeOpen(false)}
          onSaved={() => { setHomeOpen(false); setNotice('List text saved'); void load(); }} />
      )}
    </div>
  );
}

function LessonEditor({ slug, onClose, onSaved }) {
  const [lesson, setLesson] = useState(null);
  const [form, setForm] = useState(null);
  const [text, setText] = useState('');
  const [err, setErr] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let alive = true;
    adminGetEcgLearn(slug).then((l) => {
      if (!alive) return;
      setLesson(l);
      setForm({ title: l.title, short: l.short, icon: l.icon, tone: l.tone });
      setText(JSON.stringify(l.content, null, 2));
    }).catch((e) => setErr(getErrorMessage(e)));
    return () => { alive = false; };
  }, [slug]);

  const parsed = useMemo(() => parseObject(text), [text]);
  const missingKeys = useMemo(() => {
    if (!lesson || !parsed.value) return [];
    return Object.keys(lesson.content || {}).filter((k) => !(k in parsed.value));
  }, [lesson, parsed]);

  async function save(e) {
    e.preventDefault();
    if (!parsed.value) return;
    if (!form.title.trim()) { setErr('Title is required'); return; }
    if (missingKeys.length && !window.confirm(`These parts are missing and the app may not draw them: ${missingKeys.join(', ')}. Save anyway?`)) return;
    setSaving(true);
    setErr('');
    try {
      await adminSaveEcgLearn(slug, { ...form, content: parsed.value });
      onSaved();
    } catch (e2) {
      setErr(getErrorMessage(e2));
    } finally {
      setSaving(false);
    }
  }

  // Portal: the admin route wrapper animates with a transform, which turns
  // position:fixed into "relative to the page" and put the modal off-screen.
  return createPortal(
    <div className="aep-modal-overlay" onClick={onClose}>
      <form className="aep-modal ael-modal" onClick={(e) => e.stopPropagation()} onSubmit={save}>
        <h2 className="aep-modal-title">Edit lesson · {slug}</h2>
        {!form ? <p className="aep-loading">{err || 'Loading…'}</p> : (
          <>
            <div className="ael-grid">
              <label className="aep-field"><span>Title</span>
                <input value={form.title} maxLength={120} onChange={(e) => setForm({ ...form, title: e.target.value })} />
              </label>
              <label className="aep-field"><span>Subtitle</span>
                <input value={form.short} maxLength={255} onChange={(e) => setForm({ ...form, short: e.target.value })} />
              </label>
              <label className="aep-field"><span>Icon</span>
                <select value={form.icon} onChange={(e) => setForm({ ...form, icon: e.target.value })}>
                  {Array.from(new Set([form.icon, ...ICONS])).map((v) => <option key={v} value={v}>{v}</option>)}
                </select>
              </label>
              <label className="aep-field"><span>Colour</span>
                <select value={form.tone} onChange={(e) => setForm({ ...form, tone: e.target.value })}>
                  {Array.from(new Set([form.tone, ...TONES])).map((v) => <option key={v} value={v}>{v}</option>)}
                </select>
              </label>
            </div>
            <div className="ael-split">
              <label className="aep-field ael-json"><span>Lesson content (JSON)</span>
                <textarea spellCheck={false} value={text} onChange={(e) => setText(e.target.value)} />
                {parsed.error
                  ? <span className="aep-error">JSON error: {parsed.error}</span>
                  : <span className="aep-hint">Keep the same keys — the app reads them by name. **bold** works in text.{missingKeys.length ? ` Missing: ${missingKeys.join(', ')}` : ''}</span>}
              </label>
              <div className="ael-preview">
                <span className="ael-preview-title">Text preview</span>
                {parsed.value ? <TextPreview value={parsed.value} /> : <p className="aep-hint">Fix the JSON to see the preview.</p>}
              </div>
            </div>
            {err && <p className="aep-error">{err}</p>}
            <div className="aep-modal-actions">
              <button type="button" className="aep-btn aep-btn--ghost" onClick={onClose}>Cancel</button>
              <button type="submit" className="aep-btn aep-btn--primary" disabled={saving || !parsed.value}>{saving ? 'Saving…' : 'Save lesson'}</button>
            </div>
          </>
        )}
      </form>
    </div>,
    document.body,
  );
}

function HomeEditor({ home, onClose, onSaved }) {
  const [text, setText] = useState(JSON.stringify(home || {}, null, 2));
  const [err, setErr] = useState('');
  const [saving, setSaving] = useState(false);
  const parsed = useMemo(() => parseObject(text), [text]);

  async function save(e) {
    e.preventDefault();
    if (!parsed.value) return;
    setSaving(true);
    setErr('');
    try {
      await adminSaveEcgLearnHome(parsed.value);
      onSaved();
    } catch (e2) {
      setErr(getErrorMessage(e2));
    } finally {
      setSaving(false);
    }
  }

  return createPortal(
    <div className="aep-modal-overlay" onClick={onClose}>
      <form className="aep-modal ael-modal" onClick={(e) => e.stopPropagation()} onSubmit={save}>
        <h2 className="aep-modal-title">Learn list text</h2>
        <p className="aep-hint">Header, buttons, disclaimer and image label positions (x / y = % of the picture).</p>
        <label className="aep-field ael-json">
          <textarea spellCheck={false} value={text} onChange={(e) => setText(e.target.value)} />
          {parsed.error && <span className="aep-error">JSON error: {parsed.error}</span>}
        </label>
        {err && <p className="aep-error">{err}</p>}
        <div className="aep-modal-actions">
          <button type="button" className="aep-btn aep-btn--ghost" onClick={onClose}>Cancel</button>
          <button type="submit" className="aep-btn aep-btn--primary" disabled={saving || !parsed.value}>{saving ? 'Saving…' : 'Save'}</button>
        </div>
      </form>
    </div>,
    document.body,
  );
}

/** Every text string in the lesson, in order, so a reviewer can read it like a page. */
function TextPreview({ value }) {
  const lines = [];
  collect(value, '', lines);
  return (
    <div className="ael-preview-body">
      {lines.map((l, i) => (
        <p key={i}><span className="ael-preview-key">{l.path}</span>{renderBold(l.text)}</p>
      ))}
    </div>
  );
}

const SKIP_KEYS = new Set(['id', 'tone', 'icon', 'color', 'rhythm', 'p', 'slot', 'open', 'kind']);

function collect(v, path, out) {
  if (typeof v === 'string') {
    // Settings-like strings (ids, colours, lead kinds) are not reading text.
    if (v.length > 2 && !/^#[0-9a-f]{3,8}$/i.test(v) && !/^[a-z0-9]+$/.test(v)) out.push({ path, text: v });
    return;
  }
  if (Array.isArray(v)) { v.forEach((x, i) => collect(x, `${path}[${i + 1}]`, out)); return; }
  if (v && typeof v === 'object') {
    for (const [k, x] of Object.entries(v)) if (!SKIP_KEYS.has(k)) collect(x, path ? `${path}.${k}` : k, out);
  }
}

function renderBold(text) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith('**') && part.endsWith('**') ? <strong key={i}>{part.slice(2, -2)}</strong> : <span key={i}>{part}</span>);
}

function parseObject(text) {
  try {
    const value = JSON.parse(text);
    if (!value || typeof value !== 'object' || Array.isArray(value)) return { value: null, error: 'must be an object { … }' };
    return { value, error: null };
  } catch (e) {
    return { value: null, error: e.message };
  }
}
