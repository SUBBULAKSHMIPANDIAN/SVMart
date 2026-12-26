import { analyzeReview } from './analyzeReview.js';

function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = '';
  let quoted = false;
  for (let index = 0; index < text.length; index += 1) {
    const character = text[index];
    if (character === '"' && quoted && text[index + 1] === '"') {
      cell += '"';
      index += 1;
    } else if (character === '"') {
      quoted = !quoted;
    } else if (!quoted && character === ',') {
      row.push(cell.trim());
      cell = '';
    } else if (!quoted && (character === '\n' || character === '\r')) {
      if (character === '\r' && text[index + 1] === '\n') index += 1;
      row.push(cell.trim());
      if (row.some(Boolean)) rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += character;
    }
  }
  row.push(cell.trim());
  if (row.some(Boolean)) rows.push(row);
  return rows;
}

function normalizeLabel(value) {
  const label = String(value || '').trim().toLowerCase();
  if (['fake', 'spam', 'suspicious', 'fraudulent', 'high risk', '1'].includes(label)) return 'fake';
  if (['genuine', 'real', 'authentic', 'legitimate', 'likely genuine', '0'].includes(label)) return 'genuine';
  return null;
}

function parseBoolean(value) {
  return ['true', 'yes', '1', 'verified'].includes(String(value || '').trim().toLowerCase());
}

function hashText(value) {
  let hash = 2166136261;
  for (const character of value) {
    hash ^= character.charCodeAt(0);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function binaryMetrics(items, predicted) {
  const tp = items.filter((item, index) => item.label === 'fake' && predicted[index]).length;
  const fp = items.filter((item, index) => item.label === 'genuine' && predicted[index]).length;
  const tn = items.filter((item, index) => item.label === 'genuine' && !predicted[index]).length;
  const fn = items.filter((item, index) => item.label === 'fake' && !predicted[index]).length;
  const precision = tp + fp ? tp / (tp + fp) : 0;
  const recall = tp + fn ? tp / (tp + fn) : 0;
  return {
    tp, fp, tn, fn,
    accuracy: items.length ? (tp + tn) / items.length : 0,
    precision,
    recall,
    f1: precision + recall ? (2 * precision * recall) / (precision + recall) : 0,
  };
}

export function evaluateCsvDataset(csvText) {
  if (csvText.length > 10 * 1024 * 1024) throw new Error('CSV file must be 10 MB or smaller.');
  const [headerRow, ...rows] = parseCsv(csvText);
  if (!headerRow || rows.length === 0) throw new Error('The CSV file is empty or has no data rows.');
  const headers = headerRow.map((header) => header.toLowerCase().replace(/[^a-z0-9]/g, ''));
  const column = (...aliases) => headers.findIndex((header) => aliases.includes(header));
  const textColumn = column('reviewtext', 'review', 'text', 'comment');
  const labelColumn = column('label', 'groundtruth', 'isfake', 'class');
  if (textColumn < 0 || labelColumn < 0) {
    throw new Error('CSV needs a reviewText (or review/text) column and a label column.');
  }
  const ratingColumn = column('rating', 'stars');
  const verifiedColumn = column('verifiedpurchase', 'verified');
  const ageColumn = column('accountagedays', 'accountage');
  const cadenceColumn = column('reviewslast24h', 'reviewsperday', 'dailyreviews');

  const labelled = rows.map((cells, index) => ({
    reviewText: cells[textColumn] || '',
    label: normalizeLabel(cells[labelColumn]),
    rating: ratingColumn >= 0 ? Number(cells[ratingColumn]) || 3 : 3,
    verifiedPurchase: verifiedColumn >= 0 ? parseBoolean(cells[verifiedColumn]) : false,
    accountAgeDays: ageColumn >= 0 ? Number(cells[ageColumn]) || 0 : 0,
    reviewsLast24h: cadenceColumn >= 0 ? Number(cells[cadenceColumn]) || 0 : 0,
    sourceIndex: index,
  })).filter((item) => item.reviewText && item.label);

  const classCounts = {
    fake: labelled.filter((item) => item.label === 'fake').length,
    genuine: labelled.filter((item) => item.label === 'genuine').length,
  };
  if (labelled.length < 10 || classCounts.fake < 2 || classCounts.genuine < 2) {
    throw new Error('Use at least 10 labelled reviews, including at least 2 fake and 2 genuine examples.');
  }

  const testSet = [];
  for (const label of ['fake', 'genuine']) {
    const group = labelled.filter((item) => item.label === label)
      .sort((a, b) => hashText(`${a.reviewText}:${a.sourceIndex}`) - hashText(`${b.reviewText}:${b.sourceIndex}`));
    const testCount = Math.max(1, Math.floor(group.length * 0.2));
    testSet.push(...group.slice(0, testCount));
  }
  testSet.sort((a, b) => a.sourceIndex - b.sourceIndex);
  const predictions = testSet.map((item) => analyzeReview(item).riskScore >= 56);
  const metrics = binaryMetrics(testSet, predictions);
  const majorityIsFake = classCounts.fake >= classCounts.genuine;
  const baselinePredictions = testSet.map(() => majorityIsFake);
  const baseline = binaryMetrics(testSet, baselinePredictions);

  return {
    sourceRows: rows.length,
    usableRows: labelled.length,
    ignoredRows: rows.length - labelled.length,
    nonTestRows: labelled.length - testSet.length,
    testRows: testSet.length,
    classCounts,
    metrics,
    baseline,
    testPredictions: testSet.map((item, index) => ({
      label: item.label,
      prediction: predictions[index] ? 'fake' : 'genuine',
      riskScore: analyzeReview(item).riskScore,
      reviewText: item.reviewText,
    })),
    split: 'Deterministic stratified 80/20 holdout by label',
    threshold: 'Fake flagged when risk score ≥ 56 (Low trust band)',
  };
}

