# Five-minute classroom demo — Around Thee Table

**Before class (10 min):**
1. On your laptop, open a terminal in the project folder and run `npm start`.
2. In the browser, open http://localhost:8000/#/home and click **Find food → Use offline demo data** once. That caches the offline fallback.
3. Zoom the browser to 125% for the projector. Keep a second tab open on http://localhost:8000/#/find?demo=1 as your backup.
4. If Wi-Fi works, do one live search for `90808` to warm up.

---

### 0:00–0:40 · The problem (Home page)
> "Free food help exists, but it's scattered across dozens of directories, phone lines, and PDFs, and it's hard to tell what's actually free, what has rules, and what's out of date. Around Thee Table's mission is on the screen: **making free food as easy to find as a restaurant.**"

Point to the *Kinds of help* tiles: five free-food types plus three programs with eligibility rules (blue edge).

### 0:40–1:50 · Live search (Find food)
Type **90808** (LBCC's Liberal Arts Campus ZIP) → **Find food nearby**.
> "These are real records from a public directory published by Feed America under a Creative Commons license. Every card shows its source, the publisher's verification status, and its date. A green badge means *the publisher* says it's verified. We say that plainly, because we didn't verify it ourselves."

Open **Advanced filters** → check **Publisher-verified only** → set **2 mi**. The count drops.
Switch **Program** to **School meals** and point at the eligibility note. Switch back to **Free food**.

*If the network fails:* click **Load offline snapshot** in the error message. The yellow banner explains it's dated real data.

### 1:50–2:50 · Generative AI section: Smart search
Go to **Smart search** and click the example **"groceries in 90808 open saturday with a phone number."**
> "This looks like an AI chatbot, but it's intentionally *not* one. It's a deterministic keyword parser. The table shows exactly what it understood: ZIP, food type, day, has phone. Then it filters real records. For people looking for food, a hallucinated address could mean a wasted bus trip, so I used AI to *build* the app, not to *generate the answers*."

Try **comida caliente cerca de 90804** to show Spanish input.

### 2:50–3:40 · College students
Open **College students**.
> "LBCC students: the **Viking Vault** is our free campus pantry, at LAC B-103 and TTC GG-Cafeteria. It's open to enrolled students, and no appointment is needed. I read LBCC's own pages and found that they list different hours, so the app says that and links to the official page instead of guessing."

Mention the monthly mobile pantry and CalFresh help (basicneeds@lbcc.edu).

### 3:40–4:20 · Plan, save, export
On a result card, click **♡ Save** and **+ Add to plan**. Open **My plan** → set the day to Saturday and add a note → **Export PDF** and open the downloaded file.
Switch the language menu to **Español** for a few seconds, then back.
> "Everything you save stays in your own browser. There are no accounts and no tracking."

### 4:20–5:00 · Responsible AI and what's next
Open **About** (scroll to *Responsible AI practices*), then **Progress**.
> "All 17 features in this release passed automated and browser tests. The tracker separates what's tested from what's planned, like a Spanish review by a fluent speaker, a weekly link checker, and user testing with students. The code is open source on GitHub."

Close: **"Making free food as easy to find as a restaurant. Thank you."**

---

**Backup lines if asked:**
- *Is the data live?* Searches are live. Inventory and hours are not, which is why every card says to call ahead.
- *Did AI write it?* AI coding assistants helped write and test the code under my direction and review. No listing is AI-generated.
- *Why not use an LLM for search?* Predictability, cost ($0), privacy, and no hallucinated resources.
