import { useMemo, useState } from 'react';
import Icon from './components/Icon.jsx';
import { demoReviews, sampleReviewInputs } from './data/demoReviews.js';
import { analyzeReview } from './lib/analyzeReview.js';
import { evaluateCsvDataset } from './lib/evaluateDataset.js';
import './styles.css';

const navigation = [
  { id: 'overview', label: 'Overview', icon: 'grid' },
  { id: 'analyzer', label: 'Review analyzer', icon: 'scan' },
  { id: 'corpus', label: 'Review corpus', icon: 'database' },
  { id: 'evaluation', label: 'Evaluation lab', icon: 'activity' },
  { id: 'method', label: 'Methodology', icon: 'book' },
];

const pageTitles = {
  overview: ['Workspace overview', 'A clear view of review integrity signals.'],
  analyzer: ['Review analyzer', 'Inspect a review through four explainable signals.'],
  corpus: ['Review corpus', 'Explore the small, synthetic examples used in this prototype.'],
  evaluation: ['Evaluation lab', 'Measure the baseline against a labelled holdout set.'],
  method: ['Methodology', 'See how signals, evidence, and trust levels fit together.'],
};

function Brand() {
  return <div className="brand-lockup"><div className="brand-mark"><Icon name="shield" size={21} /></div><div><div className="brand-name">verity<span>.</span></div><div className="brand-caption">REVIEW INTEGRITY LAB</div></div></div>;
}

function Sidebar({ active, onNavigate }) {
  return <aside className="app-sidebar">
    <Brand />
    <div className="sidebar-section-label">WORKSPACE</div>
    <nav className="side-nav" aria-label="Primary navigation">
      {navigation.map((item) => <button key={item.id} className={`nav-item ${active === item.id ? 'is-active' : ''}`} onClick={() => onNavigate(item.id)}>
        <Icon name={item.icon} size={18} /><span>{item.label}</span>{active === item.id && <span className="nav-active-dot" />}
      </button>)}
    </nav>
    <div className="sidebar-spacer" />
    <div className="sidebar-note">
      <div className="sidebar-note-icon"><Icon name="spark" size={17} /></div>
      <div className="sidebar-note-title">Research prototype</div>
      <div className="sidebar-note-copy">A transparent baseline for your final year project.</div>
      <button onClick={() => onNavigate('method')} className="sidebar-note-link">View methodology <Icon name="arrow" size={14} /></button>
    </div>
    <div className="sidebar-profile"><div className="profile-avatar">RL</div><div className="profile-copy"><strong>Review Lab</strong><span>Student workspace</span></div><span className="profile-menu">···</span></div>
  </aside>;
}

function Topbar({ active, onNavigate }) {
  const [searchOpen, setSearchOpen] = useState(false);
  const title = pageTitles[active]?.[0] || 'Workspace';
  return <header className="topbar">
    <div className="topbar-heading"><div className="topbar-kicker">VERITY / <span>WORKSPACE</span></div><div className="topbar-title">{title}</div></div>
    <div className="topbar-actions">
      <button className={`topbar-search ${searchOpen ? 'search-open' : ''}`} onClick={() => setSearchOpen((open) => !open)} aria-label="Search workspace"><Icon name="search" size={17} /><span>{searchOpen ? 'Search is a visual demo' : 'Quick search'}</span><kbd>⌘ K</kbd></button>
      <a className="customer-shop-link" href="/shop"><Icon name="upRight" size={15} /><span>Customer shop</span></a>
      <span className="topbar-divider" />
      <span className="mode-pill"><span />DEMO MODE</span>
      <button className="icon-button notification-button" aria-label="Notifications"><Icon name="bell" size={18} /><i /></button>
      <button className="topbar-avatar" onClick={() => onNavigate('method')} aria-label="Open methodology">RL</button>
    </div>
  </header>;
}

function PageIntro({ eyebrow, title, copy, children }) {
  return <div className="page-intro"><div><div className="eyebrow"><span />{eyebrow}</div><h1>{title}</h1><p>{copy}</p></div><div className="intro-actions">{children}</div></div>;
}

function MetricCard({ label, value, detail, icon, tone = 'blue' }) {
  return <article className="metric-card"><div className={`metric-icon tone-${tone}`}><Icon name={icon} size={18} /></div><div className="metric-label">{label}</div><div className="metric-value">{value}</div><div className="metric-detail">{detail}</div></article>;
}

