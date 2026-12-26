# READ ME FIRST: put thekineticloom.com live

About 45 minutes, once. No Terminal needed: just GitHub's website and the Cloudflare dashboard, on your Mac in Chrome.
After this, you change words, photos and videos at **thekineticloom.com/admin** and press **Publish**.

> ### ⚠️ Don't break what's live
> - Do **not** touch `team.thekineticloom.com`, the Worker **studio**, or the repo **studio**.
> - Do **not** add or delete any DNS record named **team**.
> - This website uses **no Firebase**. Leave Firebase alone.
> - The website gets its **own** repo (`website`) and its **own** Cloudflare project (`tkl-website`). These don't collide with anything you already run.

**Cost: ₹0 a month.** Hosting is free. Storage for photos and videos (Cloudflare R2) is free up to 10 GB, but Cloudflare asks for a card once when you turn it on. You're only charged above the free limit, and the editor shows how much you've used.

---

## Step 1. Unzip
Double-click **tkl-website-upload.zip**. You get a folder called **tkl-website**.

## Step 2. Put the files on GitHub (10 min)
1. Go to **github.com** (signed in as `thekineticloom`), click **+** at the top right, then **New repository**.
2. **Repository name:** `website`. Choose **Public** (it's fine: there are no passwords in these files). **Don't** tick "Add a README". Click **Create repository**.
3. On the next page, click the link **uploading an existing file**.
4. In Finder, **open** the `tkl-website` folder. Press **⌘A** to select everything inside, then drag it all onto the GitHub page.
5. Wait until the list finishes. Check that names show folders in front, like `src/main.tsx`, `functions/api/content.ts` and `public/media/videos/hero.mp4`.
   You should see **package.json** with nothing in front of it. That means it's at the top level, which is correct.
6. Scroll down and click **Commit changes**.

## Step 3. Turn on free storage (R2) (5 min)
1. **dash.cloudflare.com** → left menu **R2 Object Storage** → **Purchase R2 Plan / Get started** → add the card → confirm. The free tier is included.
2. Click **Create bucket**, set **Name** to `tkl-media` (exactly), leave the rest, then **Create bucket**.

## Step 4. Create the website project (10 min)
1. Cloudflare → **Workers & Pages** → **Create**. At the bottom, click **"Looking to deploy Pages? Get started"**, then **Import an existing Git repository**.
2. Choose GitHub account **thekineticloom**. If **website** isn't in the list, click **Configure GitHub App**, tick **website** (leave **studio** as it is), and save.
3. Select **website**, then **Begin setup**:
   - **Project name:** `tkl-website`
   - **Production branch:** `main`
   - **Framework preset:** `React (Vite)`
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
4. Click **Save and Deploy**. Wait about 1–2 minutes until it says **Success**.
5. Click the `tkl-website.pages.dev` link. The site is live there already.

## Step 5. Set your editor password (3 min)
1. **Workers & Pages → tkl-website → Settings → Variables and Secrets → Add**.
2. **Type: Secret**. **Variable name:** `ADMIN_PASSWORD`. **Value:** a strong password only the partners know, 14+ characters. Save.
3. **Add** again, **Type: Secret**, **Variable name:** `SESSION_SECRET`, **Value:** any long random typing (40+ characters). You'll never need it again. Save.
4. Go to **Deployments**, then on the top deployment click **⋯** → **Retry deployment**. Wait for **Success**.

## Step 6. Connect thekineticloom.com (5 min)
1. **tkl-website → Custom domains → Set up a custom domain** → type `thekineticloom.com` → **Continue** → **Activate domain**.
2. Do it again for `www.thekineticloom.com`.
3. If Cloudflare says *"already has externally managed DNS records"*: go to **thekineticloom.com → DNS → Records**, delete **only** the record whose Name is exactly `thekineticloom.com` (or `www`), then retry. **Never touch `team`.**
4. Wait a few minutes. **https://thekineticloom.com** works, with the padlock added automatically.

## Step 7. Fast video address (3 min, recommended)
This makes videos stream straight from Cloudflare's network. They stay free and are faster.
1. **R2 → tkl-media → Settings → Custom Domains → Add** → `media.thekineticloom.com` → **Continue / Connect domain**.
2. On GitHub, open the **website** repo → click **wrangler.toml** → click the ✏️ pencil.
3. Change the line `MEDIA_PUBLIC_BASE = ""` to `MEDIA_PUBLIC_BASE = "https://media.thekineticloom.com"`.
4. Click **Commit changes**. Cloudflare redeploys by itself; check **Deployments** for **Success**.

## Step 8. Try the editor
1. Open **thekineticloom.com/admin** and log in with your `ADMIN_PASSWORD`.
2. **Left:** pick a section. **Middle:** edit. **Right:** live preview (Mobile / Tablet / Desktop).
3. **Photos and videos:** click **Change**, then **Upload** (or drag a file in). For videos, a still "poster" image is made automatically.
4. Press **Publish**, then reload the website. Your change is live.
5. **Lists** (slides, gallery pieces, packages, case studies, steps, reviews): **+ Add item**, ↑ ↓ to reorder, ⧉ to copy, ✕ to remove.
   - **New gallery piece:** Gallery → Pieces → + Add item → upload a short silent loop as the Preview. Add the full film (MP4, up to 95 MB, keeps its sound) and the tile opens a player.
   - **WhatsApp:** Site & contact details → WhatsApp number. The WhatsApp buttons appear by themselves.
6. **Inbox:** contact-form messages. **Versions & backup:** undo a publish (Load an old version, then Publish).

## Step 9. Optional extras
- **Get form messages by email:** go to **web3forms.com**, enter `thekineticloom@gmail.com`, and copy the key they email you. Then **/admin → Site & contact details → Web3Forms access key** → paste → **Publish**.
- **Slow down password guessing:** Cloudflare → **thekineticloom.com → Security → WAF → Rate limiting rules → Create rule**: URI Path *equals* `/api/admin/login`, 5 requests per 1 minute, then **Block**. The free plan includes one rule; skip this if you've already used it.
- **Client portal later:** in /admin → Site & contact details, set **Client portal link** to `https://portal.thekineticloom.com`. A "Client login" button then appears in the footer.

## Step 10. Test
On **iPhone Safari** and **Mac Chrome**, in light and dark (the ☀️/🌙 button), check: Home, Menu (top left), the Gallery page, the swipe carousel on *What We Do*, and send yourself a test message on *Contact*.

---

## Making videos light (do this before uploading)
Use **HandBrake** (free: handbrake.fr):
- **Preset:** Web → *Creator 1080p30*, or "Fast 1080p30"
- **Summary tab:** Format **MP4**, tick **Web Optimized**
- **Dimensions:** width **1280–1920**
- **Video tab:** Encoder **H.264**, Framerate **30**, Constant, Quality **RF 24–26**
- **Audio tab:** remove all tracks (backgrounds are always silent)
- Trim to **6–15 seconds**, cut where the start and end frames match, so the loop is seamless.
- **Aim for 2–8 MB per video.** The upload limit is 95 MB, but big files start slowly on phones.
- iPhone **.MOV** files: always convert to MP4 first. Chrome can't play iPhone HEVC video.

Photos: about **2000 px wide**, JPG, **under 500 KB**.

## Changing the code later
Re-upload the changed files to the **website** repo (Add file → Upload files). Cloudflare redeploys automatically.
Your edits from /admin live in storage, so code updates never wipe them.

## If something's off
| Problem | Fix |
|---|---|
| /admin says "Admin is not set up yet" | Step 5, then Retry deployment |
| Deployment failed | Deployments → open it → screenshot the log and send it to me |
| Domain not working yet | Wait up to an hour. Check Custom domains shows **Active** |
| Video shows only a still image on iPhone | Low Power Mode pauses autoplay. That's normal, and the poster image shows instead |
| Want to undo a publish | /admin → Versions & backup → Load → Publish |
