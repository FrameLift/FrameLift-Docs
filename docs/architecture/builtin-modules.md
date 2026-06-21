---
title: Built-in Modules
sidebar_position: 3
---

# Built-in Modules

Built-in modules are compiled into the host rather than shipped as DLLs. They
provide the capabilities plugins build on — playback, audio, graphics, the window,
settings — behind the same service interfaces a plugin discovers with
`ctx.GetService<T>()`.

Each has a `FRAMELIFT_MODULE_<NAME>` CMake option (default from its JSON), so
optional ones can be compiled out; required ones cannot. The authoritative
required/toggleable status for your tree is printed at configure time — see
[Lean Builds](/building/lean-builds).

## Host modules (`modules/host/`)

| Module | Purpose |
|--------|---------|
| `framelift.host.module_runtime` | Package discovery, dependency resolution, the module context, settings bridge. |
| `framelift.host.settings` | Settings storage, defaults, and mapping helpers. |
| `framelift.host.services` | Hotkeys, focus management, file dialogs. |
| `framelift.host.controls` | Host playback/app hotkeys (pause, volume, seek, fullscreen). |
| `framelift.host.logging` | spdlog backend and the plugin log-sink bridge. |
| `framelift.host.fonts` | System font discovery for plugin enumeration. |
| `framelift.host.read_ahead` | Memory-bounded read-ahead cache budget and metrics. |
| `framelift.host.audio` | SDL3 audio device, resampling, volume/mute/ducking, normalization. |
| `framelift.host.playback` | FFmpeg-backed playback and subtitles (libass), hardware-decode helpers. **Required.** |
| `framelift.host.ui` | Dear ImGui host UI services and theming. **Required.** |

## Graphics modules (`modules/gfx/`)

| Module | Purpose |
|--------|---------|
| `framelift.host.graphics_core` | Graphics API selection and renderer interfaces. **Required.** |
| `framelift.host.graphics_opengl` | OpenGL backend and video renderer. **Required.** |
| `framelift.host.graphics_vulkan` | Vulkan backend with zero-copy GPU decode support. *Optional, enabled by default.* |

## Platform modules (`modules/platform/`)

| Module | Purpose |
|--------|---------|
| `framelift.host.window_sdl` | SDL window backend, event translation, ImGui platform integration. **Required.** |
| `framelift.host.dir_watch` | Cross-platform directory watching (Win32 + Linux). **Required.** |

The graphics backend behind the window — OpenGL or Vulkan — is an internal detail;
plugins never see it. The host owns all video and UI rendering, and exposes it to
plugins only through the curated `UIContext` and media-output interfaces.