function PerformanceChart() {
  const precision = [68, 73, 77, 79, 84, 88, 91];
  const recall = [57, 62, 67, 71, 73, 79, 82];
  const points = (values) => values.map((value, index) => `${34 + index * 72},${176 - value * 1.45}`).join(' ');
  return <div className="chart-wrap">
    <div className="chart-legend"><span><i className="legend-precision" />Precision</span><span><i className="legend-recall" />Recall</span><span className="chart-demo-tag">Illustrative demo</span></div>
    <svg className="performance-chart" viewBox="0 0 520 210" role="img" aria-label="Illustrative precision and recall trend chart using synthetic values">
      {[40, 80, 120, 160].map((y) => <g key={y}><line x1="34" x2="492" y1={y} y2={y} className="chart-grid" /><text x="7" y={y + 4} className="chart-tick">{Math.round((176 - y) / 1.45)}%</text></g>)}
      <polyline points={points(precision)} className="chart-line precision-line" />
      <polyline points={points(recall)} className="chart-line recall-line" />
      {precision.map((value, index) => <circle key={`p${index}`} cx={34 + index * 72} cy={176 - value * 1.45} r="3.5" className="chart-point precision-point" />)}
      {recall.map((value, index) => <circle key={`r${index}`} cx={34 + index * 72} cy={176 - value * 1.45} r="3.5" className="chart-point recall-point" />)}
      {['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7'].map((label, index) => <text key={label} x={34 + index * 72} y="198" textAnchor="middle" className="chart-tick">{label}</text>)}
    </svg>
    <div className="chart-footnote"><Icon name="alert" size={14} /> Example trend only. No labeled evaluation set is connected yet.</div>
  </div>;
}

function TrustDistribution() {
  const high = demoReviews.filter((review) => review.label === 'Likely genuine').length;
  const review = demoReviews.filter((item) => item.label === 'Needs review').length;
  const risk = demoReviews.filter((item) => item.label === 'High risk').length;
  const total = demoReviews.length || 1;
  return <div className="distribution-content"><div className="donut-wrap"><div className="donut-chart" style={{ '--high': `${high / total * 100}%`, '--review': `${review / total * 100}%` }}><div><strong>{total}</strong><span>samples</span></div></div></div><div className="distribution-legend"><div><span className="dist-dot high-dot" /><span>Likely genuine</span><strong>{high}</strong></div><div><span className="dist-dot review-dot" /><span>Needs review</span><strong>{review}</strong></div><div><span className="dist-dot risk-dot" /><span>High risk</span><strong>{risk}</strong></div><small>Labels are illustrative and manually assigned.</small></div></div>;
}

function ReviewTable({ reviews, onInspect, compact = false }) {
  return <div className={`review-table-wrap ${compact ? 'is-compact' : ''}`}><table className="review-table"><thead><tr><th>REVIEW</th><th>PRODUCT</th><th>RATING</th><th>STATUS</th><th /></tr></thead><tbody>
    {reviews.map((review) => <tr key={review.id}>
      <td><div className="review-id-cell"><div className={`review-status-mark ${review.label === 'High risk' ? 'mark-risk' : review.label === 'Needs review' ? 'mark-review' : 'mark-good'}`}><Icon name={review.label === 'Likely genuine' ? 'check' : review.label === 'High risk' ? 'alert' : 'clock'} size={14} /></div><div><strong>{review.id}</strong><span>{review.date}</span></div></div></td>
      <td className="product-cell">{review.product}</td>
      <td><span className="table-rating"><span>★</span> {review.rating}.0</span></td>
      <td><span className={`status-pill ${review.label === 'High risk' ? 'status-risk' : review.label === 'Needs review' ? 'status-review' : 'status-good'}`}><i />{review.label}</span></td>
      <td><button className="table-action" onClick={() => onInspect(review)} aria-label={`Inspect ${review.id}`}><Icon name="upRight" size={16} /></button></td>
    </tr>)}
  </tbody></table></div>;
}

