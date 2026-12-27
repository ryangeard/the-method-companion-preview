# The Method companion preview

The static app lives under `site/`. The production school portal remains the source for named assignments, student submissions and feedback. The companion opens those pages on The Method domain. Keep account tokens and school data on that domain.

## Local preview

Use Node 22 or 24. Run `npm install` and `npm test` from the repository root. For an interactive trial, use two terminals.

```sh
COMPANION_ORIGIN=http://localhost:8124 PORT=8787 node api/server.mjs
```

```sh
python3 -m http.server 8124 --directory site
```

Visit http://localhost:8124/ in two independent tabs. Start a trial under PE Lab, then enter the code in the other tab. Use only invented results. Verify review, corrections, station changes, CSV and closing. On a phone, check speaker volume, cue timing and interruptions before any supervised test. The timer reports the scheduled pace. The runner confirms which shuttle was actually completed.

## Deployment and storage

Deploy the static site and trial API separately. The static service publishes only `site/`. Bump the cache version in `site/sw.js` with every release. This cache holds a fixed list of public assets only. Open once online before offline use. Common Room PDFs, account links and trials need connectivity. Keep `site/sheets.js` in sync with the website's public Common Room catalogue.

The API is a single Node process with no database. Run `node api/test.mjs` before deploying `node api/server.mjs`. The default allowed origin is the companion preview. Each participant sees their own submitted results. The session creator can manage entries and export a CSV. Trial access is scoped to the tab and ends after two hours at most. Ending or restarting the service discards all scores. Do not use trial sessions for real school records.

HHD case and data examples are ungraded previews for Liana to review. PE test content is for Ryan to review. Personal activity, dates, drafts and cards use the current browser and can be visible to anyone using it. Scanned pages stay on the device until the user chooses to upload a PDF through the portal.
