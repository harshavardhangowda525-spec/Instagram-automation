# Setup on your Windows PC

## 1. Install

Click **Start**, type `PowerShell`, open it, paste this line and press Enter:

```powershell
irm https://raw.githubusercontent.com/harshavardhangowda525-spec/Instagram-automation/claude/sweet-goodall-i50tuc/install.ps1 | iex
```

It installs what is missing (Node.js, Git, Claude Code), then downloads the agent and the voice. If you aren't signed in to Claude, your browser opens so you can sign in. It also asks whether to start the agent whenever you sign in to Windows.

When it finishes, the agent runs in its own window and your page opens: http://localhost:4600. If a step stops, fix what it says and paste the same line again.

## 2. Use it

Press **Make a website reel** or **Make an Orbit reel** on the page to get one now. After that it makes reels by itself every day at 08:00.

| On the page | What happens |
|---|---|
| **Approve** | You get **Save video** and **Copy caption**. Post it on Instagram, then press **I have posted it** |
| **Remake** | A different version, up to 2 times |
| **Remake with this change** | Remakes it with the change you typed |
| **Drop** | Deletes it from the plan |
| **Pause** | Stops making and posting until you press **Resume** |

The page only opens on this PC. The PC must be on and awake. If it was off at 08:00, the agent makes that day's reels when it starts. To start it by hand, open the `Instagram-automation` folder in your user folder and double-click **start-agent.cmd**.

Change the times and the daily mix in the `.env` file, then restart the window.

**Want reels on your phone too?** Telegram is optional. Open PowerShell in the `Instagram-automation` folder, run `npm.cmd run telegram`, and restart the agent.

## 3. Let it post for you (optional)

You need an Instagram **Business** account linked to a Facebook Page, and a Meta app. Meta changes these screens, so names may differ slightly.

1. Instagram app: **Settings → Account type and tools → Switch to professional account → Business**.
2. On your Facebook Page: **Settings → Linked accounts → Instagram → Connect**.
3. At https://developers.facebook.com/apps create a **Business** app. Add **Instagram** and choose **API setup with Facebook login**.
4. In **Tools → Graph API Explorer**, pick the app and a user token with: `instagram_basic`, `instagram_content_publish`, `instagram_manage_insights`, `pages_show_list`, `pages_read_engagement`, `business_management`.
5. Extend the token in the **Access Token Tool**. It lasts about 60 days, then you repeat steps 4 and 5.
6. In the Explorer, run `me/accounts?fields=instagram_business_account` to get your account ID.
7. In `.env`, fill in `INSTAGRAM_ACCESS_TOKEN` and `INSTAGRAM_BUSINESS_ID`, set `PUBLISHING=on`, then run `npm.cmd run check` in that folder.

Turn off any other tool that posts to this account first, such as the Jarvis autopilot.