function Overview({ onNavigate, onInspect }) {
  const flagged = demoReviews.filter((review) => review.label !== 'Likely genuine').length;
  return <>
    <PageIntro eyebrow="SIGNAL MONITOR · 01" title="Trust the signal. See the evidence." copy="A review integrity workbench that combines behavioral, linguistic, temporal, and rating signals into an explainable trust assessment.">
      <button className="button button-primary" onClick={() => onNavigate('analyzer')}><Icon name="scan" size={17} /> Analyze a review</button>
      <button className="button button-quiet" onClick={() => onNavigate('method')}><Icon name="book" size={16} /> Method</button>
    </PageIntro>
    <div className="prototype-banner"><div className="prototype-banner-icon"><Icon name="spark" size={17} /></div><div><strong>Research prototype · sample workspace</strong><span>Review examples and charts below are synthetic. Evaluation metrics are intentionally marked pending until a labeled dataset is added.</span></div><button onClick={() => onNavigate('method')}>How this works <Icon name="arrow" size={14} /></button></div>
    <section className="metrics-grid" aria-label="Workspace snapshot">
      <MetricCard label="Sample reviews" value={String(demoReviews.length).padStart(2, '0')} detail="Curated synthetic examples" icon="database" tone="blue" />
      <MetricCard label="Raised for review" value={String(flagged).padStart(2, '0')} detail="Based on demo labels" icon="alert" tone="amber" />
      <MetricCard label="Signals combined" value="04" detail="Weighted, visible factors" icon="activity" tone="green" />
      <MetricCard label="Model evaluation" value="Pending" detail="Awaiting labeled dataset" icon="target" tone="violet" />
    </section>
    <section className="overview-grid">
      <article className="panel performance-panel"><div className="panel-heading"><div><div className="panel-eyebrow">MODEL READINESS</div><h2>Evaluation snapshot</h2><p>Precision and recall need a labeled test split.</p></div><span className="pending-chip"><i />Awaiting data</span></div><PerformanceChart /></article>
      <article className="panel distribution-panel"><div className="panel-heading"><div><div className="panel-eyebrow">TRUST OUTCOMES</div><h2>Demo set distribution</h2><p>Six examples · manually labeled for UI review</p></div><button className="panel-more" onClick={() => onNavigate('corpus')}>Explore <Icon name="arrow" size={14} /></button></div><TrustDistribution /></article>
      <article className="panel recent-panel"><div className="panel-heading"><div><div className="panel-eyebrow">INCOMING SIGNALS</div><h2>Recent sample reviews</h2></div><button className="panel-more" onClick={() => onNavigate('corpus')}>View corpus <Icon name="arrow" size={14} /></button></div><ReviewTable reviews={demoReviews.slice(0, 4)} onInspect={onInspect} compact /></article>
      <article className="panel signal-panel"><div className="panel-heading"><div><div className="panel-eyebrow">DETECTION PIPELINE</div><h2>Four-factor assessment</h2><p>Each factor contributes to the final risk score.</p></div></div><div className="signal-list">
        {[['language', 'Language pattern', 'Repetition · promotional phrasing', '35%', 'blue'], ['activity', 'Reviewer integrity', 'Purchase status · account age', '25%', 'green'], ['clock', 'Posting cadence', 'Account review volume · 24h', '20%', 'amber'], ['target', 'Rating alignment', 'Star score · narrative sentiment', '20%', 'violet']].map(([icon, name, caption, weight, tone], index) => <div className="signal-row" key={name}><span className={`signal-icon signal-${tone}`}><Icon name={icon} size={16} /></span><div className="signal-copy"><strong>{name}</strong><span>{caption}</span></div><span className="signal-weight">{weight}</span><span className="signal-index">0{index + 1}</span></div>)}
      </div><button className="signal-footer-link" onClick={() => onNavigate('method')}>Review scoring and thresholds <Icon name="arrow" size={14} /></button></article>
    </section>
    <footer className="page-footer"><span>VERITY · MULTI-FACTOR FAKE REVIEW DETECTION SYSTEM</span><span>RAG WITH EXPLAINABLE TRUST LEVELS <i /> STUDENT RESEARCH PROTOTYPE</span></footer>
  </>;
}

function TrustGauge({ analysis }) {
  const levelClass = analysis.level === 'High trust' ? 'gauge-high' : analysis.level === 'Low trust' ? 'gauge-risk' : 'gauge-review';
  return <div className={`trust-result ${levelClass}`}><div className="trust-result-top"><div><div className="panel-eyebrow">EXPLAINABLE TRUST LEVEL</div><h2>{analysis.level}</h2></div><div className="trust-number"><strong>{analysis.trustScore}</strong><span>/100</span></div></div><div className="trust-meter"><span style={{ width: `${analysis.trustScore}%` }} /></div><div className="trust-meter-labels"><span>Higher risk</span><span>Higher trust</span></div><p>{analysis.summary}</p><div className="risk-score-note"><span>Combined risk score</span><strong>{analysis.riskScore}<small> / 100</small></strong></div></div>;
}

