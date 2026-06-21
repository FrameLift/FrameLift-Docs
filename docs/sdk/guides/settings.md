---
title: Settings
sidebar_position: 2
---

# Settings

A plugin has two distinct kinds of configuration, and it is important not to
confuse them:

1. **Per-plugin settings** — your own values, stored under your own INI section
   (derived from `ModuleName()`). You declare these as a table, or read/write
   them through `IModuleSettings`.
2. **Host settings** — values owned by the host, addressed by a `"section.name"`
   key (e.g. `"playback.hwdec"`). You read these through the `ISettingsStore`
   service, and only the settings menu commits them.

## Per-plugin settings, declaratively

The simplest way to persist members is to return a `SettingsFields()` table.
`ModuleBase`'s default `LoadSettings`/`SaveSettings` consume it — load on install,
save when the user presses **Save** — so you write no boilerplate:

```cpp
class MyPlugin : public ModuleBase
{
    bool  showPanel_   = true;
    int   maxItems_    = 50;
    float panelWidth_  = 320.f;
    std::string title_ = "My Panel";

protected:
    const char* ModuleName() const override { return "MyPlugin"; }

    std::vector<framelift::SettingsField> SettingsFields() override
    {
        return {
            {"showPanel",  &showPanel_,  true},
            {"maxItems",   &maxItems_,   50},
            {"panelWidth", &panelWidth_, 320.f},
            {"title",      &title_,      "My Panel"},
        };
    }
};
```

Each entry is `{key, &member, default}`; the pointer must point at a member that
outlives the plugin. Supported types are `bool`, `int`, `float`, and
`std::string`.

## Per-plugin settings, by hand

If you need custom load/save logic, override `LoadSettings`/`SaveSettings`
instead. They are handed an `IModuleSettings` bound to your section, with typed
get/set methods that take a default:

```cpp
void LoadSettings(IModuleSettings& ps) override
{
    showPanel_  = ps.GetBool ("showPanel", true);
    maxItems_   = ps.GetInt  ("maxItems", 50);
    panelWidth_ = ps.GetFloat("panelWidth", 320.f);
    title_      = ps.GetString("title", "My Panel");
}

void SaveSettings(IModuleSettings& ps) override
{
    ps.SetBool  ("showPanel", showPanel_);
    ps.SetInt   ("maxItems", maxItems_);
    ps.SetFloat ("panelWidth", panelWidth_);
    ps.SetString("title", title_.c_str());
}
```

Overriding one hook replaces the table-driven default for that leg only; call the
`ModuleBase::` version first to keep it and add extras. Setters write to memory
only — the host persists everything to disk on Save.

:::note
`IModuleSettings::GetString` returns a `const char*` into the host's storage that
is valid only until the next `SetString` on that key. Copy it into a
`std::string` if you need to keep it, as above.
:::

## A settings page

To appear in the settings menu, call `SetupSettingsPage(ctx)` from `OnInstall`
and override `RenderSettings`:

```cpp
void OnInstall(IModuleContext& ctx) override
{
    SetupSettingsPage(ctx);   // wires the page to RenderSettings()/SaveSettings()
}

void RenderSettings(UIContext& ui) override
{
    ui.Checkbox("Show panel", &showPanel_);
    ui.SliderInt("Max items", &maxItems_, 1, 200);
    ui.SliderFloat("Panel width", &panelWidth_, 100.f, 800.f);
    ui.InputText("Title", title_);   // std::string overload
}
```

`RenderSettings` draws into the host's settings window each frame the page is
visible; see [Rendering UI](/sdk/guides/rendering-ui) for the `UIContext` API. When
the user presses Save, the host calls your `SaveSettings` (and `SaveKeybinds`),
then persists. `SetupSettingsPage(ctx, /*visible=*/false)` registers a page whose
Save logic still runs but which is not shown — useful for plugins that have
settings but no UI of their own.

## Reading host settings

Host settings live on the `ISettingsStore` service. Discover it and use the typed
getters with a `"section.name"` key (always null-check the service):

```cpp
if (auto* store = ctx.GetService<ISettingsStore>())
{
    bool  hwdec = store->GetSettingBool("playback.hwdec");
    float width = store->GetSettingFloat("ui.panelWidth");
}
```

For strings, the raw getter uses a caller-provided buffer; the
`<framelift/ContextHelpers.h>` helper wraps it into a `std::string`:

```cpp
#include <framelift/ContextHelpers.h>

std::string path = framelift::GetSettingString(ctx, "playback.lastFile");
```

## Reacting to settings changes

To run code whenever any host setting is committed, register a change callback —
again via the lambda helper:

```cpp
#include <framelift/ContextHelpers.h>

framelift::RegisterSettingsChangeCallback(ctx, [this] {
    // re-read whatever you depend on
});
```

The closure is freed automatically when your plugin unloads.

:::caution
`ISettingsStore::CommitSetting*` and `SaveSettings()` mutate **host** settings and
are intended for the settings-menu plugin. Ordinary plugins persist their own
state through their per-plugin section (`SettingsFields()` / `IModuleSettings`)
instead.
:::
