---
seo:
  title: Storybook for Nuxt
  description: The Storybook framework for Nuxt. Build, document and test your components with everything your Nuxt app provides.
---

::u-page-hero
---
orientation: horizontal
---
  :::prose-code-group
    ::::prose-pre
    ---
    code: npx storybook@latest init
    filename: latest
    language: bash
    ---
    ```bash
    npx storybook@latest init
    ```
    ::::

    ::::prose-pre
    ---
    code: npx storybook@latest init
    filename: v11 (next)
    language: bash
    ---
    ```bash
    npx storybook@latest init
    ```
    ::::
  :::

#title
[Storybook]{.text-primary} for Nuxt

#description
Easily integrate Storybook in your Nuxt application to build, document and test your components.

#links
  :::u-button
  ---
  size: xl
  to: /getting-started/setup
  trailing-icon: i-lucide-arrow-right
  ---
  Get started
  :::
::

::u-page-section
#title
Features

#features
  :::u-page-feature
  ---
  icon: i-lucide-zap
  ---
  #title
  Zero Configuration
  
  #description
  This module enables a quick and easy setup of Storybook in your Nuxt application.
  :::

  :::u-page-feature
  ---
  icon: i-lucide-play
  ---
  #title
  Auto-run Storybook
  
  #description
  Storybook will automatically run when you start your Nuxt application in development mode.
  :::

  :::u-page-feature
  ---
  icon: i-lucide-sparkles
  to: /storybook/viewer
  ---
  #title
  Storybook Viewer
  
  #description
  Discover your storybook directly from the Nuxt Devtools, no need to jump between tabs.
  :::

  :::u-page-feature
  ---
  icon: i-lucide-flask-conical
  to: /11.x/storybook/mocking
  ---
  #title
  Mocks built for Nuxt
  
  #description
  Mock auto-imports, components and server endpoints per file or per story with `mockNuxtImport`, `mockComponent` and `registerEndpoint` (v11).
  :::

  :::u-page-feature
  ---
  icon: i-simple-icons-chromatic
  target: _blank
  to: https://www.chromatic.com/
  ---
  #title
  Chromatic Integration
  
  #description
  Supports deploying your Storybook to Chromatic to keep track of your component changes.
  :::

  :::u-page-feature
  ---
  icon: i-simple-icons-storybook
  target: _blank
  to: https://www.storybook.js.org/
  ---
  #title
  Open Source
  
  #description
  Storybook is one of the fastest growing frontend communities. Join thousands fellow developers leveling up their skills together.
  :::
::