function Analyzer({ initialReview, onNavigate }) {
  const [form, setForm] = useState(initialReview || sampleReviewInputs.coordinated);
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [source, setSource] = useState('');
  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));
  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);
    const localResult = analyzeReview(form);
    try {
      const response = await fetch('/api/detector/analyze', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
      if (!response.ok) throw new Error('Analysis API unavailable');
      const result = await response.json();
      setAnalysis(result);
      setSource(result.savedToDatabase ? 'Saved to local MongoDB' : 'API baseline · database unavailable');
    } catch {
      setAnalysis(localResult); setSource('Browser baseline · API not connected');
    } finally { setLoading(false); }
  };
  const loadSample = (sample) => { setForm(sampleReviewInputs[sample]); setAnalysis(null); };
  return <>
    <PageIntro eyebrow="REVIEW WORKBENCH · 02" title="Inspect a review, factor by factor." copy="Enter review content and context. The prototype returns a weighted risk score, trust level, and retrieved evidence snippets."><button className="button button-quiet" onClick={() => onNavigate('method')}><Icon name="book" size={16} /> Scoring guide</button></PageIntro>
    <div className="analyzer-layout"><section className="panel analyzer-form-panel"><div className="analyzer-section-heading"><div><div className="panel-eyebrow">INPUT REVIEW</div><h2>Review and context</h2><p>More context helps make the signal explanation clearer.</p></div><span className="step-count">01 <span>/ 02</span></span></div>
      <div className="sample-switcher"><span>LOAD EXAMPLE</span><button className="sample-button sample-risk" onClick={() => loadSample('coordinated')}><i />Coordinated pattern</button><button className="sample-button" onClick={() => loadSample('balanced')}><i />Balanced buyer</button></div>
      <form onSubmit={submit}>
        <label className="form-label" htmlFor="review-text">Review text <span>required</span></label>
        <div className="textarea-shell"><textarea id="review-text" value={form.reviewText} onChange={(event) => update('reviewText', event.target.value)} placeholder="Paste the review text to inspect…" rows="6" required minLength={8} /><div className="textarea-footer"><span><Icon name="quote" size={14} /> Review content is analyzed locally in demo mode</span><span>{form.reviewText.length} chars</span></div></div>
        <div className="form-grid"><label className="form-control"><span className="form-label">Star rating</span><div className="select-shell"><select value={form.rating} onChange={(event) => update('rating', Number(event.target.value))}>{[5, 4, 3, 2, 1].map((rating) => <option key={rating} value={rating}>{rating} {rating === 1 ? 'star' : 'stars'}</option>)}</select><span className="select-star">★</span></div></label>
          <label className="form-control"><span className="form-label">Account age <small>(days)</small></span><input type="number" min="0" max="10000" value={form.accountAgeDays} onChange={(event) => update('accountAgeDays', Number(event.target.value))} /></label>
          <label className="form-control"><span className="form-label">Reviews in last 24h</span><input type="number" min="0" max="1000" value={form.reviewsLast24h} onChange={(event) => update('reviewsLast24h', Number(event.target.value))} /></label>
          <div className="form-control"><span className="form-label">Purchase status</span><button type="button" className={`verified-toggle ${form.verifiedPurchase ? 'toggle-on' : ''}`} onClick={() => update('verifiedPurchase', !form.verifiedPurchase)}><span className="toggle-track"><i /></span><span>{form.verifiedPurchase ? 'Verified purchase' : 'Not verified'}</span><Icon name={form.verifiedPurchase ? 'check' : 'alert'} size={15} /></button></div>
        </div>
        <div className="analyze-submit-row"><div className="privacy-note"><Icon name="shield" size={15} /><span>Demo mode uses a transparent baseline.<br />No trained model is connected.</span></div><button className="button button-primary analyze-button" type="submit" disabled={loading}><Icon name={loading ? 'refresh' : 'scan'} size={17} />{loading ? 'Analyzing signals…' : 'Analyze trust signals'}<Icon name="arrow" size={16} /></button></div>
      </form>
    </section>
    <section className="analyzer-results"><div className="analyzer-section-heading result-heading"><div><div className="panel-eyebrow">ANALYSIS OUTPUT</div><h2>Trust assessment</h2><p>Risk is a screening signal, never a verdict.</p></div><span className="step-count">02 <span>/ 02</span></span></div>
      {analysis ? <><TrustGauge analysis={analysis} /><div className="panel factor-panel"><div className="panel-heading"><div><div className="panel-eyebrow">WEIGHTED SIGNALS</div><h2>Why this score?</h2></div><span className="tiny-label">WEIGHTED RISK CONTRIBUTION</span></div><div className="factor-list">{analysis.factors.map((factor) => <div className="factor-item" key={factor.id}><div className="factor-title-row"><div><strong>{factor.name}</strong><span>{factor.weight}% weight · {(factor.risk * factor.weight / 100).toFixed(1)} risk points</span></div><b className={factor.risk >= 60 ? 'risk-text' : factor.risk >= 30 ? 'review-text' : 'good-text'}>{factor.risk}<small> risk</small></b></div><div className="factor-meter"><span className={factor.risk >= 60 ? 'fill-risk' : factor.risk >= 30 ? 'fill-review' : 'fill-good'} style={{ width: `${factor.risk}%` }} /></div><p>{factor.note}</p></div>)}</div></div>
        <div className="panel evidence-panel"><div className="panel-heading"><div><div className="panel-eyebrow">RETRIEVED CONTEXT</div><h2>Evidence behind the explanation</h2></div><span className="rag-chip"><Icon name="spark" size={13} />LOCAL BM25 RAG</span></div>{analysis.evidence?.length ? <div className="evidence-list">{analysis.evidence.map((item) => <article className="evidence-item" key={item.id}><div className="evidence-id">{item.id}</div><div className="evidence-copy"><strong>{item.title}</strong><p>{item.text}</p></div><span className="relevance-score">{item.relevance}%</span></article>)}</div> : <div className="empty-evidence">No evidence snippets matched this review. The factors are still shown above.</div>}<div className="retrieval-note"><Icon name="alert" size={14} />BM25 sparse retrieval ranks six curated local notes. No external LLM or vector database is connected.</div></div>
        <div className="analysis-source">{analysis.method || 'Explainable baseline'} <span>·</span> {source}</div>
      </> : <div className="empty-result"><div className="empty-result-art"><div className="empty-orbit orbit-one" /><div className="empty-orbit orbit-two" /><div className="empty-center"><Icon name="scan" size={29} /></div><span className="orbit-node node-a" /><span className="orbit-node node-b" /><span className="orbit-node node-c" /></div><h3>Your explanation starts here.</h3><p>Run an analysis to see a trust level, the contribution of each factor, and matched evidence from the local research corpus.</p><div className="empty-result-steps"><span><i>01</i>Submit review</span><span><i>02</i>Score signals</span><span><i>03</i>Inspect evidence</span></div></div>}
    </section></div>
  </>;
}

