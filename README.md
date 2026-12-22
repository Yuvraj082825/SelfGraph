# SelfGraph

Use Node 22.12+ and npm. Run `npm ci`, then `npm run dev`. Run `npm test` for the calculation tests and `npm run build` for the static site in dist. With Vite running on port 5173 and Chromium at /usr/bin/chromium, run `node smoke.mjs` to exercise the UI in a temporary browser context.

Choose **Log day** to begin. Use the wake date for the whole day, including that evening's ratings. Enter estimated sleep onset and waking time in local clock time. Earlier wake times imply crossing midnight. Adjust for daylight saving manually. Save again in the evening to finish the same entry. Blank fields are excluded from averages.

**Experiments** compares self-reported outcomes by sleep range or by positive versus zero activity. The overview highlights a leading sleep range only when at least two ranges have three paired observations each and there is a unique leader among those ranges. This is exploratory and cannot determine a medical sleep requirement.

Data stays in localStorage for this browser and site address. Use Settings to download or restore a JSON backup. Restoring replaces existing records. Keep backups private.
