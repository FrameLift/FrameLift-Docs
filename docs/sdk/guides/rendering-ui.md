---
title: Rendering UI
sidebar_position: 4
---

# Rendering UI

A module that draws its own UI implements
[`IRenderable`](/sdk/reference/plugin-context) in addition to being a module, and
exports with rendering enabled. The host calls `Render()` once per frame with an
active ImGui frame, through the abstract `UIContext` — **no imgui.h symbols cross
the boundary**.

## Making a module render

Derive **`SafeRenderable`** alongside `ModuleBase` and override `OnRender`.
`SafeRenderable` is `IRenderable` with the boundary sealed: a throw from
`OnRender` is caught and logged instead of terminating the host. Leave `.render`
at its default (`true`) and set `.renderOrder` in the entry descriptor:

```cpp
#include <framelift/core.h>
#include <framelift/ui.h>

class MyPanel : public ModuleBase, public SafeRenderable
{
    bool open_ = true;

protected:
    const char* ModuleName() const override { return "MyPanel"; }

    void OnRender(UIContext& ui) override
    {
        if (!open_) return;

        ui.SetNextWindowPos({20.f, 20.f}, UI::Cond::FirstUseEver);
        ui.SetNextWindowSize({280.f, 160.f}, UI::Cond::FirstUseEver);
        if (ui.Begin("My Panel", &open_, UI::WindowFlags::None))
        {
            ui.Text("Hello from a plugin panel!");
            if (ui.Button("Close"))
                open_ = false;
        }
        ui.End();
    }
};

FRAMELIFT_MODULE_ENTRY(MyPanel, {
    .renderOrder = 50,
})
```

The **`.renderOrder`** field controls draw order relative to other modules —
lower numbers render first (further back). The on-screen overlay, playlist, and
history panels each pick an order; choose yours to sit where you want in the
stack.

:::note
You can derive raw `IRenderable` and implement `Render(UIContext&)` directly, but
then a throw crosses the `noexcept` boundary and terminates the host.
`SafeRenderable` (or the higher-level `Panel` base) is preferred. The
`FRAMELIFT_MODULE_ENTRY` macro will not compile a `.render = true` type that does
not implement `IRenderable`.
:::

## Window size

`Render` takes only the `UIContext`. Fetch the main window's client-area size on
demand instead of receiving it as parameters:

```cpp
const UI::Vec2 win = ui.GetMainWindowSize();   // {width, height} in pixels
```

## The `UIContext` API

`UIContext` is an abstract facade over Dear ImGui. The method names mirror ImGui,
so existing ImGui knowledge transfers directly. Highlights:

| Area | Methods |
|------|---------|
| Windows | `Begin` / `End`, `BeginChild` / `EndChild`, `SetNextWindowPos/Size/BgAlpha`, `GetMainWindowSize` |
| Text | `Text`, `TextColored`, `TextDisabled`, `TextWrapped`, `TextDisabledWrapped` |
| Widgets | `Button`, `Checkbox`, `Selectable`, `SliderInt`, `SliderFloat`, `InputText`, `InputTextMultiline`, `BeginCombo`/`EndCombo`, `ColorEdit3` |
| Layout | `SameLine`, `Separator`, `Dummy`, `SetCursorPosX/Y`, `SetNextItemWidth`, `PushItemWidth`/`PopItemWidth` |
| Style | `PushStyleVar` / `PopStyleVar`, `PushStyleColor` / `PopStyleColor` |
| Menus & popups | `BeginMenu`/`EndMenu`, `MenuItem`, `OpenPopup`, `BeginPopupModal`, `CloseCurrentPopup`, `EndPopup` |
| Custom drawing | `GetWindowDrawList` / `GetBackgroundDrawList` / `GetForegroundDrawList` → `DrawList` |
| Textures | `LoadTexture`, `LoadTextureFromMemory` → handle for `DrawList::AddImage` |
| Input state | `GetMousePos`, `IsMouseClicked`, `IsMouseDown`, `IsItemHovered`, `IsItemDeactivatedAfterEdit` |

POD vector/color types (`UI::Vec2`, `UI::Color32`, `UI::Color4f`) and enums
(`UI::Cond`, `UI::WindowFlags`, `UI::StyleVar`, …) live in `<framelift/ui/UI.h>`,
pulled in by the `<framelift/ui.h>` umbrella.

## `InputText` with `std::string`

The virtual `InputText` takes a caller-owned `char*` buffer. `UIContext` also
provides a non-virtual `std::string&` overload that compiles into your plugin and
bridges to it — convenient for settings forms:

```cpp
std::string title_;
// ...
ui.InputText("Title", title_);   // grows/reads the std::string for you
```

## Custom drawing

For shapes, lines, images, and text outside the widget system, get a `DrawList`
and issue commands. The reference is valid only for the current render call:

```cpp
DrawList& dl = ui.GetWindowDrawList();
dl.AddRectFilled({0, 0}, {100, 40}, UI::MakeColor32(0, 0, 0, 160), 6.f);
dl.AddText({8, 10}, UI::MakeColor32(255, 255, 255, 255), "overlay");
```

Load a texture once (the host owns the GPU resource) and draw it with
`AddImage` using the returned handle.