function Corpus({ onInspect, onMethod }) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('All labels');
  const rows = useMemo(() => demoReviews.filter((item) => (filter === 'All labels' || item.label === filter) && `${item.id} ${item.product} ${item.text}`.toLowerCase().includes(query.toLowerCase())), [query, filter]);
  return <>
    <PageIntro eyebrow="SAMPLE DATA · 03" title="A small corpus with visible context." copy="These synthetic examples help demonstrate the workflow. They are not a benchmark and should not be used to claim model performance."><button className="button button-primary" onClick={() => onInspect(demoReviews[0])}><Icon name="scan" size={17} /> Open analyzer</button></PageIntro>
    <div className="corpus-callout"><span className="callout-mark"><Icon name="alert" size={17} /></span><div><strong>Synthetic teaching examples</strong><p>Six hand-written examples with illustrative labels. Replace these with a documented, consented, and labeled dataset before evaluating the detector.</p></div><span className="synthetic-chip">SYNTHETIC · N=6</span></div>
    <section className="panel corpus-panel"><div className="corpus-toolbar"><div><div className="panel-eyebrow">REVIEW RECORDS</div><h2>{rows.length} examples</h2></div><div className="corpus-controls"><label className="corpus-search"><Icon name="search" size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search review or product" /></label><label className="filter-select"><Icon name="filter" size={15} /><select value={filter} onChange={(event) => setFilter(event.target.value)}><option>All labels</option><option>Likely genuine</option><option>Needs review</option><option>High risk</option></select></label></div></div><ReviewTable reviews={rows} onInspect={onInspect} /><div className="corpus-bottom"><span>Local demo corpus <i /> Synthetic examples for interface demonstration</span><span>Showing {rows.length} of {demoReviews.length} records</span></div></section>
    <div className="corpus-next-grid"><article className="panel corpus-next-card"><span className="next-icon next-blue"><Icon name="database" size={18} /></span><div><div className="panel-eyebrow">DATASET READINESS</div><h3>Prepare a real evaluation split</h3><p>Keep train, validation, and test data separate. Record label definitions and class balance.</p></div><button onClick={onMethod} aria-label="Read methodology"><Icon name="arrow" size={15} /></button></article><article className="panel corpus-next-card"><span className="next-icon next-green"><Icon name="shield" size={18} /></span><div><div className="panel-eyebrow">RESPONSIBLE REVIEW</div><h3>Keep a human in the loop</h3><p>Use the risk score to prioritize inspection, not to automatically remove a review.</p></div><button onClick={onMethod} aria-label="Read methodology"><Icon name="arrow" size={15} /></button></article></div>
  </>;
}

