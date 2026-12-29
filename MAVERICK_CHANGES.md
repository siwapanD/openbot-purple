# Maverick changes

Read this file before you change this fork. It says what differs from OpenBot, and which old names
must stay.

Maverick is a fork of [OpenBot](https://github.com/openbot-hub/openbot). It was called Friday until
2026-12-28. This file describes version 0.95.4 on 2026-12-29. Maverick
0.95.4 is a version of this fork. It has OpenBot 0.95.0 and is not OpenBot 0.95.4.

## Branches

| Branch or tag | Content |
| --- | --- |
| `maverick/v0.95.0` | Current work: OpenBot 0.95.0, the fork features and the Maverick name. Tags `maverick-0.95.0`, `maverick-0.95.1`, `maverick-0.95.3` and `maverick-0.95.4`. `maverick-0.95.1` adds the Tasks board, the shared notes and the team work on the board. `maverick-0.95.3` adds the task details, the Skill Hub, note writing and the phone board. `maverick-0.95.4` stops the zoom of the app from a two-finger pinch. 0.95.2 has no tag. |
| `maverick/rename-0.92.0` | The first rename, on 0.92.0. Its changes are in `maverick/v0.95.0`. |
| `friday/upstream-v0.95.0` | OpenBot 0.95.0 merged into Friday, before the rename. |
| `remaster` | The fork's main line. It is at 0.92.0 on GitHub and does not have the rename. |

Pull requests 3 to 6 are open. They are from before the rename.

A push to `remaster` that changes `.github/workflows/friday-windows.yml` starts a Windows build.
Do not use a `v*.*.*` tag: it starts the OpenBot release workflows. Use `maverick-<version>`.

## Changes

### Name

- The app name is Maverick in the menu bar, windows, notifications, installer, permission requests,
  all languages, mobile app, watch apps, agent instructions and error messages.
- `src/main/index.ts` sets the app name two times. It uses `SAFE_STORAGE_APP_NAME` (`Friday`) before
  Electron is ready, and `PRODUCT_NAME` (`Maverick`) after that. Electron makes the keychain entry
  name from the first one. Do not join them.
- `src/main/password-managers/shared-vault-name.ts` makes new vaults as "Shared with Maverick", and
  still finds "Shared with Friday" and "Shared with OpenBot".
- The setup guide agent is Maverick. The code accepts the old name OpenBot too
  (`src/backend/agent-store.ts`, `src/main/ipc/agent-inputs.ts`).
- The mobile build variables are `MAVERICK_REMASTER_IOS` and `MAVERICK_REMASTER_APK`.

### Icon

The icon is a rocket that flies to the upper right. The source is
`apps/mobile/assets/icons/maverick.svg`. When you change it, make all of these files again:

- `build/maverick-icon.png` and `build/maverick-icon.icns` (macOS)
- `build/icon-production.png`, `build/icon-production-macos-safe-area.png` and
  `build/icon-production.ico` (Linux, Dock, Windows)
- `build/macos/tray/` (menu bar: one color, SVG and two PNG sizes)
- `apps/mobile/assets/icons/maverick.png`, `maverick-adaptive.png` and `maverick-monochrome.png`

The animated robot face in the app (`packages/brand/src/AppLogo.tsx`) and the alternate logo colors
are still from OpenBot.

### Features that OpenBot does not have

- 9Router: account quotas, settings menu, usage and cost rows (`src/backend/agent/nine-router-usage.ts`,
  `src/main/nine-router-settings.ts`, `packages/contracts/src/ipc-nine-router.ts`).
- Reset cards: overview page, order, recommendation, pinning and schedules
  (`src/main/reset-card-schedules.ts`, `packages/ui/src/features/account/reset-card-order.ts`,
  `apps/mobile/src/features/servers/screens/all-reset-cards-screen.tsx`).
- Tasks page (was Threads): a board with Queue, In progress, Awaiting review and Done. Pass archives a
  task, and Revise sends feedback into the same task. It uses the side threads of `agent-tasks-v1`
  (`packages/ui/src/features/tasks/TasksPage.tsx`, `src/renderer/src/features/agent-tasks/tasks-to-review.ts`).
- Team work on the board: a request that several agents of a channel do, or that starts on the board, is
  one card (`src/backend/channel-board.ts`, `packages/ui/src/features/tasks/TeamTasks.tsx`, capability
  `channel-board-v1`). `WorkCard.tsx` and `WorkDetailDialog.tsx` show solo and team work the same way. The
  details come from `src/backend/work-report.ts` (capability `work-report-v1`).
- Shared notes: all agents of a server read and write linked Markdown notes in `~/Friday/Shared/Notes`.
  The Notes tab of the Tasks page shows them with their links and backlinks (`src/backend/shared-notes.ts`,
  `packages/ui/src/features/tasks/SharedNotes.tsx`, capability `shared-notes-v1`). Owners and
  admins can write notes (`shared-notes-write-v1`). The graph is `SharedNotesGraph.tsx`.
- Skill Hub: agents find and use a skill of the local skill library with `find_skills` and `use_skill`
  (`src/main/skill-hub.ts`, `src/main/skill-ranking.ts`, `packages/ui/src/features/tasks/SkillHub.tsx`,
  capability `skill-hub-v1`). It never downloads a skill. The phone app does not show it.
- Phone app: the Tasks board (`apps/mobile/src/features/servers/screens/server-board-screen.tsx`) and the
  shared notes (`apps/mobile/src/features/notes/`). It does not show the task details.
- Long-conversation setting, on desktop and mobile.
- Cmd/Ctrl with + or - does not change the interface size (`src/main/main-window.ts`), because a pinch on a touch
  screen over macOS Screen Sharing changed it many times in a second. Settings, the View menu and Cmd/Ctrl+0 change
  it. In a browser tab, the keys still zoom the page.
- App windows do not zoom with a trackpad pinch (`preventPinchZoom` in `src/backend/pinch-zoom.ts`). OpenBot lets
  them zoom up to 5 times. Browser tabs still zoom.
- Different colors for the 5-hour and weekly usage rings.
- Unsigned Windows installer workflow, and an iOS build with its own bundle ID and team.

## Names that must stay

These names are not mistakes. A change can lose user data or break a connection.

| Keep | Reason |
| --- | --- |
| `run.friday.desktop`, `run.friday.mobile`, `run.friday.remaster` | App identity: updates and permissions |
| `~/Library/Application Support/Friday` | Database, sign-ins and settings |
| `~/Friday` | Agent workspaces |
| Keychain entry "Friday Safe Storage" | Key of the saved secrets |
| `productName: "Friday"` in `package.json` | Electron reads it before the main process starts |
| Old vault names | Existing shared vaults |
| `openbot://`, `openbot.run`, `OpenBot-*` and `X-OpenBot-*` headers, team and Signal protocols | Contracts with servers, phones and other clients |
| `OpenBot/Shared` paths, database schema and migration text | Stored data |
| Stored markers, such as `HANDOFF_*`, `FINISH_CHECK_MARKER` and `THREAD_TITLE_MARKER` | The code searches saved chats for them |
| `src/backend/messaging/`, `src/main/github*`, `apps/auth-api`, `CHANGELOG.md` | OpenBot services and history |

"Friday" is also a day of the week in dates and schedules. Never replace the name with a search on
the full repository.

## Merge a new OpenBot version

1. Merge the OpenBot tag into a new branch from `maverick/v0.95.0` or its successor.
2. Find new "OpenBot" text that a user reads, and change it to Maverick in all languages. Some
   languages change the word ending or the particle after the name.
3. Compare each match with the table above before you change it.
4. Keep the Maverick icon files when they conflict.
5. Do not install an older version over a newer one. The 0.95.0 database has version 87, the 0.92.0
   app supports 82, and the older app does not open it.

## Build and install on macOS

- `bun run package` writes `dist/mac-arm64/Maverick.app`. The app is not signed with a developer
  certificate.
- The repository requires Bun 1.4.2. `bun run dev` stops on another version. `bun run package` worked
  with 1.4.5.
- Before you install, quit the app and copy the app and the Friday data folder to a backup.
- After each new build, macOS asks for access to "Friday Safe Storage". The user must type the Mac
  password and select Always Allow. The app waits until then.

## Build the Android app

- In `apps/mobile`, set `MAVERICK_REMASTER_APK=1` and `EXPO_PUBLIC_APP_ENV=production`. Run
  `bunx expo prebuild --platform android --clean --no-install`, then `./gradlew :app:assembleRelease` in `android/`.
- The app ID is `run.friday.remaster`. Increase `versionCode` in `apps/mobile/app.config.js` for each release.
- The APK is signed with the public debug key of the React Native template. An APK with a different key does
  not install over it.
- The app gets no push notifications, because it has no Firebase file.

## Not verified

- The Android app on a phone, and the iOS build with the new name and icon.
- The Windows installer on a Windows computer.
- The full CI run, and the E2E scripts whose expected text changed.
- The Tasks board and the notes of the phone app on a phone or a simulator. Only the types are checked.
- A joined server on another computer. `scripts/tasks-notes-clients-e2e.ts` tests a joined desktop client and
  the web client with a host on the same computer.
