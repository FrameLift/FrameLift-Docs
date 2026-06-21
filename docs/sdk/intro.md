---
title: Introduction
sidebar_position: 1
---

# FrameLift Plugin SDK

FrameLift is a video player whose features are not baked into the executable.
Each feature — the playlist, the history panel, the on-screen overlay, the
settings menu, the auto-updater — ships as a **package**: a standalone DLL the
host loads at runtime from its `packages/` directory. This SDK is the public
surface external authors use to write their own.

## Packages, modules, and features

The SDK uses three terms precisely (see [Architecture](/architecture/overview)
for the full model):

- A **package** is the DLL you build and ship. It is declared by a
  `.Plugin.json` and carries one or more modules.
- A **module** is the atomic loadable unit inside a package, declared by a
  `.Module.json`. Each module is enabled or disabled independently at runtime.
- A **feature** is a named capability string (e.g. `media.playback.ffmpeg`) that
  a module *provides* or *requires*. Features are how dependencies resolve.

A *plugin* is simply the author's view of a package: what you write with this SDK
and ship as one DLL.

## Why a plugin SDK

The host ↔ plugin boundary is a **COM-like binary ABI**: pure abstract
interfaces, POD-only method signatures, and `extern "C"` entry points. A plugin
built with any compatible compiler interoperates with the host regardless of how
the host itself was built. Concretely, that buys you:

- **A dependency-free build.** A plugin needs only a C++23 compiler and CMake.
  You do not link imgui, spdlog, stb, or a JSON library — none of those types
  cross the boundary.
- **Toolchain independence.** No standard-library types are shared across the
  DLL edge, so there is no requirement to match the host's compiler or its
  standard-library build flags.
- **A versioned contract.** Every package compiles in the single-integer
  `FRAMELIFT_ABI_VERSION` it was built against. The host checks it before
  touching a vtable and loads the package only on an **exact** match, so an
  out-of-date binary fails loudly instead of corrupting memory. See
  [ABI Compatibility](/sdk/reference/abi).

## What a plugin can do

Through the [module context](/sdk/reference/plugin-context) a plugin can:

- Run one-time setup when it is installed, and tear down cleanly on shutdown.
- Read and write **settings**, and contribute its own page to the settings menu.
- Register **keybinds** that show up in the shared keybind UI.
- **Render** its own ImGui UI each frame (optional).
- React to **media events** from the player — file loaded, seek completed,
  property changes such as the current title.
- Talk to other plugins through typed **services** (`IHistory`, …) and a
  **publish/subscribe** event bus.

## How the pieces fit

```
┌─────────────────────────────────────────────┐
│                framelift (host)              │
│                                              │
│   loads packages/*.dll  ◄── ABI compat gate  │
│   instantiates one IModule per enabled module│
│   passes IModuleContext& into each module    │
└───────────────┬──────────────────────────────┘
                │  pure abstract interfaces, POD signatures
                ▼
┌─────────────────────────────────────────────┐
│   YourModule : public ModuleBase             │
│                                              │
│   OnInstall(ctx)     ── wire up services     │
│   RenderSettings()   ── settings page        │
│   HandleMediaEvent() ── react to the player  │
│   Render()           ── draw UI (optional)   │
└─────────────────────────────────────────────┘
```

## Where to go next

- **[Installation](/sdk/getting-started/installation)** — get the SDK and verify
  your toolchain with an example.
- **[Your First Plugin](/sdk/getting-started/your-first-plugin)** — write, build,
  and load a minimal plugin from scratch.
- **[Guides](/sdk/guides/plugin-lifecycle)** — settings, keybinds, UI, media
  events, and cross-plugin communication, one topic at a time.
- **[Reference](/sdk/reference/plugin-context)** — the full SDK API surface.