function Methodology() {
  const [expanded, setExpanded] = useState('language');
  const factors = [
    { id: 'language', number: '01', title: 'Language pattern', weight: '35%', detail: 'Looks for repeated phrases, unusually promotional wording, excessive capitalization, and punctuation patterns. A short or enthusiastic review can still be genuine; language remains one signal among several.', inputs: 'Review text · phrase repetition · promotional terms' },
    { id: 'reviewer', number: '02', title: 'Reviewer integrity', weight: '25%', detail: 'Combines purchase verification with account age. Missing verification or a very new account increases uncertainty, but never proves manipulation by itself.', inputs: 'Verified purchase · account age in days' },
    { id: 'temporal', number: '03', title: 'Posting cadence', weight: '20%', detail: 'Checks whether one account is producing an unusually high number of reviews in a short window. A production system would need seller, product, and network level time-series context.', inputs: 'Reviews attributed to account in the last 24 hours' },
    { id: 'alignment', number: '04', title: 'Rating alignment', weight: '20%', detail: 'Compares simple positive and negative language cues with the star rating. Sarcasm, mixed experiences, and multilingual text can fool this baseline.', inputs: 'Star rating · lightweight sentiment cues' },
  ];
  return <>
    <PageIntro eyebrow="SYSTEM DESIGN · 04" title="Explain every signal. Keep uncertainty visible." copy="The current build is a transparent baseline designed to make the project architecture reviewable before a trained classifier is connected." />
    <div className="method-banner"><div className="method-banner-logo"><Icon name="spark" size={20} /></div><div><strong>Prototype status: explainable baseline + evaluation lab</strong><p>Weighted rules and BM25 evidence retrieval power analysis. Import labelled CSV data in Evaluation Lab to measure held-out performance; no trained classifier is connected yet.</p></div><span className="baseline-status"><i />BASELINE ACTIVE</span></div>
    <div className="method-layout"><section className="panel method-factors"><div className="panel-heading"><div><div className="panel-eyebrow">SCORING DESIGN</div><h2>Four factors, one risk score</h2><p>Weighted mean of factor risk values from 0 to 100.</p></div><span className="formula-chip">R = Σ (wᵢ × rᵢ)</span></div><div className="method-factor-list">{factors.map((factor) => <article className={`method-factor ${expanded === factor.id ? 'factor-expanded' : ''}`} key={factor.id}><button className="method-factor-toggle" onClick={() => setExpanded(expanded === factor.id ? '' : factor.id)}><span className="method-factor-number">{factor.number}</span><strong>{factor.title}</strong><div className="method-weight-bar"><i style={{ width: factor.weight }} /></div><b>{factor.weight}</b><span className="method-chevron">{expanded === factor.id ? '−' : '+'}</span></button>{expanded === factor.id && <div className="method-factor-detail"><p>{factor.detail}</p><span>INPUTS · {factor.inputs}</span></div>}</article>)}</div><div className="trust-thresholds"><div className="panel-eyebrow">TRUST LEVEL THRESHOLDS</div><div className="threshold-row"><span className="threshold-color threshold-high" /><span>High trust</span><strong>72–100</strong><small>Signals broadly consistent</small></div><div className="threshold-row"><span className="threshold-color threshold-mid" /><span>Review needed</span><strong>45–71</strong><small>Inspect context and evidence</small></div><div className="threshold-row"><span className="threshold-color threshold-low" /><span>Low trust</span><strong>0–44</strong><small>Elevated risk cues present</small></div></div></section>
      <aside className="method-side"><section className="panel rag-method-card"><div className="rag-method-icon"><Icon name="database" size={19} /></div><div className="panel-eyebrow">RETRIEVAL AUGMENTATION</div><h2>BM25 evidence retrieval</h2><p>Six curated evidence notes are tokenized and ranked using BM25 term frequency, inverse document frequency, and document-length normalization. Top-ranked passages appear beside the score.</p><div className="mini-flow"><span>Review + context</span><Icon name="arrow" size={14} /><span>BM25 ranking</span><Icon name="arrow" size={14} /><span>Evidence panel</span></div><div className="rag-limitation"><Icon name="alert" size={15} /><span>This is transparent sparse retrieval with template synthesis. Embedding search and an external language model are not connected.</span></div></section><section className="panel roadmap-card"><div className="panel-eyebrow">NEXT RESEARCH MILESTONES</div><h2>From baseline to evaluated system</h2><ol><li><span>01</span><div><strong>Document dataset</strong><p>Source, license, label rules, and class balance.</p></div></li><li><span>02</span><div><strong>Train and compare</strong><p>Establish simple baselines and a multi-factor model.</p></div></li><li><span>03</span><div><strong>Evaluate responsibly</strong><p>Use the CSV holdout lab, then report errors and metrics.</p></div></li><li><span>04</span><div><strong>Ground generated output</strong><p>Version the evidence corpus and add cited model output.</p></div></li></ol></section></aside></div>
    <footer className="page-footer"><span>SCORING IS A PRIORITIZATION AID</span><span>HUMAN REVIEW REQUIRED <i /> NO AUTOMATIC FRAUD VERDICT</span></footer>
  </>;
}

