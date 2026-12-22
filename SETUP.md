# Setup on your Windows PC

Parts 1 to 3 get you a reel on Telegram every day. Part 4 is only needed when you want the agent to post for you.

## 1. Install (once)

1. Install **Node.js 22 LTS** (22.18 or newer) from https://nodejs.org and **Git** from https://git-scm.com
2. Install Claude Code. Open PowerShell and run:

```powershell
irm https://claude.ai/install.ps1 | iex
```

3. Close PowerShell, open it again, and sign in with your Claude plan:

```powershell
claude
```

4. Type `/exit`, then download the agent:

```powershell
git clone -b claude/sweet-goodall-i50tuc https://github.com/harshavardhangowda525-spec/Instagram-automation.git
```

```powershell
cd Instagram-automation
```

```powershell
npm install
```

## 2. Connect Telegram

1. In Telegram, open **@BotFather**, send `/newbot`, and pick a name. It gives you a token.
2. Create your settings file and open it:

```powershell
copy .env.example .env
```

```powershell
notepad .env
```

3. Paste the token after `TELEGRAM_BOT_TOKEN=` and save. Never share this file or paste the token in a chat.
4. Run this, then send your new bot any message:

```powershell
npm run telegram-id
```

5. It prints a line such as `TELEGRAM_OWNER_ID=12345`. Put that number in `.env` and save.
6. Check everything:

```powershell
npm run check
```

## 3. Start it

Double-click **start-agent.cmd** and leave the window open. In Telegram, send your bot `/make website` to get your first reel.

To start it with Windows: press `Win + R`, type `shell:startup`, press Enter, and put a shortcut to `start-agent.cmd` in that folder.

The PC must be on and awake. If it was off at 08:00, the agent makes that day's reels when it starts.

| In Telegram | What happens |
|---|---|
| **Approve** | You get the caption to copy. Save the video, post it, press **Posted** |
| **Remake** | A different version, up to 2 times |
| Reply to the video with text | Remakes it with your change |
| **Drop** | Deletes it from the plan |
| `/status`, `/pause`, `/resume` | See, stop or restart everything |

Change the times and the daily mix in `.env`, then restart the window.

## 4. Let it post for you (optional)

You need an Instagram **Business** account linked to a Facebook Page, and a Meta app. Meta changes these screens, so names may differ slightly.

1. Instagram app: **Settings → Account type and tools → Switch to professional account → Business**.
2. On your Facebook Page: **Settings → Linked accounts → Instagram → Connect**.
3. At https://developers.facebook.com/apps create a **Business** app. Add **Instagram** and choose **API setup with Facebook login**.
4. In **Tools → Graph API Explorer**, pick the app and a user token with: `instagram_basic`, `instagram_content_publish`, `instagram_manage_insights`, `pages_show_list`, `pages_read_engagement`, `business_management`.
5. Extend the token in the **Access Token Tool**. It lasts about 60 days, then you repeat steps 4 and 5.
6. In the Explorer, run `me/accounts?fields=instagram_business_account` to get your account ID.
7. In `.env`, fill in `INSTAGRAM_ACCESS_TOKEN` and `INSTAGRAM_BUSINESS_ID`, set `PUBLISHING=on`, then run `npm run check`.

Turn off any other tool that posts to this account first, such as the Jarvis autopilot.
