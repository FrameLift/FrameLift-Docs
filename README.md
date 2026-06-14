# FrameLift SDK Documentation

The documentation site for the [FrameLift](https://github.com/framelift/framelift) plugin SDK,
built with [Docusaurus](https://docusaurus.io/) and deployed to GitHub Pages.

The published content lives under [`docs/`](docs/). Source for the SDK it
describes is in the main FrameLift repository under `sdk/`.

## Local development

```sh
yarn install
yarn start      # dev server with hot reload at http://localhost:3000
```

```sh
yarn build      # production build into build/
yarn serve      # preview the production build
```

Requires Node.js 18+.

## Structure

```
docs/
├── intro.md                 # landing page (served at /)
├── getting-started/         # installation, your first plugin
├── guides/                  # lifecycle, settings, keybinds, UI, media events, comms
└── reference/               # plugin context, export macros, services, events, ABI
```

The sidebar is generated from the folder structure (see `sidebars.js`); ordering
comes from each doc's `sidebar_position` frontmatter and each folder's
`_category_.json`. Site configuration is in `docusaurus.config.js`.
