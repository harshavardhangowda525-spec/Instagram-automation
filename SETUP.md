# Setup on your Windows PC

## 1. Install

Click **Start**, type `PowerShell`, open it, paste this line and press Enter:

```powershell
irm https://raw.githubusercontent.com/harshavardhangowda525-spec/Instagram-automation/claude/sweet-goodall-i50tuc/install.ps1 | iex
```

It installs what is missing (Node.js, Git, Claude Code), then downloads the agent and the voice. If you aren't signed in to Claude, your browser opens so you can sign in. It also asks whether to start the agent whenever you sign in to Windows.

When it finishes, the agent runs in its own window and your page opens: http://localhost:4600. If a step stops, fix what it says and paste the same line again.

## 2. Use it

Press **Make a website reel** or **Make an Orbit reel** on the page to get one now. After that it makes reels by itself every day at **17:00**. You can change the time under **The week**.

When a reel is ready, Windows shows a notification, and a window opens that plays the reel and asks if it should be posted.

The page shows what the agent is doing right now, with the Jarvis cursor working on that step. When a reel is ready, it plays and asks for your answer.

| Button | What happens |
|---|---|
| **Approve and post** | Posts it on Instagram, once Instagram is connected (part 3) |
| **Approve** | Before Instagram is connected. You get **Save video** and **Copy caption**, post it yourself, then press **I have posted it** |
| **Edit caption** | Changes the text that goes with the reel |
| **Remake** or **Ask for a change** | A new version, up to 2 times |
| **Drop** | It is not posted |
| **Pause** | Stops making and posting until you press **Resume** |

The bar at the bottom opens your reels, results, the week, the Orbit launch, what it learned, and health. A number the agent doesn't have says so.

The page only opens on this PC. The PC must be on and awake. If it was off at that time, the agent makes that day's reels when it starts. To start it by hand, open the `Instagram-automation` folder in your user folder and double-click **start-agent.cmd**.

Change the daily mix in the `.env` file, then restart the window.

**Want reels on your phone too?** Telegram is optional. Open PowerShell in the `Instagram-automation` folder, run `npm.cmd run telegram`, and restart the agent.

## 3. Let it post for you

You log in once. There are no keys to make.

1. Instagram app: **Settings → Account type and tools → Switch to professional account**. Choose **Business** or **Creator**.
2. Make a free account at https://buffer.com and add your Instagram to it.
3. On your page (http://localhost:4600), press **Connect Instagram**, then **Connect with Buffer**, then **Allow**.

**It posts by itself.** At 17:00 the agent starts making 10 reels. Each one that scores 8 or more gets its own time, spread from 9 in the morning to 9 at night, and is given to Buffer. Buffer posts it at that time, even if the PC is off. The PC must stay on while reels are being made.

To be asked first, open **Instagram** on the page and press **Ask me first**. **Pause** also takes scheduled reels back from Buffer. After 3 failures in a row it stops by itself and tells you.

**Trial reels** are on. **Approve as a trial** shows the reel to people who don't follow you. If it does well in the first 72 hours, Instagram shares it with your followers by itself. Instagram decides, and does not offer trials to every account. **Post to everyone** skips the trial. You can turn trials off under **Instagram**.

**It learns from results.** Once a day the agent reads the numbers for each reel. Three days after a reel goes live it is compared with your others, and Claude writes down what worked, what lagged and what to do next. The writer follows that. Two reels in three build on your best one, and one tests something new. See it under **Goal and learning**. Your targets are `GOAL_FOLLOWERS` and `GOAL_VIEWS` in `.env`.

**Cohorts** opens the page that compares groups of reels at the same age: by week, kind of story, opening scene, posting time or what they promote. The first bars appear 1 to 2 days after your first reel goes live. Results are read once a day, so keep the agent running or start it every day.

Under **The week** you can choose how many reels to make a day, up to 25. Buffer's free plan has enough requests for about 11 a day. If your Claude plan runs out, the agent waits and carries on later.

Your Buffer login is saved only on this PC, in `.env.buffer`. To stop, press **Disconnect** on the page.

Turn off any other tool that posts to this account first, such as the Jarvis autopilot.

## 4. Without Buffer (only if you want to)

This posts straight to Instagram with your own keys. It is more work.

You need an Instagram **Business** account linked to a Facebook Page, and a Meta app. Meta changes these screens, so names may differ slightly.

1. Instagram app: **Settings → Account type and tools → Switch to professional account → Business**.
2. On your Facebook Page: **Settings → Linked accounts → Instagram → Connect**.
3. At https://developers.facebook.com/apps create a **Business** app. Add **Instagram** and choose **API setup with Facebook login**.
4. In **Tools → Graph API Explorer**, pick the app and a user token with: `instagram_basic`, `instagram_content_publish`, `instagram_manage_insights`, `pages_show_list`, `pages_read_engagement`, `business_management`.
5. Extend the token in the **Access Token Tool**. It lasts about 60 days, then you repeat steps 4 and 5.
6. Close the agent window. Open PowerShell in the `Instagram-automation` folder and run `npm.cmd run instagram`. Paste the token there, never in a chat, and pick your account.
7. Start the agent again. The button now says **Approve and post**. Each reel is still posted only after you press it.

Turn off any other tool that posts to this account first, such as the Jarvis autopilot.
