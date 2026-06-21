---
title: Plugin Lifecycle
sidebar_position: 1
---

# Plugin Lifecycle

A module is a class that implements [`IModule`](/sdk/reference/plugin-context). In
practice you derive from **`ModuleBase`**, which provides ordered scaffolding and
a set of named hooks to override. This page covers the full lifecycle and when
each hook runs.

## `IModule` vs `ModuleBase`

`IModule` is deliberately tiny — only the lifecycle the host always calls:

```cpp
class IModule
{
public:
    static constexpr const char* InterfaceId = "framelift.IModule";
    virtual ~IModule() = default;

    virtual void Install(IModuleContext& ctx) noexcept {}
    virtual void Uninstall() noexcept {}
    virtual void* QueryInterface(const char* interfaceId) noexcept { return nullptr; }
};
```

A module opts into the host's other dispatch surfaces by implementing small
secondary interfaces — `IHotkeyProvider`, `IEventHandler`, `IMediaEventHandler`,
`IShutdownHandler`. You rarely implement these by hand: **`ModuleBase` implements
all of them**, seals `Install()`/`Uninstall()`/`BindHotkeys()`/`OnEvent()`/etc.
so the standard scaffolding (storing the context, loading settings, registering
keybinds) always runs correctly, and exposes named hooks for your code instead.

## Hooks, in order

When the host installs a `ModuleBase` module, `Install()` runs this sequence:

1. Stores the context pointer in `ctx_` (available to all later hooks).
2. Calls **`LoadSettings(ps)`** — read your fields from your INI section
   (the default reads the `SettingsFields()` table).
3. Calls **`RegisterKeybinds(ctx)`** — declare keybind entries for the UI
   (the default registers the `Keybinds()` table).
4. Calls **`OnInstall(ctx)`** — your main setup.

Later, separately:

5. **`BindHotkeys`** → **`OnBindHotkeys(keys)`** — bind action handlers, after
   *all* modules are installed.
6. **`HandleMediaEvent`**, **`HandleKeyDownEvent`**, render hooks — during the
   main loop.
7. **`HandleShutdown`** — once, after the main loop exits.
8. **`Uninstall`** → **`OnUninstall`** — on unload; the host also clears your
   subscriptions and hotkeys here.

## The hooks you override

| Hook | Purpose |
|------|---------|
| `const char* ModuleName()` | **Required.** Identifies the module: INI section, settings page title, log label. |
| `OnInstall(IModuleContext&)` | Main setup: register services, subscribe to events, add context-menu items. |
| `SettingsFields()` | Return a table of persisted members (the declarative alternative to hand-written load/save). |
| `Keybinds()` | Return a table of keybinds (declares storage, default, UI row, and handler at once). |
| `LoadSettings(IModuleSettings&)` | Read member fields from your INI section. Default consumes `SettingsFields()`. |
| `SaveSettings(IModuleSettings&)` | Write member fields back on Save. Default consumes `SettingsFields()`. |
| `RenderSettings(UIContext&)` | Draw your settings page's widgets. |
| `RegisterKeybinds(IModuleContext&)` | Register keybind entries shown in the keybind UI. Default consumes `Keybinds()`. |
| `LoadKeybinds` / `SaveKeybinds` | Read/write keybind strings from the shared keybinds section. |
| `OnBindHotkeys(Hotkeys&)` | Bind each keybind to its handler. |
| `HandleMediaEvent(const MediaEvent&)` | React to the player. See [Media Events](/sdk/guides/media-events). |
| `HandleKeyDownEvent(const AppEvent&)` | Handle a key press; return `true` to consume it. |
| `HandleShutdown()` | Teardown after the loop exits (e.g. apply a pending update). |
| `OnUninstall()` | Final teardown on unload. |

A minimal module overrides only `ModuleName()` and `OnInstall()`. Everything else
has an empty (or table-driven) default. Most modules describe their settings and
keybinds declaratively with `SettingsFields()` / `Keybinds()` and never touch the
load/save hooks at all — see [Settings](/sdk/guides/settings) and
[Keybinds](/sdk/guides/keybinds).

## A typical `OnInstall`

```cpp
void OnInstall(IModuleContext& ctx) override
{
    // Look up another plugin's service (null if that plugin isn't loaded).
    if (auto* history = ctx.GetService<IHistory>())
        resumePos_ = history->GetResumePos(lastPath_);

    // React to an app-wide event. Subscribe() is a free helper in
    // <framelift/ContextHelpers.h> that wraps a lambda over the POD ABI.
    framelift::Subscribe<FileOpenedEvent>(ctx, [](const FileOpenedEvent& e) {
        Log::Info("[MyPlugin] now playing {}", e.path);
    });

    // Add a settings page wired to RenderSettings()/SaveSettings().
    SetupSettingsPage(ctx);
}
```

See [Cross-Plugin Communication](/sdk/guides/services-and-events) for `GetService`
and `Subscribe`, and [Settings](/sdk/guides/settings) for `SetupSettingsPage`.

## The `ctx_` member

`ModuleBase` stores the context as `IModuleContext* ctx_`. After `Install`, any
hook can use it — for example to discover a service or publish an event — without
it being passed in again.

## Shutdown

`HandleShutdown()` runs once, after the main loop drains its remaining events.
Use it for teardown that must happen late. The host also clears your
subscriptions and hotkeys on unload, invoking the `cleanup` callbacks the SDK
helpers registered, so you do not have to unsubscribe manually.
