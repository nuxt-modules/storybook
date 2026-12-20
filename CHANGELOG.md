# Changelog

## v11.0.1

[compare changes](https://github.com/nuxt-modules/storybook/compare/v11.0.0...v11.0.1)

### 🩹 Fixes

- **addon:** Set global __NUXT__ config before story files are imported ([#1228](https://github.com/nuxt-modules/storybook/pull/1228))
- Only redirect `h3` to the project's h3 for project code and the addon ([#1225](https://github.com/nuxt-modules/storybook/pull/1225))
- **module:** Use vite devtools dock when possible ([#1227](https://github.com/nuxt-modules/storybook/pull/1227))

### 📖 Documentation

- Replace nuxi with nuxt and scaffold e2e with create-nuxt ([#1058](https://github.com/nuxt-modules/storybook/pull/1058))

### ❤️ Contributors

- Julien Huang ([@huang-julien](https://github.com/huang-julien))
- Tobias Diez ([@tobiasdiez](https://github.com/tobiasdiez))

## v11.0.0

[compare changes](https://github.com/nuxt-modules/storybook/compare/v11.0.0-alpha.2...v11.0.0)

### 🚀 Enhancements

- Re-export the mocks from the module ([#1215](https://github.com/nuxt-modules/storybook/pull/1215))
- **addon:** Allow to disable specific modules ([#1216](https://github.com/nuxt-modules/storybook/pull/1216))

### 🩹 Fixes

- **addon:** Replace nuxt's `#build/fetch` template to support nuxt 4.7 ([#1202](https://github.com/nuxt-modules/storybook/pull/1202))
- Support Nuxt 5 in storybook build and embedded mode ([#1203](https://github.com/nuxt-modules/storybook/pull/1203))
- Expose only app and public runtime config to preview ([#1219](https://github.com/nuxt-modules/storybook/pull/1219))
- Remove cores and allow only servable dirs ([#1221](https://github.com/nuxt-modules/storybook/pull/1221))

### 📖 Documentation

- Change next install to latest ([#1195](https://github.com/nuxt-modules/storybook/pull/1195))
- Mention the difference beyween registerEndoints and MSW ([#1209](https://github.com/nuxt-modules/storybook/pull/1209))
- Add missing breaking changes ([#1208](https://github.com/nuxt-modules/storybook/pull/1208))
- Swap v11 and v10 docs ([#1194](https://github.com/nuxt-modules/storybook/pull/1194))

### 🏡 Chore

- Set min age release for pnpm and renovate ([#1201](https://github.com/nuxt-modules/storybook/pull/1201))
- Set peer deps of sb to 11 to 12 ([#1211](https://github.com/nuxt-modules/storybook/pull/1211))

### 🤖 CI

- Run CI and E2E in both Nuxt 4 and 5 ([#1204](https://github.com/nuxt-modules/storybook/pull/1204))
- Split pkg.pr.new releases and the actual npm release channel ([#1222](https://github.com/nuxt-modules/storybook/pull/1222))

### ❤️ Contributors

- Julien Huang ([@huang-julien](https://github.com/huang-julien))

## v11.0.0-alpha.2

[compare changes](https://github.com/nuxt-modules/storybook/compare/v11.0.0-alpha.1...v11.0.0-alpha.2)

### 🚀 Enhancements

- **addon:** Add import parser ([#1188](https://github.com/nuxt-modules/storybook/pull/1188))

### 🩹 Fixes

- **addon:** Fix `mockComponent` breaking types ([#1189](https://github.com/nuxt-modules/storybook/pull/1189))

### ❤️ Contributors

- Julien Huang ([@huang-julien](https://github.com/huang-julien))

## v11.0.0-alpha.1

[compare changes](https://github.com/nuxt-modules/storybook/compare/v10.0.0...v11.0.0-alpha.1)

### 🚀 Enhancements

- Update Storybook to v11 ([#1131](https://github.com/nuxt-modules/storybook/pull/1131))
- Reset preset , remove runtime mocks ([#1102](https://github.com/nuxt-modules/storybook/pull/1102))
- Rewrite preview runtime ([#1104](https://github.com/nuxt-modules/storybook/pull/1104))
- Add autoimport mock API ([#1143](https://github.com/nuxt-modules/storybook/pull/1143))
- Add mockComponent ([#1149](https://github.com/nuxt-modules/storybook/pull/1149))
- Add registerEndpoints ([#1155](https://github.com/nuxt-modules/storybook/pull/1155))
- Provide CSF v4 support ([#1166](https://github.com/nuxt-modules/storybook/pull/1166))
- **module:** Serve Storybook through the vite plugin ([#1167](https://github.com/nuxt-modules/storybook/pull/1167))
- **addon:** Track mcok errors in docs ([#1172](https://github.com/nuxt-modules/storybook/pull/1172))
- Move CSF3 to CSF4 in docs and templates ([#1174](https://github.com/nuxt-modules/storybook/pull/1174))
- **addon:** Mock functions in story hooks ([#1178](https://github.com/nuxt-modules/storybook/pull/1178))
- **addon:** Add storybook to PluginEnvContext ([#1183](https://github.com/nuxt-modules/storybook/pull/1183))

### 🩹 Fixes

- **addon:** Remove unused optimized deps ([#1135](https://github.com/nuxt-modules/storybook/pull/1135))
- **addon:** Use Nuxt's app context for Nuxt 4.6 compatibility ([#1139](https://github.com/nuxt-modules/storybook/pull/1139), [#1142](https://github.com/nuxt-modules/storybook/pull/1142))
- MockNuxtImport type ([#1148](https://github.com/nuxt-modules/storybook/pull/1148))
- Generate app id for canvas without id ([#1147](https://github.com/nuxt-modules/storybook/pull/1147))
- Keep mockNuxtImport names typed when an auto-import is unresolved ([#1150](https://github.com/nuxt-modules/storybook/pull/1150))
- Remove dev override and nuxt test utils module ([#1156](https://github.com/nuxt-modules/storybook/pull/1156))
- Remove nuxt ssr plugins ([#1158](https://github.com/nuxt-modules/storybook/pull/1158))
- **addon:** Show SB error on all non-user swallowed errors ([#1176](https://github.com/nuxt-modules/storybook/pull/1176))
- **docs:** Add remark-emoji dep ([#1180](https://github.com/nuxt-modules/storybook/pull/1180))
- **docs:** Move back to takumi ([#1181](https://github.com/nuxt-modules/storybook/pull/1181))

### 📖 Documentation

- Add documentation version switch ([#1175](https://github.com/nuxt-modules/storybook/pull/1175))
- Update the whole documentation ([#1182](https://github.com/nuxt-modules/storybook/pull/1182))

### 🏡 Chore

- Fully move to oxfmt ([#1157](https://github.com/nuxt-modules/storybook/pull/1157))
- Remove module csf 4 export ([#1168](https://github.com/nuxt-modules/storybook/pull/1168))
- **docs:** Bump nuxt-og-image ([#1169](https://github.com/nuxt-modules/storybook/pull/1169))
- Use Node.js 26 for Netlify to fix pnpm install ([#1171](https://github.com/nuxt-modules/storybook/pull/1171))
- Update storybook 11 to beta 3 ([#1173](https://github.com/nuxt-modules/storybook/pull/1173))
- Remove wtf this is ([#1177](https://github.com/nuxt-modules/storybook/pull/1177))
- **docs:** Update docs dependencies and move to Nuxt 5 ([#1179](https://github.com/nuxt-modules/storybook/pull/1179))
- ⚠️  Set compatibility with Nuxt 4 and 5, vite 6.3+ for the module ([#1186](https://github.com/nuxt-modules/storybook/pull/1186))

### 🤖 CI

- Set SB version to 11 alpha ([#1144](https://github.com/nuxt-modules/storybook/pull/1144))
- Drop corepack in release workflow ([#1170](https://github.com/nuxt-modules/storybook/pull/1170))
- **release:** Make alpha beta releases release as "next" ([#1185](https://github.com/nuxt-modules/storybook/pull/1185))

#### ⚠️ Breaking Changes

- ⚠️  Set compatibility with Nuxt 4 and 5, vite 6.3+ for the module ([#1186](https://github.com/nuxt-modules/storybook/pull/1186))

### ❤️ Contributors

- Julien Huang ([@huang-julien](https://github.com/huang-julien))
- Damian Głowala ([@DamianGlowala](https://github.com/DamianGlowala))
- Daniel Roe ([@danielroe](https://github.com/danielroe))

## v10.0.4

[compare changes](https://github.com/nuxt-modules/storybook/compare/v10.0.3...v10.0.4)

### 🩹 Fixes

- Pass the `host` option to the storybook dev server ([#1164](https://github.com/nuxt-modules/storybook/pull/1164))
- Support nuxt 4.7 changes ([#1191](https://github.com/nuxt-modules/storybook/pull/1191))

### ❤️ Contributors

- Julien Huang ([@huang-julien](https://github.com/huang-julien))
- Columbus Labs <sales@columbus-labs.com>

## v10.0.3

[compare changes](https://github.com/nuxt-modules/storybook/compare/v10.0.2...v10.0.3)

### 🩹 Fixes

- Generate key for bare canvas element ([#1145](https://github.com/nuxt-modules/storybook/pull/1145))

### ❤️ Contributors

- Julien Huang ([@huang-julien](https://github.com/huang-julien))

## v10.0.2

[compare changes](https://github.com/nuxt-modules/storybook/compare/v10.0.1...v10.0.2)

### 🩹 Fixes

- **addon:** Use Nuxt's app context for Nuxt 4.6 compatibility ([#1139](https://github.com/nuxt-modules/storybook/pull/1139))

### ❤️ Contributors

- Julien Huang ([@huang-julien](https://github.com/huang-julien))
- NaokiHaba ([@naokihaba](https://github.com/naokihaba))

## v10.0.1

[compare changes](https://github.com/nuxt-modules/storybook/compare/v10.0.0...v10.0.1)

### 🩹 Fixes

- Resolve /_nuxt self-proxy loop when storybook runs embedded in nuxt dev ([#1136](https://github.com/nuxt-modules/storybook/pull/1136))

### ❤️ Contributors

- Julien Huang ([@huang-julien](https://github.com/huang-julien))

## v10.0.0

[compare changes](https://github.com/nuxt-modules/storybook/compare/v9.0.1...v10.0.0)

### 🚀 Enhancements

- Update to nuxt 4 ([#975](https://github.com/nuxt-modules/storybook/pull/975))
- ⚠️  Add Storybook 10 and Nuxt 4 support ([#981](https://github.com/nuxt-modules/storybook/pull/981))

### 🩹 Fixes

- Replace node-path with pathe for windows compat and fix e2e CI ([#1026](https://github.com/nuxt-modules/storybook/pull/1026))
- Set noDiscovery for vite optimize deps ([#1027](https://github.com/nuxt-modules/storybook/pull/1027))
- Normalize autoimports paths for windows ([#1077](https://github.com/nuxt-modules/storybook/pull/1077))
- Resolve vue full bundle from absolutePath ([#1098](https://github.com/nuxt-modules/storybook/pull/1098))
- Derive the dev proxy target from the nuxt dev server address ([#1071](https://github.com/nuxt-modules/storybook/pull/1071))
- Resolve dev server deadlock when starting embedded Storybook ([#1069](https://github.com/nuxt-modules/storybook/pull/1069))
- Seed runtime config before user plugins are evaluated ([#1107](https://github.com/nuxt-modules/storybook/pull/1107))

### 📖 Documentation

- Align version requirements for Nuxt 4.x and Storybook 10.x ([#998](https://github.com/nuxt-modules/storybook/pull/998))
- Recommend `https://pkg.pr.new/@nuxtjs/storybook@main` as preview build, remove npm nightly releases ([#1062](https://github.com/nuxt-modules/storybook/pull/1062))
- Align minimark with @nuxt/content ([#1103](https://github.com/nuxt-modules/storybook/pull/1103))
- Add migration page ([#1106](https://github.com/nuxt-modules/storybook/pull/1106))

### 📦 Build

- Externalise `@nuxt/schema` types ([#1076](https://github.com/nuxt-modules/storybook/pull/1076))

### 🏡 Chore

- Update dependencies to latest minor/patch ([#933](https://github.com/nuxt-modules/storybook/pull/933))
- Disable testing on Node 21 due to known issues ([#945](https://github.com/nuxt-modules/storybook/pull/945))
- Pin GitHub Action digests to semver in Renovate config ([#967](https://github.com/nuxt-modules/storybook/pull/967))
- **deps:** ⚠️  Update dependency storybook to v10 ([#972](https://github.com/nuxt-modules/storybook/pull/972))
- Fix `nuxt init` in e2e tests ([#991](https://github.com/nuxt-modules/storybook/pull/991))
- Use pkg-pr-new for releases of PRs ([#1029](https://github.com/nuxt-modules/storybook/pull/1029))
- Add release ci ([#1028](https://github.com/nuxt-modules/storybook/pull/1028))
- Migrate to oxlint and fix a few linter issues ([#1018](https://github.com/nuxt-modules/storybook/pull/1018))
- Remove remaining reference to eslint ([#1030](https://github.com/nuxt-modules/storybook/pull/1030))
- Update @nuxt/test-utils to v4.0.0 in `nuxtrc` ([#1043](https://github.com/nuxt-modules/storybook/pull/1043))
- Upgrade to @nuxt/ui v4 with Tailwind CSS v4 in docs ([#996](https://github.com/nuxt-modules/storybook/pull/996))
- Fix build command for Netlify ([#1046](https://github.com/nuxt-modules/storybook/pull/1046))
- Release nightly also on pkg.pr.new ([#1057](https://github.com/nuxt-modules/storybook/pull/1057))
- **ci:** Adjust script in 'Create Sample Project' step ([#1075](https://github.com/nuxt-modules/storybook/pull/1075))
- **pnpm:** Use catalog ([#1090](https://github.com/nuxt-modules/storybook/pull/1090))
- Upgrade pnpm to v11 ([#1091](https://github.com/nuxt-modules/storybook/pull/1091))
- Raise node version minimum to 22 ([#1095](https://github.com/nuxt-modules/storybook/pull/1095))

### 🤖 CI

- Reduce matrix compatibility due to pnpm and update pnpm action ([#1078](https://github.com/nuxt-modules/storybook/pull/1078))
- Run only in node 24 ([#1096](https://github.com/nuxt-modules/storybook/pull/1096))
- Add --compact --pnpm to pkg.pr.new command ([#1099](https://github.com/nuxt-modules/storybook/pull/1099))

#### ⚠️ Breaking Changes

- ⚠️  Add Storybook 10 and Nuxt 4 support ([#981](https://github.com/nuxt-modules/storybook/pull/981))
- **deps:** ⚠️  Update dependency storybook to v10 ([#972](https://github.com/nuxt-modules/storybook/pull/972))

### ❤️ Contributors

- Julien Huang <julien.h.dev@gmail.com>
- Daniel Roe ([@danielroe](https://github.com/danielroe))
- Simon <simon.cornforth@srcdev.co.uk>
- Yoshihiro Yamaguchi ([@yamachi4416](https://github.com/yamachi4416))
- Tobias Diez ([@tobiasdiez](https://github.com/tobiasdiez))
- Tony Kornmeier ([@akornmeier](https://github.com/akornmeier))
- Alex Korytskyi ([@alex-key](https://github.com/alex-key))
- Julian Martin <julianmarti96n@gmail.com>
- Nestor Vera <nestorvera@me.com>

## Unreleased

### 🚀 Enhancements

- ⚡ **Storybook 10 Support** - Full compatibility with Storybook 10's ESM-only architecture
- ⚡ **Nuxt 3 & 4 Support** - Works with both Nuxt 3.x and Nuxt 4.x

### 🚨 Breaking Changes

- ⚠️ **Storybook 10.x** - Storybook 10 is now an ESM-only package, requiring Node.js 20.19+, 22.12+, or 24+

### 🩹 Fixes

- Fix Nuxt app manifest 404 errors in Storybook preview
- Add useRouter composable override for proper Storybook context
- Add resolveModule helper for ESM/CJS compatibility in presets

## v9.0.1

[compare changes](https://github.com/nuxt-modules/storybook/compare/v9.0.0...v9.0.1)

### 📖 Documentation

- Used pinned storybook for `init` ([#938](https://github.com/nuxt-modules/storybook/pull/938))

### ❤️ Contributors

- Tobias Diez <code@tobiasdiez.de>

## v9.0.0

[compare changes](https://github.com/nuxt-modules/storybook/compare/push...v9.0.0)

### 🩹 Fixes

- Update `@nuxtjs/i18n` ([#908](https://github.com/nuxt-modules/storybook/pull/908))
- 🐞 Fix semver range update in Renovate in peerDependencies breaking peer dependency compatability ([#910](https://github.com/nuxt-modules/storybook/pull/910))
- Nuxt 4 compatibility ([#924](https://github.com/nuxt-modules/storybook/pull/924))
- Resolve pnpm hoisting issue with StorybookConfig type imports ([#923](https://github.com/nuxt-modules/storybook/pull/923))
- Include config dir in tsconfig ([#926](https://github.com/nuxt-modules/storybook/pull/926))

### 📖 Documentation

- Add warning about differences between running `storybook` with `nuxt` or on its own ([#906](https://github.com/nuxt-modules/storybook/pull/906))

### 🏡 Chore

- Dedupe dependencies ([#927](https://github.com/nuxt-modules/storybook/pull/927))
- Update Node.js version to 22.17.1 in Netlify configuration ([#928](https://github.com/nuxt-modules/storybook/pull/928))
- Add better-sqlite3 as dependency for docs ([#929](https://github.com/nuxt-modules/storybook/pull/929))
- Add Manual Major Version Bump Capability ([#935](https://github.com/nuxt-modules/storybook/pull/935))

### ❤️ Contributors

- Chakir QATAB ([@chakAs3](https://github.com/chakAs3))
- Bobbie Goede <bobbiegoede@gmail.com>
- Tobias Diez <code@tobiasdiez.de>
- Copilot ([@MicrosoftCopilot](https://github.com/MicrosoftCopilot))
- Robigan ([@robigan](https://github.com/robigan))
- Nestor Vera ([@hacknug](https://github.com/hacknug))

## v8.4.1

[compare changes](https://github.com/nuxt-modules/storybook/compare/v8.4.0...v8.4.1)

## v8.4.0

[compare changes](https://github.com/nuxt-modules/storybook/compare/v8.3.5...v8.4.0)

### 🚀 Enhancements

- ⚠️  Upgrade storybook to v9 ([#882](https://github.com/nuxt-modules/storybook/pull/882))

### 🏡 Chore

- Widen peer dependency constraints for renovate ([#902](https://github.com/nuxt-modules/storybook/pull/902))
- Re-enable nightly release ([#903](https://github.com/nuxt-modules/storybook/pull/903))

#### ⚠️ Breaking Changes

- ⚠️  Upgrade storybook to v9 ([#882](https://github.com/nuxt-modules/storybook/pull/882))

### ❤️ Contributors

- Tobias Diez <code@tobiasdiez.de>

## v8.3.5

[compare changes](https://github.com/nuxt-modules/storybook/compare/v8.3.4...v8.3.5)

## v8.3.4

[compare changes](https://github.com/nuxt-modules/storybook/compare/v8.3.3...v8.3.4)

### 🩹 Fixes

- Change server proxy preset for @nuxt/icon ([#836](https://github.com/nuxt-modules/storybook/pull/836))
- Enable cycles option when stringifying objects ([#894](https://github.com/nuxt-modules/storybook/pull/894))

### 📖 Documentation

- Update installation instructions to use new Storybook CLI ([#659](https://github.com/nuxt-modules/storybook/pull/659))
- Update logo and add gradient to landing page ([#837](https://github.com/nuxt-modules/storybook/pull/837))
- Replace url property with host ([#875](https://github.com/nuxt-modules/storybook/pull/875))

### 🏡 Chore

- Fail workflow if chromatic finds changes in examples ([#843](https://github.com/nuxt-modules/storybook/pull/843))
- Fix starter examples ([#845](https://github.com/nuxt-modules/storybook/pull/845))
- Merge renovate PRs automatically ([#844](https://github.com/nuxt-modules/storybook/pull/844))
- Update starter ([#846](https://github.com/nuxt-modules/storybook/pull/846))
- Upgrade json-stable-stringify and remove obsolete `@types` package ([#879](https://github.com/nuxt-modules/storybook/pull/879))
- Update tested Node versions in ci ([#881](https://github.com/nuxt-modules/storybook/pull/881))
- Use locked version of storybook to create starter ([#847](https://github.com/nuxt-modules/storybook/pull/847))

### ❤️ Contributors

- Eugen Istoc <eugenistoc@gmail.com>
- Tobias Diez <code@tobiasdiez.de>
- Sawden ([@sawden](https://github.com/sawden))
- Casper Tollefsen ([@CasperSocio](https://github.com/CasperSocio))

## v8.3.3

[compare changes](https://github.com/nuxt-modules/storybook/compare/v8.3.2...v8.3.3)

### 🩹 Fixes

- Use storybook vitest config as base ([#740](https://github.com/nuxt-modules/storybook/pull/740))
- Readd vue-tempate-compilation plugin ([#831](https://github.com/nuxt-modules/storybook/pull/831))
- Nuxt App created only when story vue app rendered first time, ([#830](https://github.com/nuxt-modules/storybook/pull/830))

### 🏡 Chore

- Add test for using decorators in stories ([#823](https://github.com/nuxt-modules/storybook/pull/823))

### ❤️ Contributors

- Chakir QATAB ([@chakAs3](http://github.com/chakAs3))
- Tobias Diez <code@tobiasdiez.de>
- Ryan Leckey ([@mehcode](http://github.com/mehcode))

## v8.3.2

[compare changes](https://github.com/nuxt-modules/storybook/compare/v8.3.1...v8.3.2)

### 📖 Documentation

- Module will not automatically generate a basic configuration ([#797](https://github.com/nuxt-modules/storybook/pull/797))

### 🏡 Chore

- **ci:** Update CI workflow to use nightly-release change the script name ([#806](https://github.com/nuxt-modules/storybook/pull/806))

### ❤️ Contributors

- Chakir QATAB ([@chakAs3](http://github.com/chakAs3))
- Luca-smartpricing ([@luca-smartpricing](http://github.com/luca-smartpricing))

## v8.3.1

[compare changes](https://github.com/nuxt-modules/storybook/compare/v8.3.0...v8.3.1)

## v8.3.0

[compare changes](https://github.com/nuxt-modules/storybook/compare/v8.2.0...v8.3.0)

### 🚀 Enhancements

- Exposing the https options for Storybook dev server ([#772](https://github.com/nuxt-modules/storybook/pull/772))

### 🩹 Fixes

- ⚠️ Properly handle context when using multiple nuxt instances ([#762](https://github.com/nuxt-modules/storybook/pull/762))
- Remove Storybook version from `storybook.ts` ([#778](https://github.com/nuxt-modules/storybook/pull/778))
- Suppress fetch type warning ([#787](https://github.com/nuxt-modules/storybook/pull/787))

### 🏡 Chore

- Remove unused jsdom dev dependency ([#766](https://github.com/nuxt-modules/storybook/pull/766))
- Add github bug report template ([#769](https://github.com/nuxt-modules/storybook/pull/769))
- Add GitHub funding information ([#770](https://github.com/nuxt-modules/storybook/pull/770))
- Add playwright tests ([#783](https://github.com/nuxt-modules/storybook/pull/783))
- Pin @storybook/\* packages ([#785](https://github.com/nuxt-modules/storybook/pull/785))

#### ⚠️ Breaking Changes

- ⚠️ Properly handle context when using multiple nuxt instances ([#762](https://github.com/nuxt-modules/storybook/pull/762))

### ❤️ Contributors

- Daniel Roe ([@danielroe](http://github.com/danielroe))
- Tobias Diez <code@tobiasdiez.de>
- Olga Bulat ([@obulat](http://github.com/obulat))
- Brandon ([@brandondv](http://github.com/brandondv))

## v8.2.0

[compare changes](https://github.com/nuxt-modules/storybook/compare/v8.1.5...v8.2.0)

### 🚀 Enhancements

- Export types also from `@nuxtjs/storybook` ([#749](https://github.com/nuxt-modules/storybook/pull/749))

### 🩹 Fixes

- Update Vite configs to include lodash/kebabCase in optimizeDeps ([#715](https://github.com/nuxt-modules/storybook/pull/715))
- Fix error due to import json attribute (and deactivate storybook version check) ([#722](https://github.com/nuxt-modules/storybook/pull/722))
- Resolve module not found error '@storybook/builder-vite' ([#724](https://github.com/nuxt-modules/storybook/pull/724))
- Correctly load the storybook preview annotation ([#726](https://github.com/nuxt-modules/storybook/pull/726))
- Remove Nuxt context conflict ([#723](https://github.com/nuxt-modules/storybook/pull/723))
- Update storybook version to 8.2.7 ([#739](https://github.com/nuxt-modules/storybook/pull/739))

### 📖 Documentation

- Add instructions for opting in and out of nightly builds ([#748](https://github.com/nuxt-modules/storybook/pull/748))
- Nightly release dependency package name ([#750](https://github.com/nuxt-modules/storybook/pull/750))

### 🏡 Chore

- Fix build and chromatic ([#708](https://github.com/nuxt-modules/storybook/pull/708))
- Pin dependencies in examples ([#709](https://github.com/nuxt-modules/storybook/pull/709))
- Update renovate config to not ignore 'examples' directories ([#711](https://github.com/nuxt-modules/storybook/pull/711))
- Remove unused nightly release from CI ([#719](https://github.com/nuxt-modules/storybook/pull/719))
- Fix devtools in playground ([#727](https://github.com/nuxt-modules/storybook/pull/727))
- Add e2e tests ([#729](https://github.com/nuxt-modules/storybook/pull/729))
- Fix typescript error ([#734](https://github.com/nuxt-modules/storybook/pull/734))
- Try to fix nightly release ([#735](https://github.com/nuxt-modules/storybook/pull/735))
- Try to publish nightly versions for all packages ([#736](https://github.com/nuxt-modules/storybook/pull/736))
- **vscode:** Remove `eslint.experimental.useFlatConfig` ([#730](https://github.com/nuxt-modules/storybook/pull/730))
- Improve PR template ([#737](https://github.com/nuxt-modules/storybook/pull/737))
- Set compatibilityDate in nuxt.config.ts files ([#738](https://github.com/nuxt-modules/storybook/pull/738))
- Increase version before publishing nightly ([#745](https://github.com/nuxt-modules/storybook/pull/745))
- Update fetch-depth in CI workflow to fix nightly release ([#747](https://github.com/nuxt-modules/storybook/pull/747))
- Add chromatic as sponsor ([e8837c4](https://github.com/nuxt-modules/storybook/commit/e8837c4))

### ❤️ Contributors

- Tobias Diez <code@tobiasdiez.de>
- Hugo Torzuoli ([@HZooly](http://github.com/HZooly))
- Olga Bulat ([@obulat](http://github.com/obulat))
- Gangan ([@shinGangan](http://github.com/shinGangan))

## v8.1.5

[compare changes](https://github.com/nuxt-modules/storybook/compare/v8.1.4...v8.1.5)

### 🏡 Chore

- Fix prettier errors ([#701](https://github.com/nuxt-modules/storybook/pull/701))
- Build nuxt module before release ([#702](https://github.com/nuxt-modules/storybook/pull/702))

### ❤️ Contributors

- Tobias Diez <code@tobiasdiez.de>
- Olga Bulat ([@obulat](http://github.com/obulat))

## v8.1.4

[compare changes](https://github.com/nuxt-modules/storybook/compare/v0.2.10...v8.1.4)

### 🏡 Chore

- Fix linter and update lock file ([#686](https://github.com/nuxt-modules/storybook/pull/686))
- **release:** Bump version to 8.1.2 ([114c6db](https://github.com/nuxt-modules/storybook/commit/114c6db))
- Align dependency specifications across packages ([#693](https://github.com/nuxt-modules/storybook/pull/693))
- Tell renovate to pin all development and doc dependencies ([#692](https://github.com/nuxt-modules/storybook/pull/692))
- Mark a few more imports as external to fix build warnings ([#695](https://github.com/nuxt-modules/storybook/pull/695))
- Add tag creation in prepare-release script ([#697](https://github.com/nuxt-modules/storybook/pull/697))
- Fix linting warnings ([#687](https://github.com/nuxt-modules/storybook/pull/687))
- Only checkout the latest commit in CI ([#688](https://github.com/nuxt-modules/storybook/pull/688))

### ❤️ Contributors

- Olga Bulat ([@obulat](http://github.com/obulat))
- Tobias Diez <code@tobiasdiez.de>
- ChakAs3 ([@chakAs3](http://github.com/chakAs3))

## v8.1.3

[compare changes](https://github.com/nuxt-modules/storybook/compare/v0.2.10...v8.1.3)

### 🏡 Chore

- Fix linter and update lock file ([#686](https://github.com/nuxt-modules/storybook/pull/686))
- **release:** Bump version to 8.1.2 ([114c6db](https://github.com/nuxt-modules/storybook/commit/114c6db))
- Align dependency specifications across packages ([#693](https://github.com/nuxt-modules/storybook/pull/693))
- Tell renovate to pin all development and doc dependencies ([#692](https://github.com/nuxt-modules/storybook/pull/692))
- Mark a few more imports as external to fix build warnings ([#695](https://github.com/nuxt-modules/storybook/pull/695))
- Add tag creation in prepare-release script ([#697](https://github.com/nuxt-modules/storybook/pull/697))
- Fix linting warnings ([#687](https://github.com/nuxt-modules/storybook/pull/687))
- Only checkout the latest commit in CI ([#688](https://github.com/nuxt-modules/storybook/pull/688))

### ❤️ Contributors

- Olga Bulat ([@obulat](http://github.com/obulat))
- Tobias Diez <code@tobiasdiez.de>
- ChakAs3 ([@chakAs3](http://github.com/chakAs3))

## v8.1.2

[compare changes](https://github.com/nuxt-modules/storybook/compare/v0.2.10...v8.1.2)

### 🏡 Chore

- Fix linter and update lock file ([#686](https://github.com/nuxt-modules/storybook/pull/686))

### ❤️ Contributors

- Tobias Diez <code@tobiasdiez.de>

## v8.1.1

[compare changes](https://github.com/nuxt-modules/storybook/compare/v8.1.0...v8.1.1)

## v8.1.0

[compare changes](https://github.com/nuxt-modules/storybook/compare/v8.0.0...v8.1.0)

### 🚀 Enhancements

- Improve logging and hide verbose messages by default ([#554](https://github.com/nuxt-modules/storybook/pull/554))
- Improve build performance by no longer building the whole nuxt application for storybook ([#632](https://github.com/nuxt-modules/storybook/pull/632))
- Add enabled option ([#612](https://github.com/nuxt-modules/storybook/pull/612))

### 🩹 Fixes

- Build preset ([d2ac6cd](https://github.com/nuxt-modules/storybook/commit/d2ac6cd))
- Fix error "No builder configured in core." ([b4d833d](https://github.com/nuxt-modules/storybook/commit/b4d833d))
- Make sure the vue vite plugin is always present ([22e27fb](https://github.com/nuxt-modules/storybook/commit/22e27fb))
- Re-enable ssr ([7d849d1](https://github.com/nuxt-modules/storybook/commit/7d849d1))
- Change builddir ([b2e6dfd](https://github.com/nuxt-modules/storybook/commit/b2e6dfd))
- Fix TypeError when reading `__STORYBOOK__` property of undefined ([#539](https://github.com/nuxt-modules/storybook/pull/539))
- Relax version constraints of dependencies ([#438](https://github.com/nuxt-modules/storybook/pull/438))
- **deps:** Update dependency @storybook-vue/nuxt to v0.2.7 ([#544](https://github.com/nuxt-modules/storybook/pull/544))
- **deps:** Update lock file ([#551](https://github.com/nuxt-modules/storybook/pull/551))
- **deps:** Update dependency @nuxt/devtools-kit to v1.2.0 ([#546](https://github.com/nuxt-modules/storybook/pull/546))
- Properly handle the case when import.meta.env is undefined ([#566](https://github.com/nuxt-modules/storybook/pull/566))
- Remove unused dependencies ([#625](https://github.com/nuxt-modules/storybook/pull/625))
- Fix order of vite vue plugin ([#631](https://github.com/nuxt-modules/storybook/pull/631))
- Use appId and buildId as fallbacks, use `vite:configResolved` hook ([#633](https://github.com/nuxt-modules/storybook/pull/633))

### 📖 Documentation

- Replace tailwind by storybook in docs ([#579](https://github.com/nuxt-modules/storybook/pull/579))
- Clarify supported Storybook version ([#585](https://github.com/nuxt-modules/storybook/pull/585))
- Update examples ([#578](https://github.com/nuxt-modules/storybook/pull/578))
- **getting-started:** Fix url > host option ([#609](https://github.com/nuxt-modules/storybook/pull/609))

### 📦 Build

- Storybook-static,still have nuxt inst issue ([669e4be](https://github.com/nuxt-modules/storybook/commit/669e4be))

### 🏡 Chore

- **release:** V0.1.3 ([717b5b5](https://github.com/nuxt-modules/storybook/commit/717b5b5))
- **release:** V0.1.4 ([d4d8dfc](https://github.com/nuxt-modules/storybook/commit/d4d8dfc))
- **release:** V0.1.7 ([f92ba9e](https://github.com/nuxt-modules/storybook/commit/f92ba9e))
- **release:** V0.1.8 ([c3dc688](https://github.com/nuxt-modules/storybook/commit/c3dc688))
- **release:** V0.1.9 ([f77b61e](https://github.com/nuxt-modules/storybook/commit/f77b61e))
- **release:** V0.2.0 ([7ad02fc](https://github.com/nuxt-modules/storybook/commit/7ad02fc))
- **release:** V0.2.0 ([67aa07e](https://github.com/nuxt-modules/storybook/commit/67aa07e))
- **release:** V0.2.1 ([f9cffde](https://github.com/nuxt-modules/storybook/commit/f9cffde))
- Update all deps ([83a1634](https://github.com/nuxt-modules/storybook/commit/83a1634))
- **release:** V0.2.6 ([ac33a51](https://github.com/nuxt-modules/storybook/commit/ac33a51))
- Migrate to pnpm workspace to fix playground ([#536](https://github.com/nuxt-modules/storybook/pull/536))
- Fix publish workflow and add release of nighty builds ([#543](https://github.com/nuxt-modules/storybook/pull/543))
- Publish playground on chromatic ([#542](https://github.com/nuxt-modules/storybook/pull/542))
- Remove old scripts directory ([#535](https://github.com/nuxt-modules/storybook/pull/535))
- Add ESLint configuration ([#534](https://github.com/nuxt-modules/storybook/pull/534))
- Fix publishing of nightly releases ([#549](https://github.com/nuxt-modules/storybook/pull/549))
- Format code with Prettier ([#550](https://github.com/nuxt-modules/storybook/pull/550))
- Fix documentation ([#553](https://github.com/nuxt-modules/storybook/pull/553))
- Add netlify config ([#559](https://github.com/nuxt-modules/storybook/pull/559))
- Fix deployment path in netlify config ([#561](https://github.com/nuxt-modules/storybook/pull/561))
- Fix typo in netlify config ([#563](https://github.com/nuxt-modules/storybook/pull/563))
- Activate tests in ci ([#552](https://github.com/nuxt-modules/storybook/pull/552))
- Add starter example ([#564](https://github.com/nuxt-modules/storybook/pull/564))
- Add example for usage with tailwind ([#565](https://github.com/nuxt-modules/storybook/pull/565))
- Only publish examples once to chromatic ([#567](https://github.com/nuxt-modules/storybook/pull/567))
- Add example to showcase many features ([#575](https://github.com/nuxt-modules/storybook/pull/575))
- Use "latest" as dependency specifier in examples for stackblitz compatibility ([#577](https://github.com/nuxt-modules/storybook/pull/577))
- Fix linking of workspace packages ([#589](https://github.com/nuxt-modules/storybook/pull/589))
- Add `vite-plugin-inspect` in playground to make debugging easier ([#593](https://github.com/nuxt-modules/storybook/pull/593))
- Fix linter ([c62e6b7](https://github.com/nuxt-modules/storybook/commit/c62e6b7))
- Fix eslint issues ([35e79ed](https://github.com/nuxt-modules/storybook/commit/35e79ed))
- Merge storybook-nuxt repo ([a5827eb](https://github.com/nuxt-modules/storybook/commit/a5827eb))
- Move test for page with args to showcase example ([#620](https://github.com/nuxt-modules/storybook/pull/620))
- Include storybook-nuxt in workspace ([#611](https://github.com/nuxt-modules/storybook/pull/611))
- Update renovate.json configuration for minor and patch updates, weekend schedule, and commit message type ([#627](https://github.com/nuxt-modules/storybook/pull/627))

### ❤️ Contributors

- Julien Huang ([@huang-julien](http://github.com/huang-julien))
- Tobias Diez <code@tobiasdiez.de>
- Sam Blowes <samblowes@hotmail.com>
- Olga Bulat ([@obulat](http://github.com/obulat))
- Clément Ollivier ([@clemcode](http://github.com/clemcode))
- L.Rain ([@baixiaoyu2997](http://github.com/baixiaoyu2997))
- ChakAs3 ([@chakAs3](http://github.com/chakAs3))
- MiniDigger < Martin>

## v8.0.0

[compare changes](https://github.com/nuxt-modules/storybook/compare/v7.0.2...v8.0.0)

### 🩹 Fixes

- Add storybook as dependency ([#516](https://github.com/nuxt-modules/storybook/pull/516))
- Opt in to `import.meta.*` properties ([#512](https://github.com/nuxt-modules/storybook/pull/512))
- Remove disable ssr ([#511](https://github.com/nuxt-modules/storybook/pull/511))
- **deps:** Update nuxtjs monorepo to v3.11.2 ([#521](https://github.com/nuxt-modules/storybook/pull/521))
- ⚠️ Improve handling of module options ([#518](https://github.com/nuxt-modules/storybook/pull/518))
- **deps:** Update nuxtjs monorepo to v3.11.2 ([#523](https://github.com/nuxt-modules/storybook/pull/523))
- **deps:** Update dependency @nuxt/devtools-kit to v1.1.5 ([#506](https://github.com/nuxt-modules/storybook/pull/506))
- **deps:** Update dependency chalk to v5 ([#531](https://github.com/nuxt-modules/storybook/pull/531))

### 📖 Documentation

- Use new `nuxi module add` command in installation ([#514](https://github.com/nuxt-modules/storybook/pull/514))

### 🏡 Chore

- Fix Storybook version of comment ([#513](https://github.com/nuxt-modules/storybook/pull/513))
- Do not change nuxt devtools config ([#517](https://github.com/nuxt-modules/storybook/pull/517))
- Improve ci workflow ([#532](https://github.com/nuxt-modules/storybook/pull/532))

#### ⚠️ Breaking Changes

- ⚠️ Improve handling of module options ([#518](https://github.com/nuxt-modules/storybook/pull/518))

### ❤️ Contributors

- Tobias Diez <code@tobiasdiez.de>
- Julien Huang ([@huang-julien](http://github.com/huang-julien))
- Damian Głowala ([@DamianGlowala](http://github.com/DamianGlowala))
- Gangan ([@shinGangan](http://github.com/shinGangan))
- Daniel Roe ([@danielroe](http://github.com/danielroe))

## v7.0.2

[compare changes](https://github.com/nuxt-modules/storybook/compare/v7.0.1...v7.0.2)

## v7.0.1

[compare changes](https://github.com/nuxt-modules/storybook/compare/v7.0.0...v7.0.1)

### 📖 Documentation

- Playground tsconfig isse ([71e860d](https://github.com/nuxt-modules/storybook/commit/71e860d))

### 🏡 Chore

- Use module-builder stub mode for more accurate types ([#459](https://github.com/nuxt-modules/storybook/pull/459))

### ❤️ Contributors

- Daniel Roe ([@danielroe](http://github.com/danielroe))
- ChakAs3 ([@chakAs3](http://github.com/chakAs3))

## v7.0.0

[compare changes](https://github.com/nuxt-modules/storybook/compare/v7.0.0-alpha.0...v7.0.0)

## v0.2.10

[compare changes](https://github.com/nuxt-modules/storybook/compare/v0.2.9...v0.2.10)

### 🏡 Chore

- Fix release script ([#681](https://github.com/nuxt-modules/storybook/pull/681))
- **ci:** Add GitHub PR template ([#682](https://github.com/nuxt-modules/storybook/pull/682))
- Stay on main branch for releases ([#683](https://github.com/nuxt-modules/storybook/pull/683))
- Fix deployment of docs ([#685](https://github.com/nuxt-modules/storybook/pull/685))

### ❤️ Contributors

- Tobias Diez <code@tobiasdiez.de>
- Gangan ([@shinGangan](http://github.com/shinGangan))

## v0.2.9

[compare changes](https://github.com/nuxt-modules/storybook/compare/v0.2.8...v0.2.9)

### 🩹 Fixes

- Create nuxt instance more reliable ([#619](https://github.com/nuxt-modules/storybook/pull/619))
- Update file extensions for generated vite configs to use .json instead of .js ([#663](https://github.com/nuxt-modules/storybook/pull/663))
- Correctly provide Nuxt runtime config in storybook ([#664](https://github.com/nuxt-modules/storybook/pull/664))
- **deps:** Update storybook packages to ^8.1.11 ([#677](https://github.com/nuxt-modules/storybook/pull/677))

### 📖 Documentation

- Migrate to Nuxt UI Pro ([#668](https://github.com/nuxt-modules/storybook/pull/668))

### 🏡 Chore

- Add release script ([#655](https://github.com/nuxt-modules/storybook/pull/655))
- Move nuxt image test to showcase example ([#615](https://github.com/nuxt-modules/storybook/pull/615))
- Move router tests to showcase example ([#621](https://github.com/nuxt-modules/storybook/pull/621))
- Move nuxt link test to showcase example ([#618](https://github.com/nuxt-modules/storybook/pull/618))
- Move pinia tests to showcase example ([#616](https://github.com/nuxt-modules/storybook/pull/616))
- Remove old playground ([#622](https://github.com/nuxt-modules/storybook/pull/622))
- Update nuxt studio dependency to latest stable version ([#675](https://github.com/nuxt-modules/storybook/pull/675))
- Update renovate config to always bump storybook dependencies ([#676](https://github.com/nuxt-modules/storybook/pull/676))
- Disable shameful hoisting and improve dependency declarations ([#580](https://github.com/nuxt-modules/storybook/pull/580))

### ❤️ Contributors

- Tobias Diez <code@tobiasdiez.de>

## v0.2.8

[compare changes](https://github.com/nuxt-modules/storybook/compare/v8.1.1...v0.2.8)

### 🚀 Enhancements

- Start storybook in same process as dev server ([#592](https://github.com/nuxt-modules/storybook/pull/592))
- Declare module incompatibility for webpack ([#653](https://github.com/nuxt-modules/storybook/pull/653))

### 🩹 Fixes

- Update all non-major dependencies and fix "The entry point "vue" cannot be marked as external" error with nuxt 3.12 ([#634](https://github.com/nuxt-modules/storybook/pull/634))
- Extend storybook config types from vue3-vite framework ([#649](https://github.com/nuxt-modules/storybook/pull/649))

### 🏡 Chore

- Fix linter ([#644](https://github.com/nuxt-modules/storybook/pull/644))
- Move custom component test to showcase example ([#617](https://github.com/nuxt-modules/storybook/pull/617))
- Add shortcuts to start dev server for examples ([#646](https://github.com/nuxt-modules/storybook/pull/646))
- Indicate compatibility with new v4 major ([#645](https://github.com/nuxt-modules/storybook/pull/645))
- Move nuxt module to packages directory ([#654](https://github.com/nuxt-modules/storybook/pull/654))

### ❤️ Contributors

- Tobias Diez <code@tobiasdiez.de>
- Ryan Leckey ([@mehcode](http://github.com/mehcode))
- Daniel Roe ([@danielroe](http://github.com/danielroe))

## v0.2.6

[compare changes](https://github.com/storybook-vue/storybook-nuxt/compare/v0.2.6-alpha.0...v0.2.6)

## v0.2.1

[compare changes](https://github.com/storybook-vue/storybook-nuxt/compare/v0.2.1-alpha.1...v0.2.1)

## v0.2.0

[compare changes](https://github.com/storybook-vue/storybook-nuxt/compare/v0.2.1-alpha.0...v0.2.0)

## v0.2.0

[compare changes](https://github.com/storybook-vue/storybook-nuxt/compare/v0.2.0-alpha.4...v0.2.0)

## v0.1.9

[compare changes](https://github.com/storybook-vue/storybook-nuxt/compare/v0.1.9-alpha.0...v0.1.9)

## v0.1.8

[compare changes](https://github.com/storybook-vue/storybook-nuxt/compare/v0.1.8-alpha.0...v0.1.8)

### 📦 Build

- Storybook-static,still have nuxt inst issue ([ac15e16](https://github.com/storybook-vue/storybook-nuxt/commit/ac15e16))

### ❤️ Contributors

- ChakAs3 ([@chakAs3](http://github.com/chakAs3))

## v0.1.7

[compare changes](https://github.com/storybook-vue/storybook-nuxt/compare/v0.1.7-alpha.0...v0.1.7)

## v0.1.4

[compare changes](https://github.com/storybook-vue/storybook-nuxt/compare/v0.1.3...v0.1.4)

## v0.1.3

[compare changes](https://github.com/storybook-vue/storybook-nuxt/compare/v0.1.3-alpha.0...v0.1.3)
