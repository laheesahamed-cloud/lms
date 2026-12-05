/**
 * Picture station editor (station_type = 'picture').
 *
 * The OSPE format: a scenario line, one or more images (an ECG, a film, a CTG,
 * a report, an instrument, a clinical photo), then questions answered one at a
 * time in the app. Key notes, exam tips and the marking checklist live in the
 * shared Key notes / Checklist tabs, so they reuse the existing editors.
 *
 * Every image is an ordinary slot (`pic:1`, `pic:q2`), so uploading happens in
 * the Images tab like any other station. `kind` decides whether it may ever be
 * AI-generated: 'real' (diagnostics, clinical photos) never; 'drawn'
 * (instruments, diagrams, procedure steps) may be.
 */

const EMPTY = { stem: '', images: [], questions: [] };

function nextSlot(used, prefix) {
  for (let i = 1; i < 200; i++) {
    const key = `${prefix}${i}`;
    if (!used.has(key)) return key;
  }
  return `${prefix}${Date.now()}`;
}

function KindToggle({ value, onChange }) {
  return (
    <div className="osce-typetoggle" title="A real image is uploaded only — never generated">
      {[['real', 'Real image'], ['drawn', 'Drawn']].map(([key, label]) => (
        <button key={key} type="button" className={(value || 'real') === key ? 'is-on' : ''}
                onClick={() => onChange(key)}>{label}</button>
      ))}
    </div>
  );
}

function CreditFields({ slot, credits, onChange }) {
  const c = credits?.[slot] || {};
  const set = (field, v) => {
    const next = { ...(credits || {}) };
    const merged = { ...c, [field]: v };
    if (!merged.source && !merged.author && !merged.licence && !merged.url) delete next[slot];
    else next[slot] = merged;
    onChange(next);
  };
  return (
    <div className="osce-credit">
      <span className="osce-hint osce-hint--muted">Credit (shown under the image for open-licence pictures)</span>
      <div className="osce-newcase-row">
        <input className="osce-input" placeholder="Source, e.g. Wikimedia Commons"
               value={c.source || ''} onChange={(e) => set('source', e.target.value)} />
        <input className="osce-input" placeholder="Author" value={c.author || ''}
               onChange={(e) => set('author', e.target.value)} />
        <input className="osce-input" placeholder="Licence, e.g. CC BY-SA 4.0" value={c.licence || ''}
               onChange={(e) => set('licence', e.target.value)} />
      </div>
      <input className="osce-input osce-input--full" placeholder="Link to the original (https://…)"
             value={c.url || ''} onChange={(e) => set('url', e.target.value)} />
    </div>
  );
}

