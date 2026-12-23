/** Puts a finished reel in front of you: a Windows notification, and its own window that plays it and asks. */
import {spawn} from 'node:child_process';
import {existsSync, mkdirSync} from 'node:fs';
import {join, resolve} from 'node:path';

const run = (c: string, a: string[], hide = true) => spawn(c, a, {stdio: 'ignore', detached: true, windowsHide: hide}).on('error', () => undefined).unref();
export const openBrowser = (url: string) => { if (process.platform === 'win32') run('cmd', ['/c', 'start', '', url]); else run(process.platform === 'darwin' ? 'open' : 'xdg-open', [url]); };
/** Edge comes with Windows. Its own profile folder lets the reel play with sound and keeps your browser untouched. */
export const popupArgs = (url: string, profile: string) => [`--app=${url}`, `--user-data-dir=${profile}`, '--autoplay-policy=no-user-gesture-required', '--no-first-run', '--no-default-browser-check', '--window-size=1040,900'];
export const openPopup = (url: string) => {
  const e = process.env, exe = process.platform === 'win32' ? [e['ProgramFiles(x86)'], e.ProgramFiles, e.LOCALAPPDATA].filter((x) => !!x).flatMap((d) => [join(d!, 'Microsoft', 'Edge', 'Application', 'msedge.exe'), join(d!, 'Google', 'Chrome', 'Application', 'chrome.exe')]).find((p) => existsSync(p)) : undefined;
  if (!exe) return openBrowser(url); const profile = resolve('data/window'); mkdirSync(profile, {recursive: true}); run(exe, popupArgs(url, profile), false);
};
const xml = (s: string) => s.replace(/[<>&'"]/g, (c) => `&#${c.charCodeAt(0)};`);
/** The script is passed encoded, so no text can break out of it. */
export const toastScript = (title: string, text: string, url: string) => {
  const doc = Buffer.from(`<toast scenario="reminder" activationType="protocol" launch="${xml(url)}"><visual><binding template="ToastGeneric"><text>${xml(title)}</text><text>${xml(text)}</text></binding></visual><actions><action content="Open" activationType="protocol" arguments="${xml(url)}"/><action content="Later" activationType="system" arguments="dismiss"/></actions></toast>`, 'utf8').toString('base64');
  return `[void][Windows.UI.Notifications.ToastNotificationManager,Windows.UI.Notifications,ContentType=WindowsRuntime];[void][Windows.Data.Xml.Dom.XmlDocument,Windows.Data.Xml.Dom,ContentType=WindowsRuntime];$x=New-Object Windows.Data.Xml.Dom.XmlDocument;$x.LoadXml([Text.Encoding]::UTF8.GetString([Convert]::FromBase64String('${doc}')));[Windows.UI.Notifications.ToastNotificationManager]::CreateToastNotifier('{1AC14E77-02E7-4E5D-B744-2EB1AE5198B7}\\WindowsPowerShell\\v1.0\\powershell.exe').Show([Windows.UI.Notifications.ToastNotification]::new($x))`;
};
/** Stops Windows from going to sleep while reels are being made. It ends by itself if the agent closes. */
export const awakeScript = (pid: number) => `Add-Type -Name P -Namespace W -MemberDefinition '[DllImport("kernel32.dll")] public static extern uint SetThreadExecutionState(uint f);'; [void][W.P]::SetThreadExecutionState([uint32]2147483649); Wait-Process -Id ${pid} -ErrorAction SilentlyContinue`;
let holding: ReturnType<typeof spawn> | null = null;
export const keepAwake = (on: boolean) => { if (process.platform !== 'win32' || on === !!holding) return; if (!on) { holding?.kill(); holding = null; return; } const p = spawn('powershell.exe', ['-NoProfile', '-EncodedCommand', Buffer.from(awakeScript(process.pid), 'utf16le').toString('base64')], {stdio: 'ignore', windowsHide: true}); holding = p; const end = () => { if (holding === p) holding = null; }; p.on('error', end).on('exit', end); };
export const toast = (title: string, text: string, url: string) => { if (process.platform === 'win32') run('powershell.exe', ['-NoProfile', '-NonInteractive', '-EncodedCommand', Buffer.from(toastScript(title, text, url), 'utf16le').toString('base64')]); };
