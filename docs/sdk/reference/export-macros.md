---
title: Export Macros
sidebar_position: 2
---

# Export Macros

Every package DLL must export a fixed set of `extern "C"` entry points so the host
can ABI-check, create, render, and destroy the modules it carries. You never write
these by hand — place a module entry macro from `<framelift/ModuleEntry.h>`
(included via `<framelift/core.h>`) at file scope.

Package and module **identity** (id, name, version, publisher, ABI, dependencies)
comes from the JSON metadata that `add_framelift_plugin(... PLUGIN_JSON ...)`
compiles in. The macros below only carry the runtime traits that depend on the
concrete module type — the factory, the renderable cast, and the render order.

## Single-module package

`FRAMELIFT_MODULE_ENTRY(Type, { ... })` is the common case. It takes your module
type and a braced `FrameLiftModuleEntryDesc` initializer:

```cpp
// A module that draws UI:
FRAMELIFT_MODULE_ENTRY(MyPanel, {
    .renderOrder = 50,
})

// A module that draws nothing opts out explicitly:
FRAMELIFT_MODULE_ENTRY(MyService, {
    .render = false,
})
```

### Descriptor fields

| Field | Default | Meaning |
|-------|---------|---------|
| `.render` | `true` | Set `false` for modules that draw nothing. |
| `.renderOrder` | `0` | Draw order when rendering — lower draws first (further back). Ignored when `.render = false`. |

Because `.render` defaults to `true`, a type that does **not** implement
[`IRenderable`](/sdk/guides/rendering-ui) fails to compile until it either derives
`IRenderable` (or `SafeRenderable`/`Panel`) or states `.render = false`:

```
FRAMELIFT_MODULE_ENTRY: MyService does not implement IRenderable; add .render = false or derive IRenderable
```

Setting `.render = false` on a type that *does* implement `IRenderable` is
allowed: the module loads but never joins the render list.

## Multi-module package

One DLL can carry several modules, each toggled independently at runtime. List
every `.Module.json` in the package's `.Plugin.json`, then register one row per
module — the id string must match the JSON:

```cpp
FRAMELIFT_PACKAGE_BEGIN()
  FRAMELIFT_MODULE("framelift.overlay.core",     OverlayCore,     { .renderOrder = 0 })
  FRAMELIFT_MODULE("framelift.overlay.settings", OverlaySettings, { .render = false })
FRAMELIFT_PACKAGE_END()
```

Each module appears as its own toggle under the package on the **Settings →
Plugins** page, persisted by module id in `packages.ini`.
`FRAMELIFT_MODULE_ENTRY` is the single-module shorthand for this block (it takes
the lone module's id from the generated metadata).

## What it generates

The macro emits these six exports, **keyed by module id** so one DLL can serve
several modules:

```cpp
extern "C" {
  const FrameLiftPackageInfo* framelift_module_info();                    // ABI + identity + module list
  void         framelift_set_log_sink(Log::SinkFn);                       // host installs the log forwarder
  IModule*     framelift_create(const char* moduleId);                    // new Type()
  void         framelift_destroy(IModule*);                               // delete
  IRenderable* framelift_get_renderable(const char* moduleId, IModule*);  // the object, or nullptr (.render = false)
  int          framelift_render_order(const char* moduleId);              // .renderOrder, or 0
}
```

Load sequence on the host side:

1. `framelift_module_info()` is read **first**. The host applies the
   [ABI rule](/sdk/reference/abi) — an exact `plugin.abiVersion == host.abiVersion`
   match — and resolves the package's dependencies, before any vtable is touched.
2. `framelift_set_log_sink()` installs the host's log sink into the package, so
   `Log::*` from your DLL routes into the host logger.
3. For each enabled module, `framelift_create(moduleId)` constructs it; the host
   then calls `Install()`.
4. If `framelift_get_renderable(moduleId, module)` returns non-null, the object
   joins the render list at `framelift_render_order(moduleId)`.
5. On unload, `framelift_destroy()` deletes it.

## Export visibility

The macros mark each entry point with the right export specifier per platform —
`__declspec(dllexport)` on Windows, default ELF visibility elsewhere. You do not
need any extra linker flags.

## See also

- [Your First Plugin](/sdk/getting-started/your-first-plugin) — the macro in context.
- [ABI Compatibility](/sdk/reference/abi) — what the version gate protects.
