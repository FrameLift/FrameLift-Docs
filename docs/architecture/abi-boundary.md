---
title: The Host ↔ Plugin Boundary
sidebar_position: 2
---

# The Host ↔ Plugin Boundary

The boundary between `framelift` and the package DLLs it loads is the single most
important constraint in the system. It is a **COM-like binary ABI**: pure abstract
interfaces, POD-only method signatures, and `extern "C"` entry points. A package
built with any compatible compiler loads into the host regardless of how the host
was built — no shared C++ runtime is required.

This page describes the boundary at an architectural level; the SDK
[ABI Compatibility](/sdk/reference/abi) reference covers the rules a plugin author
must follow.

## The C entry points

Each package DLL exports a fixed set of `extern "C"` functions. The create/render
exports are **keyed by module id**, so one DLL can carry several modules:

```c
const FrameLiftPackageInfo* framelift_module_info();
void         framelift_set_log_sink(/* sink */);
IModule*     framelift_create(const char* moduleId);
void         framelift_destroy(IModule*);
IRenderable* framelift_get_renderable(const char* moduleId, IModule*);
int          framelift_render_order(const char* moduleId);
```

The host reads `framelift_module_info()` first — identity, ABI, and the module
list — and never touches a vtable until that check passes.

## No STL across the edge

No STL type (`std::string`, `std::vector`, …) ever crosses the boundary. Strings
cross as `const char*` with buffer/length getters; collections cross via
enumeration callbacks; data crosses as C POD structs. The SDK provides author-side
helpers that wrap these patterns back into ergonomic `std::string`/lambda code,
but that wrapping compiles *into the plugin* and never crosses the edge.

## Capability discovery, not version negotiation

The bootstrap object handed to each module, `IModuleContext`, is deliberately
tiny: it carries only a **service registry** and a **publish/subscribe bus**.
Every host capability — settings, the package catalogue, fonts, media playback,
the window — is a small interface a module discovers with `ctx.GetService<T>()`
and null-checks.

This is the key design choice: **adding a capability is a new interface, never an
append to an existing one.** New host functionality therefore never changes the
shape of anything an existing plugin already uses, so old and new plugins coexist
by construction.

## A single-integer ABI

Because the host and all plugins are built in lockstep from one source tree, the
ABI is a single integer, `FRAMELIFT_ABI_VERSION`. The loader accepts a package
**iff** `package.abiVersion == host.abiVersion` — an exact match. A mismatch means
a stale binary to rebuild, not a version to negotiate. It is bumped only on a true
break to the load-bearing handshake (a `framelift_*` export, the info-struct
layout, a host-called interface like `IModule`/`IRenderable`, or the bootstrap
surface of `IModuleContext`).

## Cross-plugin communication

Plugins never link against each other. They interact only through `IModuleContext`:

- **Pub/sub events** — the default channel. POD payloads keyed by `EventId`
  (`OpenFileRequestEvent`, `FileOpenedEvent`, …). Commands and notifications are
  events.
- **Services** — for synchronous queries and host capabilities events can't
  express. A provider registers under an interface id; consumers discover it and
  null-check — never concrete plugin types.

See the SDK guide on
[cross-plugin communication](/sdk/guides/services-and-events) for the author's view.
