---
title: packages.ini
sidebar_position: 1
---

# `packages.ini`

`packages.ini` controls which **modules** load at startup. It lives in the user
config directory alongside `settings.ini`.

## Format

One `module-id=state` row per module, where `state` is `enabled` or `disabled`:

```ini
framelift.playlist.core=enabled
framelift.history.core=disabled
example.my_plugin.core=disabled
```

- Keys are **module ids** (the dotted id from a module's `.Module.json`), not
  package names. A package that carries several modules has one row per module, so
  you can disable part of a package while keeping the rest.
- A module **absent from the file is enabled.** You only ever need to add a row to
  *disable* something; the default is always on.

## Editing it

You rarely edit this file by hand — the **Settings → Plugins** page lists every
loaded package and its modules with a toggle each, and writes `packages.ini` for
you. Changes take effect on the next launch.

## Relationship to lean builds

`packages.ini` toggles *plugin* modules (the DLLs in `packages/`) at **runtime**.
To remove a **built-in** host module at **compile time** instead, use the
`FRAMELIFT_MODULE_<NAME>` CMake options — see [Lean Builds](/building/lean-builds).
A built-in module that was compiled out is simply not present; it has no
`packages.ini` row.
