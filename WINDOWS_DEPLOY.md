# Windows Server (8GB RAM) Production Self-Hosting Guide

This guide sets up your Rentmojo website + Firebase integration on your own Windows Server RDP (8GB RAM) for 24/7 operation on ports 80/443 with automatic SSL and one-click updates.

---

## 1. Build & Production Configuration (`.env`)

1. Copy `.env.example` to `.env` in your project folder (e.g., `C:\apps\rentmojo\.env`):
   ```powershell
   Copy-Item .env.example .env
   ```
2. Update `.env` with your production values (your `firebase-applet-config.json` already contains your Firebase defaults, and `.env` lets you override any setting cleanly):
   ```ini
   NODE_ENV=production
   PORT=3000
   HOST=127.0.0.1
   APP_URL=https://yourdomain.com
   ALLOWED_ORIGINS=https://yourdomain.com,https://www.yourdomain.com

   # Optional overrides (already pre-wired from firebase-applet-config.json):
   VITE_FIREBASE_PROJECT_ID=possible-link-c0z9n
   VITE_FIREBASE_FIRESTORE_DATABASE_ID=ai-studio-remixrentm0j0sma-7d527c09-6869-4f66-a766-a6c1fd80a545
   ```
3. Build the production frontend bundle (`dist/`) and start the Express server (`server.ts`):
   ```powershell
   npm install
   npm run build
   ```

---

## 2. Windows Server Setup (Node.js + PM2 + Auto-Boot + Caddy SSL)

Run **PowerShell as Administrator** on your Windows Server:

```powershell
# A. Install Node.js 22 LTS + Git + Caddy (Reverse Proxy with Free Auto-SSL)
winget install -e --id OpenJS.NodeJS.LTS
winget install -e --id Git.Git
winget install -e --id CaddyServer.Caddy

# Re-open PowerShell after install so PATH updates take effect!
```

```powershell
# B. Install PM2 + Windows Startup Hook (keeps Node running 24/7 & on reboot)
npm install -g pm2 pm2-windows-startup
pm2-startup install

# C. Start Rentmojo with 8GB-RAM-safe PM2 config & save process list
cd C:\apps\rentmojo
npm install
npm run build
pm2 start ecosystem.config.cjs --env production
pm2 save
```

```powershell
# D. Run Caddy Reverse Proxy + Automatic Free SSL (Ports 80 & 443 -> 127.0.0.1:3000)
# First edit C:\apps\rentmojo\Caddyfile and replace yourdomain.com with your domain!
# Then register Caddy as a Windows Service using NSSM or sc.exe:
winget install -e --id NSSM.NSSM
nssm install CaddyServer "C:\Program Files\Caddy\caddy.exe" "run --config C:\apps\rentmojo\Caddyfile --adapter caddyfile"
nssm set CaddyServer AppDirectory "C:\apps\rentmojo"
nssm start CaddyServer
```
*(If `caddy.exe` is in `C:\Users\Administrator\AppData\Local\Microsoft\WinGet\Links\caddy.exe`, verify with `(Get-Command caddy).Source` and pass that exact path to `nssm install CaddyServer`.)*

---

## 3. Firebase Console Production Checklist

Open [Firebase Console](https://console.firebase.google.com/project/possible-link-c0z9n/authentication/settings):

1. **Authorized Domains** (*Authentication → Settings → Authorized domains → Add domain*):
   - Add `yourdomain.com`
   - Add `www.yourdomain.com`
   - If testing directly by server IP before DNS is ready, add your Windows Server Public IP too.
2. **Browser API Key Restrictions** (*Google Cloud Console → APIs & Services → Credentials*):
   - If you enabled HTTP referrer restrictions on your Firebase Web API Key, add:
     - `https://yourdomain.com/*`
     - `https://www.yourdomain.com/*`
3. **Firestore Database & Rules**:
   - Your project uses the named Firestore database `ai-studio-remixrentm0j0sma-7d527c09-6869-4f66-a766-a6c1fd80a545`. Keep `firebase-applet-config.json` intact alongside your build.
   - Review `firestore.rules` and deploy via Firebase CLI (`npx firebase-tools deploy --only firestore:rules`) whenever you customize rules.

---

## 4. Windows Firewall PowerShell Commands (Ports 80 & 443)

Run in **PowerShell as Administrator**:

```powershell
New-NetFirewallRule -DisplayName "Rentmojo HTTP (Port 80)" -Direction Inbound -Protocol TCP -LocalPort 80 -Action Allow -Profile Any
New-NetFirewallRule -DisplayName "Rentmojo HTTPS (Port 443)" -Direction Inbound -Protocol TCP -LocalPort 443 -Action Allow -Profile Any
```
*(Keep port `3000` private/closed in Windows Firewall so public traffic enters only through Caddy HTTPS on 80/443. Remember to also allow TCP 80 and 443 in your VPS/Cloud provider security group if applicable.)*

---

## 5. One-Click Start & Update Scripts

- Double-click **`start.bat`** to build (if needed) and start Rentmojo via PM2.
- Double-click **`deploy.bat`** whenever you update files or push to Git—it automatically runs `git pull`, `npm install`, `npm run build`, reloads PM2 (`ecosystem.config.cjs`), and checks `http://127.0.0.1:3000/api/health`.
