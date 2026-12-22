# Setup on your Windows PC

## 1. Install

Click **Start**, type `PowerShell`, open it, paste this line and press Enter:

```powershell
irm https://raw.githubusercontent.com/harshavardhangowda525-spec/Instagram-automation/claude/sweet-goodall-i50tuc/install.ps1 | iex
```

It installs what is missing (Node.js, Git, Claude Code), downloads the agent and the voice, and asks you for three things:

1. **A Telegram bot token.** In Telegram, open **@BotFather**, send `/newbot`, pick a name, and paste the token into the PowerShell window. Never share the token or paste it in a chat.
2. **A message to your bot**, so it knows which account is yours. It answers nobody else.
3. **Your Claude sign-in**, in the browser, if you aren't signed in already.

When it finishes, the agent is running in its own window. If a step stops, fix what it says and paste the same line again. It carries on from there.

## 2. Use it

Send your bot `/make website` or `/make orbit` to get a reel now. After that it makes reels by itself every day at 08:00.

The PC must be on and awake. If it was off at 08:00, the agent makes that day's reels when it starts. To start it by hand, open the `Instagram-automation` folder in your user folder and double-click **start-agent.cmd**.

| In Telegram | What happens |
|---|---|
| **Approve** | You get the caption to copy. Save the video, post it, press **Posted** |
| **Remake** | A different version, up to 2 times |
| Reply to the video with text | Remakes it with your change |
| **Drop** | Deletes it from the plan |
| `/status`, `/pause`, `/resume` | See, stop or restart everything |

Change the times and the daily mix in the `.env` file, then restart the window.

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