function EvaluationLab() {
  const [result, setResult] = useState(null);
  const [fileName, setFileName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleFile = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const nextResult = evaluateCsvDataset(await file.text());
      setResult(nextResult);
      setFileName(file.name);
    } catch (fileError) {
      setError(fileError.message || 'Could not evaluate this CSV file.');
    } finally {
      setLoading(false);
      event.target.value = '';
    }
  };

  const percent = (value) => `${(value * 100).toFixed(1)}%`;
  return <>
    <PageIntro eyebrow="MODEL VALIDATION · 05" title="Evaluate the detector with labelled data." copy="Import a CSV to measure the current explainable baseline on a deterministic, stratified holdout. The file stays in this browser and is not uploaded.">
      <label className="button button-primary evaluation-upload-button"><Icon name="database" size={16} />{loading ? 'Evaluating…' : 'Import labelled CSV'}<input type="file" accept=".csv,text/csv" onChange={handleFile} disabled={loading} /></label>
    </PageIntro>
    <div className="evaluation-callout"><span className="callout-mark"><Icon name="alert" size={17} /></span><div><strong>No performance numbers are invented.</strong><p>Results appear only after you import real labels. This evaluates the current rules-based baseline; it does not train a machine-learning classifier.</p></div><span className="synthetic-chip">LOCAL EVALUATION</span></div>
    <section className="panel evaluation-schema"><div><div className="panel-eyebrow">CSV FORMAT</div><h2>Required columns</h2><p><code>reviewText</code> and <code>label</code> are required. Label values: <code>fake</code>/<code>genuine</code> or <code>1</code>/<code>0</code>.</p><p>Optional signal columns: <code>rating</code>, <code>verifiedPurchase</code>, <code>accountAgeDays</code>, <code>reviewsLast24h</code>.</p></div><pre>{'reviewText,label,rating,verifiedPurchase,accountAgeDays,reviewsLast24h\n"Product stopped working after a week",genuine,1,true,240,1\n"Perfect!!! Best ever, must buy!!!",fake,5,false,2,14'}</pre></section>
    {error && <div className="evaluation-error" role="alert">{error}</div>}
    {result && <>
      <div className="evaluation-result-heading"><div><div className="panel-eyebrow">HELD-OUT RESULTS</div><h2>{fileName}</h2></div><span>{result.usableRows} labelled rows <i /> {result.testRows} test rows</span></div>
      <div className="evaluation-metrics">
        {[['Accuracy', result.metrics.accuracy, 'Overall correct predictions'], ['Precision', result.metrics.precision, 'Fake flags that were correct'], ['Recall', result.metrics.recall, 'Fake labels detected'], ['F1 score', result.metrics.f1, 'Precision/recall balance']].map(([label, value, detail]) => <article className="panel evaluation-metric" key={label}><span>{label}</span><strong>{percent(value)}</strong><small>{detail}</small></article>)}
      </div>
      <div className="evaluation-detail-grid">
        <section className="panel evaluation-confusion"><div className="panel-heading"><div><div className="panel-eyebrow">ERROR ANALYSIS</div><h2>Confusion matrix</h2></div><span className="formula-chip">Positive class: fake</span></div><table><thead><tr><th>Actual ↓ / Predicted →</th><th>Genuine</th><th>Fake</th></tr></thead><tbody><tr><th>Genuine</th><td>{result.metrics.tn} · True negative</td><td>{result.metrics.fp} · False positive</td></tr><tr><th>Fake</th><td>{result.metrics.fn} · False negative</td><td>{result.metrics.tp} · True positive</td></tr></tbody></table><p>Fake is predicted when the risk score is 56 or higher. False positives can incorrectly flag genuine reviews; false negatives can miss fake reviews.</p></section>
        <section className="panel evaluation-compare"><div className="panel-eyebrow">REFERENCE BASELINE</div><h2>Compare with majority class</h2><div className="baseline-row"><span>Current detector</span><strong>{percent(result.metrics.accuracy)} accuracy</strong></div><div className="baseline-row"><span>Majority-class baseline</span><strong>{percent(result.baseline.accuracy)} accuracy</strong></div><div className="baseline-class">Class counts: {result.classCounts.genuine} genuine · {result.classCounts.fake} fake</div></section>
      </div>
      <section className="panel evaluation-protocol"><div className="panel-eyebrow">REPRODUCIBILITY</div><h2>Evaluation protocol</h2><div className="protocol-pills"><span>{result.split}</span><span>{result.threshold}</span><span>{result.ignoredRows} rows ignored</span></div><p>The baseline is fixed and does not learn from the non-test rows. For a research result, keep this test set untouched while tuning and report dataset source, license, label rules, and class balance.</p></section>
      {result.testPredictions.some((item) => item.label !== item.prediction) && <section className="panel evaluation-errors-list"><div className="panel-eyebrow">MISCLASSIFIED TEST EXAMPLES</div><h2>Review the model’s errors</h2>{result.testPredictions.filter((item) => item.label !== item.prediction).slice(0, 8).map((item, index) => <article key={`${index}-${item.reviewText.slice(0, 20)}`}><span className={item.label === 'fake' ? 'error-fn' : 'error-fp'}>{item.label === 'fake' ? 'Missed fake' : 'False alarm'}</span><p>{item.reviewText}</p><small>Actual: {item.label} · Predicted: {item.prediction} · Risk: {item.riskScore}</small></article>)}</section>}
    </>}
  </>;
}

