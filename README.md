# Your Bookmark

**English** · [Tiếng Việt](README.vi.md)

An extension for **Microsoft Edge** and **Google Chrome** that turns every tab group into a paper bookmark sticking out of the right edge of your screen, like the flags poking out of a book. Hover to see the tabs, clip a whole group away when you don't need it, and pick up exactly where you left off.

![Your Bookmark](docs/screenshot-en.png)

The interface follows your browser language: Vietnamese browsers see Vietnamese, everyone else sees English.

## Features
- **Bookmark strip** on the right edge: shows the group's first letter, and its full name on hover.
- **Peek at the tabs** in a group by hovering; click to pin the card open. Every button has a **tooltip**.
- **Read**: open one group, collapse the others, and jump to the tab you were reading.
- **Clip**: put a whole group away, close its tabs, and remember your reading position in each tab. Groups with 10 or more tabs ask first.
- **Continue**: reopen the group with the same name and color, scrolled back to where you were.
- **Ungroup**: remove the group but **keep all its tabs**. You never lose tabs.
- **Delete**: permanently remove a clipped group.
- **8-second Undo** after every Clip, Ungroup and Delete.
- **Shelf page**: all your clipped groups in one place (right-click the extension icon, then "Open Shelf").
- **3-step guide** shown once, on first install.
- **Group loose tabs**, **rename** and **recolor** right from the strip.
- Two-way sync with the browser's own tab groups.
- Follows light/dark mode, hides itself in fullscreen video.

## Install (about 1 minute)
1. Open **Releases** in the right column of this page, pick the latest one, and download **Your-Bookmark-vX.X.zip** under **Assets**.
2. Unzip it into a **permanent** folder, e.g. `Documents/Extensions/your-bookmark`. Don't delete or move this folder after installing.
3. Open `edge://extensions` (Edge) or `chrome://extensions` (Chrome).
4. Turn on **Developer mode**.
5. Click **Load unpacked** and choose the unzipped folder (the one containing `manifest.json`).
6. Press **F5** on your open tabs so the strip appears.

Your browser may remind you that you're using an extension in developer mode. That's normal for extensions installed outside the store.

**Common pitfalls**
- Don't double-click the zip to "install" it: the browser only accepts the **unzipped folder**.
- In Releases, download **Your-Bookmark-vX.X.zip** under Assets, not "Source code (zip)".
- *"Manifest file is missing"*: you picked the outer folder. Choose the folder that shows `manifest.json` right away (unzipping sometimes creates a nested folder).

## Update to a new version
1. Download the new version and unzip it **over** the old folder.
2. In `edge://extensions`, click **Reload (↻)** on Your Bookmark.
3. Press **F5** on your open tabs.

Your clipped groups are kept.

## How to use
| Action | Result |
|---|---|
| Hover the strip | Bookmarks slide out and show group names |
| Hover a bookmark | The tab list card appears |
| Click a bookmark | Pins the card. Click × or outside to close |
| **Clip** | Puts the group away and closes its tabs. It becomes a faded bookmark |
| **Continue** (on a faded bookmark) | Reopens the whole group, scrolled to where you were |
| **Ungroup** | Removes the group, tabs stay open (a clipped group reopens as loose tabs) |
| **Delete** (red, clipped groups only) | Removes it for good. You have 8 seconds to Undo |
| Double-click a group name | Rename |
| Click the bookmark icon on the card | Change color |
| **Alt+B** or click the extension icon | Show/hide the strip |
| Right-click the extension icon | "Open Shelf", "Show the guide again" |

**Oops?** Right after Clip, Ungroup or Delete, an **Undo** button appears at the bottom of the screen for 8 seconds. Clipped groups always stay as faded bookmarks and on the Shelf page.

## Privacy
Full details in [PRIVACY.md](PRIVACY.md).

- All data (your clipped groups, and the pages you've visited so it can remember your reading position) is **stored only on your computer**. Nothing is sent anywhere or synced to other devices.
- The extension asks to read all websites only to show the strip and remember your scroll position.

## Known issues
| ID | Description | Workaround |
|---|---|---|
| BUG-06 | Sleeping tabs (Edge's Sleeping tabs) may not remember the reading position when clipped. Not yet confirmed | Open that tab once before clipping |
| Limitation | The strip doesn't appear on browser pages (`edge://`, `chrome://`, new tab page, extension store) | Browsers block all extensions there |

Found another bug? Open an **Issue** on this GitHub page with a screenshot.

## Versions
| Version | Changes |
|---|---|
| 2.4.0 | English interface, language follows the browser (Vietnamese name: Kẹp Sách Tab). Fixed the guide showing "null" on step 1 |
| 2.3.3 | New icon, Chrome Web Store prep |
| 2.3.2 | After tester feedback: "Remove" is now **Ungroup, keep tabs**; new **Delete** with Undo; Undo for Clip and Ungroup; confirm when clipping 10+ tabs; **Shelf** page; first-run guide; tooltips on every button; right-click menu on the icon; fixed double-click Clip |
| 2.2.0 | Fixed lost groups on overlapping actions, strip survives updates, Continue no longer stops halfway |
| 2.1.0 | Remembers the reading tab across browser restarts, auto-hides in fullscreen |
| 2.0.0 | Floating bookmark strip on the right edge |
