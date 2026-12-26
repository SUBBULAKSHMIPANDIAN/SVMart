# Verity — Review Integrity Lab

**Project title:** *Multi-Factor Fake Review Detection System Using RAG With Explainable Trust Levels*

Verity is a research prototype for inspecting product reviews through four visible signals: language pattern, reviewer integrity, posting cadence, and rating alignment. It returns a weighted risk score, a trust level, and a template-generated explanation that refers to snippets retrieved from a small local evidence library.

## Current implementation

- React dashboard with Overview, Review Analyzer, Review Corpus, and Methodology views.
- Interactive review analysis in the browser and an Express endpoint at `POST /api/detector/analyze`.
- Four weighted factors (35%, 25%, 20%, 20%) produce a 0–100 risk score. Trust levels are `High trust` (72–100 trust), `Review needed` (45–71), and `Low trust` (0–44).
- A BM25 retriever ranks six curated evidence notes using term frequency, inverse document frequency, and document-length normalization. The interface shows the top retrieved passages and their relevance scores.
- An Evaluation Lab accepts a labelled CSV, creates a deterministic stratified 80/20 holdout, and reports accuracy, precision, recall, F1, a confusion matrix, a majority-class baseline, and misclassified examples. Evaluation runs in the browser; CSV contents are not uploaded.
- The Express analyzer saves each run, factor breakdown, and retrieved evidence to MongoDB collection `review_analysis_runs`; `GET /api/detector/history` returns recent runs.
- Six synthetic examples for demonstrating the interface. Their labels and chart are illustrative; they are not an evaluation dataset.

The current analyzer is an **explainable heuristic baseline**, not a trained classifier. BM25 is sparse lexical retrieval, not embedding-based vector search, and explanations use templates rather than a language model. No metrics are bundled or claimed; the Evaluation Lab computes them only when a labelled dataset is supplied.

## Run locally

1. Install the frontend dependencies with `npm install`.
2. Start the frontend with `npm run dev` and open the Vite URL shown in the terminal.
3. The analyzer works in browser demo mode without the Express API. To use the API endpoint, install server dependencies with `npm --prefix server install`, set `MONGO_URI=mongodb://127.0.0.1:27017/verity_review_integrity` in `server/.env` when a local MongoDB service is available, then run `npm --prefix server run dev` in another terminal. For Atlas, use the URI generated for your own cluster instead. Vite proxies `/api` requests to `http://127.0.0.1:5000`.

If the endpoint is unavailable, the analyzer falls back to the same local baseline and marks the result source in the UI.

## Active project structure

```text
src/
  App.jsx
  main.jsx
  RootApp.jsx
  features/
    review-integrity/
      ReviewIntegrityApp.jsx
      components/
        Icon.jsx
      data/
        demoReviews.js
      lib/
        analyzeReview.js
      styles.css
  legacy/
    ShopShell.jsx
    ShopApp.jsx
server/
  agent/
    reviewTrustAnalyzer.js
  routes/
    detector.js
  index.js
```

The earlier electrical-shop implementation is preserved under its existing `src/components`, `src/pages`, product data, and shopping routes. Its prior router and Clerk entry point are archived in `src/legacy/ShopApp.jsx` and `src/legacy/ShopMain.jsx`. The normal Vite entry is now Verity.

## Customer shop and product catalog

The customer storefront is available at `/shop`; browse the full Amazon-style catalog at `/shop/products`. It loads the product list and departments from the Express API backed by MongoDB, then provides search, department, rating, price, stock, and sort controls with paginated product cards. Open a product card for its MongoDB-backed detail page; customers can continue to the existing cart and order flow. Admins can manage products at `/shop/admin/products` after signing in.

The current catalog seed file is `server/products.json`. After editing that file, sync products and their categories into MongoDB with:

```powershell
npm.cmd --prefix server run seed:catalog
```

The seed operation updates matching product records and adds new ones. The customer page reads the database first; it can use the JSON catalog if the database is unavailable. Admin product changes use the API and MongoDB.

## Suggested final-year research steps

1. Select and document a suitable review dataset, its license, label definitions, and known limitations.
2. Add a reproducible preprocessing and split pipeline; keep the test split separate from tuning.
3. Compare a simple baseline with the multi-factor model and report precision, recall, F1, confusion matrix, and representative errors.
4. Compare BM25 with a versioned embedding retrieval index and cite retrieved passages in grounded explanations.
5. Test calibration, subgroup behavior, and false-positive cases; keep human review in the decision loop.
