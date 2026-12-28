# Maverick changes

Read this file before you change this fork. It says what differs from OpenBot, and which old names
must stay.

Maverick is a fork of [OpenBot](https://github.com/openbot-hub/openbot). It was called Friday until
2026-12-28. This file describes version 0.95.1 on 2026-12-28. Maverick
0.95.1 is a version of this fork. It has OpenBot 0.95.0 and is not OpenBot 0.95.1.

## Branches

| Branch or tag | Content |
| --- | --- |
| `maverick/v0.95.0` | Current work: OpenBot 0.95.0, the fork features and the Maverick name. Tags `maverick-0.95.0` and `maverick-0.95.1`. `maverick-0.95.1` adds the Tasks board, the shared notes and the team work on the board. |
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
  `channel-board-v1`). The phone app does not show it.
- Shared notes: all agents of a server read and write linked Markdown notes in `~/Friday/Shared/Notes`.
  The Notes tab of the Tasks page shows them with their links and backlinks (`src/backend/shared-notes.ts`,
  `packages/ui/src/features/tasks/SharedNotes.tsx`, capability `shared-notes-v1`). The app does not edit
  notes. The phone app does not show them.
- Long-conversation setting, on desktop and mobile.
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

## Not verified

- Android and iOS builds with the new name and icon.
- The Windows installer on a Windows computer.
- The full CI run, and the E2E scripts whose expected text changed.
- The Notes tab and the team cards in the web client and on a real joined server. The host routes are tested
  (`scripts/team-api-routes-e2e.ts`).