export function PictureEditor({ doc, patchDoc }) {
  const pic = { ...EMPTY, ...(doc.picture || {}) };
  const credits = doc.credits || {};
  const setPic = (changes) => patchDoc({ picture: { ...pic, ...changes } });
  const setCredits = (next) => patchDoc({ credits: next });

  const usedSlots = new Set([
    ...pic.images.map((i) => i.media),
    ...pic.questions.map((q) => q.media).filter(Boolean),
  ]);

  const patchImage = (i, changes) =>
    setPic({ images: pic.images.map((img, j) => (j === i ? { ...img, ...changes } : img)) });
  const patchQuestion = (i, changes) =>
    setPic({ questions: pic.questions.map((q, j) => (j === i ? { ...q, ...changes } : q)) });

  const totalMarks = pic.questions.reduce((n, q) => n + (Number(q.marks) || 0), 0);

  return (
    <div className="osce-list">
      <div className="osce-card">
        <h4 className="osce-subhead">Scenario (stem)</h4>
        <textarea className="osce-input osce-input--full" rows={3}
                  placeholder="e.g. A 68-year-old man has had palpitations and breathlessness for 2 days. His ECG is shown."
                  value={pic.stem} onChange={(e) => setPic({ stem: e.target.value })} />
        <p className="osce-hint osce-hint--muted">
          Shown above the image on every step. Never give the diagnosis away here.
        </p>
      </div>

      <h4 className="osce-subhead">Images ({pic.images.length})</h4>
      {pic.images.map((img, i) => (
        <div key={img.media || i} className="osce-card">
          <div className="osce-card-head">
            <b>Picture {i + 1}</b>
            <KindToggle value={img.kind} onChange={(kind) => patchImage(i, { kind })} />
            <button type="button" className="osce-btn-danger" onClick={() => {
              const next = { ...credits }; delete next[img.media];
              patchDoc({ picture: { ...pic, images: pic.images.filter((_, j) => j !== i) }, credits: next });
            }}>Remove</button>
          </div>
          <input className="osce-input osce-input--full" placeholder="Caption (optional, never the diagnosis) e.g. 12-lead ECG"
                 value={img.caption || ''} onChange={(e) => patchImage(i, { caption: e.target.value })} />
          {(img.kind || 'real') === 'real' ? (
            <p className="osce-hint">Real image — upload it in the Images tab. Never AI-generated.</p>
          ) : null}
          <CreditFields slot={img.media} credits={credits} onChange={setCredits} />
          <code className="osce-slot-file">slot: {img.media}</code>
        </div>
      ))}
      <button type="button" className="osce-add" onClick={() => setPic({
        images: [...pic.images, { media: nextSlot(usedSlots, 'pic:'), caption: '', kind: 'real' }],
      })}>+ Image</button>

      <h4 className="osce-subhead">
        Questions ({pic.questions.length}{totalMarks ? ` · ${totalMarks} marks` : ''})
      </h4>
      <p className="osce-hint osce-hint--muted">
        The app shows one question per step, in this order, and hides the answer until the student taps it.
      </p>
      {pic.questions.map((q, i) => (
        <div key={i} className="osce-card">
          <div className="osce-card-head">
            <b>Q{i + 1}</b>
            <input className="osce-input osce-input--title" placeholder="Question, e.g. Write 2 abnormalities in this ECG."
                   value={q.q} onChange={(e) => patchQuestion(i, { q: e.target.value })} />
            <input className="osce-input osce-input--marks" type="number" min="0" placeholder="Marks"
                   value={q.marks ?? ''} onChange={(e) => patchQuestion(i, { marks: e.target.value === '' ? undefined : Number(e.target.value) })} />
            <button type="button" disabled={i === 0} title="Move up" onClick={() => {
              const next = [...pic.questions]; [next[i - 1], next[i]] = [next[i], next[i - 1]]; setPic({ questions: next });
            }}>↑</button>
            <button type="button" className="osce-btn-danger" onClick={() => {
              const next = { ...credits }; if (q.media) delete next[q.media];
              patchDoc({ picture: { ...pic, questions: pic.questions.filter((_, j) => j !== i) }, credits: next });
            }}>Remove</button>
          </div>
          <textarea className="osce-input osce-input--full" rows={2} placeholder="Model answer"
                    value={q.a} onChange={(e) => patchQuestion(i, { a: e.target.value })} />
          <span className="osce-hint osce-hint--muted">Marking points — what earns the marks</span>
          {(q.points || []).map((pt, k) => (
            <div key={k} className="osce-textrow">
              <input className="osce-input" value={pt} placeholder="e.g. Irregularly irregular rhythm"
                     onChange={(e) => patchQuestion(i, { points: q.points.map((x, z) => (z === k ? e.target.value : x)) })} />
              <button type="button" className="osce-btn-danger"
                      onClick={() => patchQuestion(i, { points: q.points.filter((_, z) => z !== k) })}>×</button>
            </div>
          ))}
          <button type="button" className="osce-add osce-add--sm"
                  onClick={() => patchQuestion(i, { points: [...(q.points || []), ''] })}>+ Marking point</button>

          {q.media ? (
            <div className="osce-qimage">
              <div className="osce-card-head">
                <span className="osce-hint">Own image for this question</span>
                <KindToggle value={q.kind} onChange={(kind) => patchQuestion(i, { kind })} />
                <button type="button" className="osce-btn-danger" onClick={() => {
                  const next = { ...credits }; delete next[q.media];
                  patchDoc({
                    picture: { ...pic, questions: pic.questions.map((x, j) => (j === i ? { ...x, media: null, kind: undefined } : x)) },
                    credits: next,
                  });
                }}>Remove image</button>
              </div>
              <CreditFields slot={q.media} credits={credits} onChange={setCredits} />
              <code className="osce-slot-file">slot: {q.media}</code>
            </div>
          ) : (
            <button type="button" className="osce-add osce-add--sm"
                    onClick={() => patchQuestion(i, { media: nextSlot(usedSlots, 'pic:q'), kind: 'real' })}>
              + Image for this question only (e.g. a second film)
            </button>
          )}
        </div>
      ))}
      <button type="button" className="osce-add" onClick={() => setPic({
        questions: [...pic.questions, { q: '', a: '', points: [] }],
      })}>+ Question</button>
    </div>
  );
}

export default PictureEditor;
