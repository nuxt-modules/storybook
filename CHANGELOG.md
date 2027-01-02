# Changelog

## [11.0.4](https://github.com/nuxt-modules/storybook/compare/v11.0.3...v11.0.4) (2027-01-02)


### 🏡 Chore

* **deps:** pin dependency @types/semver to 7.8.0 ([#1240](https://github.com/nuxt-modules/storybook/issues/1240)) ([30ae23c](https://github.com/nuxt-modules/storybook/commit/30ae23c7e9a2c23439cdda8d3839fc3e0406bdf6))
* **deps:** update chromaui/action action to v19 ([#1244](https://github.com/nuxt-modules/storybook/issues/1244)) ([a90a14d](https://github.com/nuxt-modules/storybook/commit/a90a14d174d34d74a96622f7584dac68b017402b))
* **deps:** update dependency chromatic to v19 ([#1245](https://github.com/nuxt-modules/storybook/issues/1245)) ([02c1c4e](https://github.com/nuxt-modules/storybook/commit/02c1c4eeca2d09ef58da6280399647b6ca17eb22))
* **deps:** update storybook packages ([#1243](https://github.com/nuxt-modules/storybook/issues/1243)) ([8a8fcde](https://github.com/nuxt-modules/storybook/commit/8a8fcde4913993d3837f73dfca73cb92df87c864))

## [11.0.3](https://github.com/nuxt-modules/storybook/compare/v11.0.2...v11.0.3) (2026-12-21)


### 🤖 CI

* fix release ([eded33b](https://github.com/nuxt-modules/storybook/commit/eded33b33c03cbf36b376edfa0967d7cc8639022))

### ❤️ Contributors

* Julien Huang ([@huang-julien](https://github.com/huang-julien))

## [11.0.2](https://github.com/nuxt-modules/storybook/compare/v11.0.1...v11.0.2) (2026-12-21)


### 🩹 Fixes

* **addon:** disable modules installed by other modules ([#1231](https://github.com/nuxt-modules/storybook/issues/1231)) ([31088fd](https://github.com/nuxt-modules/storybook/commit/31088fd6bf1c57962d4331b511ecd194dc4f88b0))


### 💅 Refactors

* **addon:** move vite plugins into the correct dir ([#1230](https://github.com/nuxt-modules/storybook/issues/1230)) ([dd7ab0f](https://github.com/nuxt-modules/storybook/commit/dd7ab0f02a5e39630e222fe020db309ee0d6432a))


### 🏡 Chore

* dedupe minimark for @nuxt/content ([#1232](https://github.com/nuxt-modules/storybook/issues/1232)) ([b6b6dfd](https://github.com/nuxt-modules/storybook/commit/b6b6dfd0e1d1b540345cd20273879323da148832))
* **deps:** update dependency h3 to v2 ([#1127](https://github.com/nuxt-modules/storybook/issues/1127)) ([d33ef23](https://github.com/nuxt-modules/storybook/commit/d33ef23fdf46a45bda09f4b7270fdfa30a9c796b))


### 🤖 CI

* **release:** move to release-please ([#1236](https://github.com/nuxt-modules/storybook/issues/1236)) ([979f801](https://github.com/nuxt-modules/storybook/commit/979f801087b92d6dcaaa4eefa8f327de5583a70a))

### ❤️ Contributors

* Julien Huang ([@huang-julien](https://github.com/huang-julien))
* Nestor Vera ([@hacknug](https://github.com/hacknug))
* Daniel Roe ([@danielroe](https://github.com/danielroe))

## [11.0.1](https://github.com/nuxt-modules/storybook/compare/v11.0.0...v11.0.1) (2026-12-14)


### 🩹 Fixes

* **addon:** set global __NUXT__ config before story files are imported ([#1228](https://github.com/nuxt-modules/storybook/issues/1228)) ([a0fbe6c](https://github.com/nuxt-modules/storybook/commit/a0fbe6c271b84b442929d8e7f0f0a7e85093dbb6))
* only redirect `h3` to the project's h3 for project code and the addon ([#1225](https://github.com/nuxt-modules/storybook/issues/1225)) ([1ce53fb](https://github.com/nuxt-modules/storybook/commit/1ce53fb4c9dff015ebcb4b9046f68391084d3498))
* **module:** use vite devtools dock when possible ([#1227](https://github.com/nuxt-modules/storybook/issues/1227)) ([9edced4](https://github.com/nuxt-modules/storybook/commit/9edced4ce3b8b2993bbae305a56c9a0e193640b5))


### 📖 Documentation

* replace nuxi with nuxt and scaffold e2e with create-nuxt ([#1058](https://github.com/nuxt-modules/storybook/issues/1058)) ([d718c1e](https://github.com/nuxt-modules/storybook/commit/d718c1e0bee5468b95016a3ffc9406b65b1a5dcf))

### ❤️ Contributors

* Tobias Diez ([@tobiasdiez](https://github.com/tobiasdiez))
* Julien Huang ([@huang-julien](https://github.com/huang-julien))

## [11.0.0](https://github.com/nuxt-modules/storybook/compare/v11.0.0-alpha.2...v11.0.0) (2026-12-06)


### 🚀 Enhancements

* re-export the mocks from the module ([#1215](https://github.com/nuxt-modules/storybook/issues/1215)) ([bd970ea](https://github.com/nuxt-modules/storybook/commit/bd970ea1c714e53f45bfa28ca7b239021daa294d))
* **addon:** allow to disable specific modules ([#1216](https://github.com/nuxt-modules/storybook/issues/1216)) ([b5c964a](https://github.com/nuxt-modules/storybook/commit/b5c964a95aa815803c920b148a39b025311fc321))


### 🩹 Fixes

* **addon:** replace nuxt's `#build/fetch` template to support nuxt 4.7 ([#1202](https://github.com/nuxt-modules/storybook/issues/1202)) ([15912ec](https://github.com/nuxt-modules/storybook/commit/15912ecaea79baea63b75a0b849f183d7ea3a655))
* support Nuxt 5 in storybook build and embedded mode ([#1203](https://github.com/nuxt-modules/storybook/issues/1203)) ([1e785d4](https://github.com/nuxt-modules/storybook/commit/1e785d4fdf5aa46cc994f62815eeca6cd4d889a5))
* expose only app and public runtime config to preview ([#1219](https://github.com/nuxt-modules/storybook/issues/1219)) ([49a8322](https://github.com/nuxt-modules/storybook/commit/49a832258d2496d8ec673e10abc5640cdaa699fa))
* remove cores and allow only servable dirs ([#1221](https://github.com/nuxt-modules/storybook/issues/1221)) ([5a2d633](https://github.com/nuxt-modules/storybook/commit/5a2d6330b7e9fce91257fc794a796116779c8635))


### 📖 Documentation

* change next install to latest ([#1195](https://github.com/nuxt-modules/storybook/issues/1195)) ([708fbfd](https://github.com/nuxt-modules/storybook/commit/708fbfdded75f2388903f48d7e5368c037f21304))
* mention the difference beyween registerEndoints and MSW ([#1209](https://github.com/nuxt-modules/storybook/issues/1209)) ([301d41f](https://github.com/nuxt-modules/storybook/commit/301d41f5ab4584198415d0d2cf9c4add8c58171b))
* add missing breaking changes ([#1208](https://github.com/nuxt-modules/storybook/issues/1208)) ([575bd76](https://github.com/nuxt-modules/storybook/commit/575bd76d1150de31b0aafdafa1b9ef90a9aa5744))
* swap v11 and v10 docs ([#1194](https://github.com/nuxt-modules/storybook/issues/1194)) ([25286c0](https://github.com/nuxt-modules/storybook/commit/25286c0365634c652810b024ffc26e24f819128e))


### 🏡 Chore

* **deps:** lock file maintenance ([#1193](https://github.com/nuxt-modules/storybook/issues/1193)) ([c6ade79](https://github.com/nuxt-modules/storybook/commit/c6ade79d33a180fc9e35fa5d7e6b1c1be8c3cc18))
* **deps:** update Storybook dependencies to 11 ([#1196](https://github.com/nuxt-modules/storybook/issues/1196)) ([e23a50d](https://github.com/nuxt-modules/storybook/commit/e23a50d089f9114aecf459962322a6b3cb14c174))
* **deps:** pin dependency lru-cache to 11.5.4 ([#1197](https://github.com/nuxt-modules/storybook/issues/1197)) ([fe06b62](https://github.com/nuxt-modules/storybook/commit/fe06b62c1b6338c0d9643356853a825add9aad4e))
* **deps:** update dependency storybook to v11 ([#1199](https://github.com/nuxt-modules/storybook/issues/1199)) ([f4b9897](https://github.com/nuxt-modules/storybook/commit/f4b9897db0fb892b97ab61df58cdbfa686971de4))
* **deps:** update dependency unctx to v3 ([#1200](https://github.com/nuxt-modules/storybook/issues/1200)) ([3b6776b](https://github.com/nuxt-modules/storybook/commit/3b6776b0741b9aebbddc810d7e17235f2dce0d1b))
* set min age release for pnpm and renovate ([#1201](https://github.com/nuxt-modules/storybook/issues/1201)) ([0743397](https://github.com/nuxt-modules/storybook/commit/07433972d9c879e383cf8c93c2578a7bb9c8d00d))
* **deps:** update dependency minimark to v1 ([#1118](https://github.com/nuxt-modules/storybook/issues/1118)) ([df8e998](https://github.com/nuxt-modules/storybook/commit/df8e99844a1d2d9fc77a4f1fa5a1d850f6a46b9c))
* **deps:** set nuxt related deps as peerdependencies ([#1207](https://github.com/nuxt-modules/storybook/issues/1207)) ([3ffd4fc](https://github.com/nuxt-modules/storybook/commit/3ffd4fc6e01a1362a4047e53a9cc363262ba533c))
* **deps:** pin dependencies ([#1210](https://github.com/nuxt-modules/storybook/issues/1210)) ([3b97459](https://github.com/nuxt-modules/storybook/commit/3b97459d21ae3198828abdd17ad3aba8baae1b5b))
* set peer deps of sb to 11 to 12 ([#1211](https://github.com/nuxt-modules/storybook/issues/1211)) ([65c35b7](https://github.com/nuxt-modules/storybook/commit/65c35b7a24376cb466ed0182a4af0ecddd9edb8f))
* **deps:** update all non-major dependencies ([#1082](https://github.com/nuxt-modules/storybook/issues/1082)) ([b8e5114](https://github.com/nuxt-modules/storybook/commit/b8e5114a702d05ebc3affeb82dc6a57a33840b47))
* **deps:** update all non-major dependencies ([#1214](https://github.com/nuxt-modules/storybook/issues/1214)) ([ef3dea1](https://github.com/nuxt-modules/storybook/commit/ef3dea1872c9fc3c49dba03721a0375359220f0b))
* **deps:** update dependency vue-router to v5.6.1 ([#1217](https://github.com/nuxt-modules/storybook/issues/1217)) ([04716dd](https://github.com/nuxt-modules/storybook/commit/04716dd9bb79e1953f83faa83572e17b67687f4b))
* **deps:** update all non-major dependencies to v18.15.6 ([#1218](https://github.com/nuxt-modules/storybook/issues/1218)) ([bae7505](https://github.com/nuxt-modules/storybook/commit/bae7505ca59ae49924cba0b75983ef1572fef03d))
* **deps:** update dependency @chromatic-com/storybook to ^5.6.1 ([#1198](https://github.com/nuxt-modules/storybook/issues/1198)) ([d45fde4](https://github.com/nuxt-modules/storybook/commit/d45fde441d2c85a3768cd121f201582185151137))
* **deps:** update dependency @nuxtjs/i18n to v10.8.0 ([#1220](https://github.com/nuxt-modules/storybook/issues/1220)) ([c7d1f52](https://github.com/nuxt-modules/storybook/commit/c7d1f52555d69eb5b612b62726c7075aca51d0a1))


### 🤖 CI

* run CI and E2E in both Nuxt 4 and 5 ([#1204](https://github.com/nuxt-modules/storybook/issues/1204)) ([eba8086](https://github.com/nuxt-modules/storybook/commit/eba8086b3eb93d9b4b4592ed0d7082c43878bf39))
* split pkg.pr.new releases and the actual npm release channel ([#1222](https://github.com/nuxt-modules/storybook/issues/1222)) ([446ca95](https://github.com/nuxt-modules/storybook/commit/446ca9511074f81c80afc2482f7eb93135f5048b))

### ❤️ Contributors

* Julien Huang ([@huang-julien](https://github.com/huang-julien))

## [11.0.0-alpha.2](https://github.com/nuxt-modules/storybook/compare/v11.0.0-alpha.1...v11.0.0-alpha.2) (2026-11-22)


### 🚀 Enhancements

* **addon:** add import parser ([#1188](https://github.com/nuxt-modules/storybook/issues/1188)) ([bbd5c3d](https://github.com/nuxt-modules/storybook/commit/bbd5c3da3cf8949320d761a895bd2f43cec8c734))


### 🩹 Fixes

* **addon:** fix `mockComponent` breaking types ([#1189](https://github.com/nuxt-modules/storybook/issues/1189)) ([c4434f9](https://github.com/nuxt-modules/storybook/commit/c4434f95b068796317fafef6303ad61aa143bc90))

### ❤️ Contributors

* Julien Huang ([@huang-julien](https://github.com/huang-julien))

## [11.0.0-alpha.1](https://github.com/nuxt-modules/storybook/compare/v10.0.0...v11.0.0-alpha.1) (2026-11-19)


### ⚠ BREAKING CHANGES

* set compatibility with Nuxt 4 and 5, vite 6.3+ for the module ([#1186](https://github.com/nuxt-modules/storybook/issues/1186)) ([e932455](https://github.com/nuxt-modules/storybook/commit/e9324551a91f3e50a0b50226eca8b2cd0dceb021))


### 🚀 Enhancements

* update Storybook to v11 ([#1131](https://github.com/nuxt-modules/storybook/issues/1131)) ([c3515c6](https://github.com/nuxt-modules/storybook/commit/c3515c6c8510633e25d2cb6ac53c7085c8f39088))
* reset preset , remove runtime mocks ([#1102](https://github.com/nuxt-modules/storybook/issues/1102)) ([2e46e08](https://github.com/nuxt-modules/storybook/commit/2e46e08be7084fed37017dfa4f178b233af90705))
* rewrite preview runtime ([#1104](https://github.com/nuxt-modules/storybook/issues/1104)) ([9144a32](https://github.com/nuxt-modules/storybook/commit/9144a3298356a8810524903619cb75d2ff4b013d))
* add autoimport mock API ([#1143](https://github.com/nuxt-modules/storybook/issues/1143)) ([f4b3f8c](https://github.com/nuxt-modules/storybook/commit/f4b3f8cf40e314a4c1e07abceab93d6184b1d5d9))
* add mockComponent ([#1149](https://github.com/nuxt-modules/storybook/issues/1149)) ([f9c8ef1](https://github.com/nuxt-modules/storybook/commit/f9c8ef1e98737648d9e352eb3aa655b9edfbb287))
* add registerEndpoints ([#1155](https://github.com/nuxt-modules/storybook/issues/1155)) ([134ce2c](https://github.com/nuxt-modules/storybook/commit/134ce2c94fc413deb05d851f8be8d39a2da17c5a))
* provide CSF v4 support ([#1166](https://github.com/nuxt-modules/storybook/issues/1166)) ([726985a](https://github.com/nuxt-modules/storybook/commit/726985a386a865f3e14cf365852d60218998c558))
* **module:** serve Storybook through the vite plugin ([#1167](https://github.com/nuxt-modules/storybook/issues/1167)) ([5fc7493](https://github.com/nuxt-modules/storybook/commit/5fc74932f5fef2fde417ba3933973ea1519c6a03))
* **addon:** track mcok errors in docs ([#1172](https://github.com/nuxt-modules/storybook/issues/1172)) ([c6ecb26](https://github.com/nuxt-modules/storybook/commit/c6ecb264c0f38c1abf78744d10c9359927733ab8))
* move CSF3 to CSF4 in docs and templates ([#1174](https://github.com/nuxt-modules/storybook/issues/1174)) ([ddcb1cb](https://github.com/nuxt-modules/storybook/commit/ddcb1cbd7049d2d4a196d914f3cf9654dd53f31d))
* **addon:** mock functions in story hooks ([#1178](https://github.com/nuxt-modules/storybook/issues/1178)) ([c257e48](https://github.com/nuxt-modules/storybook/commit/c257e481c1978840fe25a3763f1d10196b0d2e40))
* **addon:** add storybook to PluginEnvContext ([#1183](https://github.com/nuxt-modules/storybook/issues/1183)) ([d6b0cc3](https://github.com/nuxt-modules/storybook/commit/d6b0cc3176d16a5b02b1ea8f88fc77b8e5c1e886))


### 🩹 Fixes

* **addon:** remove unused optimized deps ([#1135](https://github.com/nuxt-modules/storybook/issues/1135)) ([dea6edc](https://github.com/nuxt-modules/storybook/commit/dea6edcc68fce01fed2d65ed838b581f65bdf59f))
* **addon:** use Nuxt's app context for Nuxt 4.6 compatibility ([#1139](https://github.com/nuxt-modules/storybook/issues/1139)) ([#1142](https://github.com/nuxt-modules/storybook/issues/1142)) ([cfc8124](https://github.com/nuxt-modules/storybook/commit/cfc8124b2708426df285ea3817cc6122d8f5ab42))
* mockNuxtImport type ([#1148](https://github.com/nuxt-modules/storybook/issues/1148)) ([d591da9](https://github.com/nuxt-modules/storybook/commit/d591da93da147d71f1573892c7bae95c8aa53c23))
* generate app id for canvas without id ([#1147](https://github.com/nuxt-modules/storybook/issues/1147)) ([7e512f9](https://github.com/nuxt-modules/storybook/commit/7e512f9b5bfb13c989b521ba235737147fc12d12))
* keep mockNuxtImport names typed when an auto-import is unresolved ([#1150](https://github.com/nuxt-modules/storybook/issues/1150)) ([abd2784](https://github.com/nuxt-modules/storybook/commit/abd27843bbe897a1e341196975bc2c673f8178f2))
* remove dev override and nuxt test utils module ([#1156](https://github.com/nuxt-modules/storybook/issues/1156)) ([12cc6b3](https://github.com/nuxt-modules/storybook/commit/12cc6b34c45f8801b73e9c12348e1bcda8035178))
* remove nuxt ssr plugins ([#1158](https://github.com/nuxt-modules/storybook/issues/1158)) ([b5f756f](https://github.com/nuxt-modules/storybook/commit/b5f756f9db950c7280eb7247e7911b3f6af818b8))
* **addon:** show SB error on all non-user swallowed errors ([#1176](https://github.com/nuxt-modules/storybook/issues/1176)) ([76ffec2](https://github.com/nuxt-modules/storybook/commit/76ffec26df20c9f80a15e0e531bb79d9b844be8a))
* **docs:** add remark-emoji dep ([#1180](https://github.com/nuxt-modules/storybook/issues/1180)) ([5522c04](https://github.com/nuxt-modules/storybook/commit/5522c0457a853591fe65a5c1e476e813cad64674))
* **docs:** move back to takumi ([#1181](https://github.com/nuxt-modules/storybook/issues/1181)) ([22f5739](https://github.com/nuxt-modules/storybook/commit/22f57396c9976e2f3713a8124c373376eb1ef3c4))


### 📖 Documentation

* add documentation version switch ([#1175](https://github.com/nuxt-modules/storybook/issues/1175)) ([026b485](https://github.com/nuxt-modules/storybook/commit/026b4854981e2458982104f5b33b6d5b6e1be184))
* update the whole documentation ([#1182](https://github.com/nuxt-modules/storybook/issues/1182)) ([ea0d3e5](https://github.com/nuxt-modules/storybook/commit/ea0d3e5c9e7ac09798b22caf6d07838d23210740))


### 🏡 Chore

* **deps:** pin dependency @vitejs/plugin-vue to v6.0.7 ([#1112](https://github.com/nuxt-modules/storybook/issues/1112)) ([980276f](https://github.com/nuxt-modules/storybook/commit/980276f990ce1b6d2b83c3e0091c3728cb76f3a7))
* **deps:** update dependency @vueuse/core to v15 ([#1114](https://github.com/nuxt-modules/storybook/issues/1114)) ([ae06e4b](https://github.com/nuxt-modules/storybook/commit/ae06e4b885f59d801c46e6a3b1c6373141997f11))
* **deps:** update dependency chalk to v6 ([#1115](https://github.com/nuxt-modules/storybook/issues/1115)) ([26d448d](https://github.com/nuxt-modules/storybook/commit/26d448d8c5fc10759d7a24ae6f0aef942b8d719a))
* **deps:** update storybook packages ([#1113](https://github.com/nuxt-modules/storybook/issues/1113)) ([df3beea](https://github.com/nuxt-modules/storybook/commit/df3beea7f01e370eb82acc43ca9b08e4ebe32144))
* **deps:** update dependency changelogithub to v15 ([#1116](https://github.com/nuxt-modules/storybook/issues/1116)) ([5f7e15b](https://github.com/nuxt-modules/storybook/commit/5f7e15ba16212787f3739ef2305ebf3c77e2ca3e))
* **deps:** update dependency chromatic to v18 ([#1117](https://github.com/nuxt-modules/storybook/issues/1117)) ([2676332](https://github.com/nuxt-modules/storybook/commit/26763320e45c23c74bd34516b5049074dfb990b8))
* **deps:** update dependency oxlint-tsgolint to v7 ([#1119](https://github.com/nuxt-modules/storybook/issues/1119)) ([f2d6ea1](https://github.com/nuxt-modules/storybook/commit/f2d6ea162890ebcbc5a8c4bf10d205af8fa2d8e7))
* **deps:** update dependency pinia to v4 ([#1120](https://github.com/nuxt-modules/storybook/issues/1120)) ([b7146f2](https://github.com/nuxt-modules/storybook/commit/b7146f22de8da8efb6ffe689e9923803aa7f5c47))
* **deps:** update dependency release-it to v21 ([#1121](https://github.com/nuxt-modules/storybook/issues/1121)) ([dcf609a](https://github.com/nuxt-modules/storybook/commit/dcf609a513048588d8e2ebabdd8ebb5fc27c8536))
* **deps:** update dependency unctx to v3 ([#1123](https://github.com/nuxt-modules/storybook/issues/1123)) ([f8d4680](https://github.com/nuxt-modules/storybook/commit/f8d46806f4bdc4922b1ca05706b2ceb03c1de618))
* **deps:** update dependency vite-plugin-inspect to v12 ([#1124](https://github.com/nuxt-modules/storybook/issues/1124)) ([9a47d08](https://github.com/nuxt-modules/storybook/commit/9a47d08f00b1e2e14bc4324764c07bf72309454a))
* **deps:** update vitest monorepo to v5 ([#1126](https://github.com/nuxt-modules/storybook/issues/1126)) ([c56e5ec](https://github.com/nuxt-modules/storybook/commit/c56e5ecfb7a7feb64af1a0e0440072309fd19b9d))
* **deps:** update pnpm to v12 ([#1125](https://github.com/nuxt-modules/storybook/issues/1125)) ([c83c2fd](https://github.com/nuxt-modules/storybook/commit/c83c2fd94e1777b9874dc72e60ff3e03d10de4e0))
* **deps:** update dependency storybook to ^11.0.0-alpha.1 ([#1132](https://github.com/nuxt-modules/storybook/issues/1132)) ([58b5984](https://github.com/nuxt-modules/storybook/commit/58b5984f141640acd89d0c3f826c1261fb799ba3))
* **deps:** update storybook packages to ^11.0.0-alpha.2 ([#1133](https://github.com/nuxt-modules/storybook/issues/1133)) ([ff683bd](https://github.com/nuxt-modules/storybook/commit/ff683bda9f1d3136536716d1f8a0eeec1660d31a))
* **deps:** update dependency h3-next to v2 ([#1128](https://github.com/nuxt-modules/storybook/issues/1128)) ([c0cd5bf](https://github.com/nuxt-modules/storybook/commit/c0cd5bf53acbe8b79ab06fd6c4bf361345b31e38))
* fully move to oxfmt ([#1157](https://github.com/nuxt-modules/storybook/issues/1157)) ([43977fc](https://github.com/nuxt-modules/storybook/commit/43977fcd5101e3e73698da548989be1101f05dd2))
* **deps:** pin dependency unimport to v6.3.0 ([#1152](https://github.com/nuxt-modules/storybook/issues/1152)) ([fba3da5](https://github.com/nuxt-modules/storybook/commit/fba3da536a725b288e49b380224ac9d2043fa262))
* **deps:** update dependency @nuxt/devtools-kit to v4 ([#1154](https://github.com/nuxt-modules/storybook/issues/1154)) ([92f392e](https://github.com/nuxt-modules/storybook/commit/92f392e7d2169ced9227740eaa2131fa15a21154))
* **deps:** update dependency @nuxt/fonts to v1 ([#1159](https://github.com/nuxt-modules/storybook/issues/1159)) ([56c5903](https://github.com/nuxt-modules/storybook/commit/56c5903434de960852280e076824b16cb4a8a964))
* **deps:** update dependency happy-dom to v21 ([#1160](https://github.com/nuxt-modules/storybook/issues/1160)) ([5cca0cf](https://github.com/nuxt-modules/storybook/commit/5cca0cf9839caba8494a423c27476d701a9b0de8))
* **deps:** update dependency magic-string to v1 ([#1161](https://github.com/nuxt-modules/storybook/issues/1161)) ([17e3fe6](https://github.com/nuxt-modules/storybook/commit/17e3fe64952fd7cfff6119520422aa8dbf0df0fd))
* **deps:** update dependency node to v26 ([#1162](https://github.com/nuxt-modules/storybook/issues/1162)) ([22f90a0](https://github.com/nuxt-modules/storybook/commit/22f90a004771257e2c2425667d917b8587e193b0))
* **deps:** lock file maintenance ([#1081](https://github.com/nuxt-modules/storybook/issues/1081)) ([2be7f2f](https://github.com/nuxt-modules/storybook/commit/2be7f2f2108bf849d6f27db3effdd438eadc6776))
* **deps:** update storybook packages ([#1153](https://github.com/nuxt-modules/storybook/issues/1153)) ([ba2ebfd](https://github.com/nuxt-modules/storybook/commit/ba2ebfd925ea475639fee0c3ca6bdc5ef5f3e8e9))
* **deps:** update dependency unimport to v7 ([#1165](https://github.com/nuxt-modules/storybook/issues/1165)) ([25b3f85](https://github.com/nuxt-modules/storybook/commit/25b3f85280353bf1391b5df45a302a4d21b80cc5))
* remove module csf 4 export ([#1168](https://github.com/nuxt-modules/storybook/issues/1168)) ([fe4903a](https://github.com/nuxt-modules/storybook/commit/fe4903a56571e54bf692f919abb4ab17af1fdd41))
* **docs:** bump nuxt-og-image ([#1169](https://github.com/nuxt-modules/storybook/issues/1169)) ([6957eab](https://github.com/nuxt-modules/storybook/commit/6957eabed4b759073f5f668a5e6ddbea5e22bfa5))
* use Node.js 26 for Netlify to fix pnpm install ([#1171](https://github.com/nuxt-modules/storybook/issues/1171)) ([7f656df](https://github.com/nuxt-modules/storybook/commit/7f656df26a6f3abcd7dc9a778decaef690e6475b))
* **deps:** update dependency @takumi-rs/core to v2 ([#1087](https://github.com/nuxt-modules/storybook/issues/1087)) ([0586b64](https://github.com/nuxt-modules/storybook/commit/0586b64edca43e358d11bf458ca0ef677575fee4))
* update storybook 11 to beta 3 ([#1173](https://github.com/nuxt-modules/storybook/issues/1173)) ([2efc18a](https://github.com/nuxt-modules/storybook/commit/2efc18ae3b3c4a9c72856c359edf25bd37af411d))
* remove wtf this is ([#1177](https://github.com/nuxt-modules/storybook/issues/1177)) ([58e293a](https://github.com/nuxt-modules/storybook/commit/58e293af9554b289fefb125edbcbe99081fc73ee))
* **docs:** update docs dependencies and move to Nuxt 5 ([#1179](https://github.com/nuxt-modules/storybook/issues/1179)) ([7d78472](https://github.com/nuxt-modules/storybook/commit/7d784724de22708bf6f786a44af69abd8c235174))
* set compatibility with Nuxt 4 and 5, vite 6.3+ for the module ([#1186](https://github.com/nuxt-modules/storybook/issues/1186)) ([e932455](https://github.com/nuxt-modules/storybook/commit/e9324551a91f3e50a0b50226eca8b2cd0dceb021))


### 🤖 CI

* set SB version to 11 alpha ([#1144](https://github.com/nuxt-modules/storybook/issues/1144)) ([9d6edb0](https://github.com/nuxt-modules/storybook/commit/9d6edb00bbf1a77cfc9a453383e12ae7db44c0d3))
* drop corepack in release workflow ([#1170](https://github.com/nuxt-modules/storybook/issues/1170)) ([8a468bd](https://github.com/nuxt-modules/storybook/commit/8a468bd6e7628ba3a6d01d5ba12a8d175d447253))
* **release:** make alpha beta releases release as "next" ([#1185](https://github.com/nuxt-modules/storybook/issues/1185)) ([aca3618](https://github.com/nuxt-modules/storybook/commit/aca36185ecea5c2df62b99b632cbdec680200e1d))

### ❤️ Contributors

* Julien Huang ([@huang-julien](https://github.com/huang-julien))
* Daniel Roe ([@danielroe](https://github.com/danielroe))
* Damian Głowala ([@DamianGlowala](https://github.com/DamianGlowala))

## [10.0.4](https://github.com/nuxt-modules/storybook/compare/v10.0.3...v10.0.4) (2026-11-24)


### 🩹 Fixes

* pass the `host` option to the storybook dev server ([#1164](https://github.com/nuxt-modules/storybook/issues/1164)) ([5500c8f](https://github.com/nuxt-modules/storybook/commit/5500c8fbedbf7d459ceeb6909746eb77bda2fcc3))
* support nuxt 4.7 changes ([#1191](https://github.com/nuxt-modules/storybook/issues/1191)) ([8103916](https://github.com/nuxt-modules/storybook/commit/8103916fcce3299549cc97e5d75e20e79aae7edd))

### ❤️ Contributors

* Columbus Labs ([@ColumbusLabs](https://github.com/ColumbusLabs))
* Julien Huang ([@huang-julien](https://github.com/huang-julien))

## [10.0.3](https://github.com/nuxt-modules/storybook/compare/v10.0.2...v10.0.3) (2026-10-18)


### 🩹 Fixes

* generate key for bare canvas element ([#1145](https://github.com/nuxt-modules/storybook/issues/1145)) ([6fd8f28](https://github.com/nuxt-modules/storybook/commit/6fd8f2838b2d1e244cee599f9b473a814381db71))

### ❤️ Contributors

* Julien Huang ([@huang-julien](https://github.com/huang-julien))

## [10.0.2](https://github.com/nuxt-modules/storybook/compare/v10.0.1...v10.0.2) (2026-10-16)


### 🩹 Fixes

* **addon:** use Nuxt's app context for Nuxt 4.6 compatibility ([#1139](https://github.com/nuxt-modules/storybook/issues/1139)) ([f04a310](https://github.com/nuxt-modules/storybook/commit/f04a3108af2a0bc7a6617cac6cdd3e5a609a7a52))

### ❤️ Contributors

* NaokiHaba ([@naokihaba](https://github.com/naokihaba))
* Julien Huang ([@huang-julien](https://github.com/huang-julien))

## [10.0.1](https://github.com/nuxt-modules/storybook/compare/v10.0.0...v10.0.1) (2026-10-10)


### 🩹 Fixes

* resolve /_nuxt self-proxy loop when storybook runs embedded in nuxt dev ([#1136](https://github.com/nuxt-modules/storybook/issues/1136)) ([e75b9ff](https://github.com/nuxt-modules/storybook/commit/e75b9ff026d9c0a798f8d1f826fc01136c14e803))

### ❤️ Contributors

* Julien Huang ([@huang-julien](https://github.com/huang-julien))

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
