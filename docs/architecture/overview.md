---
title: Overview
sidebar_position: 1
---

# Architecture Overview

FrameLift's host application (`framelift`) owns only the main loop and a few core
subsystems. Every *capability* is a module the host loads or compiles in. Four
terms describe the model precisely.

## Feature, Module, Package, Plugin

```
Plugin  ──┐  the SAME single DLL, two views:
Package ──┘    • Plugin  = author/SDK view   (you "write a plugin")
               • Package = binary/loader view (the .dll/.so in packages/)
      │
      └─ carries ─▶ Module(s)   (1+ per package; each enabled/disabled independently)
                      └─ provides/requires ─▶ Feature(s)   (capability string ids)
```

- **Feature** — a named capability: a string id like `media.playback.ffmpeg` or
  `playlist.panel`. It is the currency of dependency resolution — a module
  *provides*, *requires*, or *optionally* uses features. It is not a binary and
  has no runtime object.
- **Module** — the atomic loadable unit, declared by a `.Module.json`: a dotted
  id, the features it provides, and the modules/features it requires or optionally
  uses. Each module is enabled or disabled independently.
- **Package** — a **DLL**: the deployable/loadable binary in `packages/`, declared
  by a `.Plugin.json` (package id, version, publisher, and one or more modules).
  The host loads the DLL and instantiates one object per *enabled* module it
  carries.
- **Plugin** — the author-facing view of a package: a feature built with the SDK
  and shipped as one package. **Plugin and package are the same DLL seen two
  ways** — the author/SDK view versus the binary/loader view — not two separate
  levels.

## Built-in modules vs plugin modules

Modules come in two flavors that share the same metadata schema:

- **Built-in (host) modules** are compiled *into* the host. Their JSON is consumed
  at configure time, and each gets a `FRAMELIFT_MODULE_<NAME>` CMake option so it
  can be compiled out — see [Lean Builds](/building/lean-builds) and
  [Built-in Modules](/architecture/builtin-modules).
- **Plugin modules** are carried inside a package DLL in `packages/`, loaded at
  runtime. The bundled features (playlist, history, overlay, …) are plugins — see
  [Plugins](/architecture/plugins).

## Runtime loading

At startup the host scans `packages/` next to the executable. For each package it
reads the embedded metadata via `framelift_module_info()`, checks the ABI **before
touching any vtable**, resolves the package's dependencies, and only then
instantiates each module the package carries — unless that module's id is disabled
in `packages.ini`. The host has no compile-time knowledge of any specific plugin.

The contract that makes this safe is the [host ↔ plugin ABI](/architecture/abi-boundary).