export default function ReviewIntegrityApp() {
  const [active, setActive] = useState('overview');
  const [inspectReview, setInspectReview] = useState(null);
  const navigate = (page) => { setActive(page); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const inspect = (review) => {
    setInspectReview({ reviewText: review.text, rating: review.rating, verifiedPurchase: review.verifiedPurchase, accountAgeDays: review.accountAgeDays, reviewsLast24h: review.reviewsLast24h });
    navigate('analyzer');
  };
  return <div className="verity-app"><Sidebar active={active} onNavigate={navigate} /><div className="app-main"><Topbar active={active} onNavigate={navigate} /><main className="main-stage" key={active}>{active === 'overview' ? <Overview onNavigate={navigate} onInspect={inspect} /> : active === 'analyzer' ? <Analyzer key={inspectReview?.reviewText || 'fresh'} initialReview={inspectReview} onNavigate={navigate} /> : active === 'corpus' ? <Corpus onInspect={inspect} onMethod={() => navigate('method')} /> : active === 'evaluation' ? <EvaluationLab /> : <Methodology />}</main></div><div className="mobile-bottom-nav">{navigation.map((item) => <button key={item.id} className={active === item.id ? 'mobile-active' : ''} onClick={() => navigate(item.id)}><Icon name={item.icon} size={17} /><span>{item.label}</span></button>)}</div></div>;
}
