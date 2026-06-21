---
title: Installation
sidebar_position: 1
---

# Installation

Download the latest release archive from the
[Releases](https://github.com/framelift/framelift/releases) page, extract it, and
run `FrameLift`. No installer is needed — the archive is self-contained, with the
executable, the bundled package DLLs in `packages/`, and the shared libraries it
needs.

**Platforms:** Windows (x86_64) and Linux (X11/Wayland via SDL3).

## Requirements

A GPU supporting **Vulkan 1.1+** *or* **OpenGL 3.3**. FrameLift auto-selects Vulkan
and falls back to OpenGL when needed; zero-copy GPU decode additionally requires a
Vulkan 1.3 video-decode capable GPU.

### Linux runtime libraries

On Linux, install SDL3, FFmpeg, and libass from your distribution, plus a Vulkan
loader — for example:

```sh
# Debian/Ubuntu-style package names
libsdl3-0 libavcodec libavformat libavfilter libass9 libvulkan1
```

The Vulkan and OpenGL loaders are resolved at runtime, so only a working GPU
driver is required to run.

## What's in the archive

| Item | Purpose |
|------|---------|
| `FrameLift` / `FrameLift.exe` | The host executable. |
| `packages/` | The bundled feature plugins (playlist, history, overlay, …) loaded at startup. |
| Shared libraries (Windows) | SDL3, FFmpeg, libass DLLs next to the executable. |

To add a third-party plugin later, drop its package DLL into `packages/`. To
disable a built-in feature, toggle its module in **Settings → Plugins** (see the
[Configuration Reference](/config-reference/packages-ini)).

## Next

- [Playback](/user-guide/playback) — opening files and streams, tracks, the
  playlist, and history.
- [Settings](/user-guide/settings) — everything you can configure.
- [Keybinds](/user-guide/keybinds) — default shortcuts and how to rebind them.
