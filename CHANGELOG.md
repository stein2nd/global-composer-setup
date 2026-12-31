# Changelog

## Unreleased

## v1.2.4: 2026-12-31

### Changed

* LICENSE の GPL テンプレートを置き換え、著作権 (C) `2026 Koutarou ISHIKAWA` とプログラム名を明記 (tarball 同梱)。
* 仕様準拠テスト結果 ([docsMod/test-results.md](./docsMod/test-results.md)) の最終実行日を **2026-12-31** に更新 (`npm test` 再実行)。
* 開発依存 `@s2j/docs-linter` を ^1.0.44 に更新。CLI (`bin/` / `dist/` / `src/`) の契約は v1.2.0のまま。

## v1.2.3: 2026-12-31

### Added

* `version:check:lock` / `version:sync:lock` — `package.json` と `package-lock.json` のルートバージョンを同期・検証 ([scripts/sync-package-lock-version.mjs](./scripts/sync-package-lock-version.mjs))。

### Fixed

* v1.2.2時点で `package-lock.json` のルートバージョン (`version` / `packages[""].version`) が `1.2.1` のまま残る不整合を解消。

### Changed

* 開発依存を更新 (`@s2j/docs-linter` ^1.0.42、`globals` ^17.15.1、`typescript-eslint` ^8.79.0、`vite` ^8.4.6)。CLI (`bin/` / `dist/` / `src/`) の契約は v1.2.0のまま。

## v1.2.2: 2026-12-21

### Changed

* mod-s-clui (Issue `#3`〜`#6`) 実装修正・検証後のパッチ。CLUI 契約は v1.2.0のまま。[docs/usage.md](./docs/usage.md) / README の G8 (8サブコマンド写し) は後続。
* 開発依存を更新 (`@s2j/docs-linter` ^1.0.41、`@types/node` ^26.6.12、`@typescript/native` ^7.1.2、`eslint` ^10.17.0、`prettier` ^3.10.3、`typescript-eslint` ^8.76.0、`vite` ^8.4.4)。
* `.gitignore` で `.cursor/rules/` を共有用として追跡可能にする。

## v1.2.1: 2026-12-09

### Changed

* 開発依存を更新 (`@s2j/docs-linter` ^1.0.39、`eslint-config-prettier` ^10.2.0、`globals` ^17.15.0、`prettier` ^3.10.2、`typescript-eslint` ^8.75.0、`vite` ^8.4.2)。CLI (`bin/` / `dist/` / `src/`) の契約は v1.2.0のまま。
* README の Vite バッジを **8.4** に合わせる。

## v1.2.0: 2026-12-01

### Added

* `check [--format group|json]` — `json` 時は `schemaVersion: 1` のラッパー JSON を stdout のみに出力 ([cli-json.md](./docs/cli-json.md))。
* `list [--format text|json]` — `json` 時は `composerHome` / `setupDir` / `packages[]` を出力。
* `upgrade <vendor/package> [--to <semver>] [--dev]` — 単体 manifest 更新と `composer global require`。
* `remove <vendor/package> [--dev] [--keep-global]` — `user-deps` 削除、sync、`composer global remove`。
* Golden / ユニットテスト (`CHECK-JSON-*`、`LIST-*`、`CLI-S01`〜`04`、`UPGRADE-01`、remove-policy)。

### Changed

* `check` 無引数は CCU `--format group` を明示 (挙動は従来どおり)。
* `USAGE` と [docs/cli.md](./docs/cli.md) にサブコマンド8本を反映 (`usage.md` / README の利用者向け写しは G8ゲート後)。

## v1.1.1: 2026-11-26

### Changed

* 仕様準拠テストが生成する `docsMod/test-results.md` を、条件文言の整備と `afterAll` での `textlint --fix` により Docs Linter (`lint:docs`) と整合させる。
* `test/manual-tests.json` の実機テスト記録を統一 (ツール名は `名前 vバージョン`、Composer の `path` など設定識別子はコードスパン)。`test-results.md` 冒頭に同旨の注記を追加。

### Fixed

* GitHub Actions `lint-docs` が `docsMod/test-results.md` の prh 違反で落ちる問題。

## v1.1.0: 2026-11-26

### Changed

* `engines.node` と README の Node 下限を **v22.12** に引き上げ (Docs Linter と同様。CI は Node v24のまま)。
* 仕様正本を `docs/` に移し、`docsMod/` は進行記録 (`modification.md` / `status.md` / `test-results.md`) と今後の仕様改変用に残す。
* Vite 設定を `vite.config.mts` に移行。ビルドターゲットを `node22`、Rolldown の `codeSplitting: false` に更新。
* E2E サンドボックスで Packagist を無効化し、CCU を `test/fixtures/composer-check-updates` の パスリポジトリから解決 (オフラインでも `npm test` が通る)。
* `.textlintrc.json` の allowlist に `global-composer` を追加 (prh の誤検出を回避)。
* `lint:docs` の対象を `docs/` と `docsMod/*.md` に整理。
* 開発依存を更新 (`@s2j/docs-linter` ^1.0.35、`@types/node` ^26.6.11、`typescript-eslint` ^8.74.0、`vitest` ^5.1.2)。

### Fixed

* CJS ビルドで `import.meta.url` が無効化される問題。`package-root` は `process.argv[1]` のみから package root を解決する。

## v1.0.11: 2026-11-20

### Changed

* 開発依存を更新 (`@s2j/docs-linter` ^1.0.34、`eslint` ^10.15.0、`prettier` ^3.10.1、`typescript-eslint` ^8.73.0、`vite` ^8.3.8、`vitest` ^5.1.1)。CLI (`bin/` / `dist/` / `src/`) の振る舞いは v1.0.10のまま。

## v1.0.10: 2026-11-07

### Changed

* GitHub Actions (`CI` / `Lint Docs`) で runner を `ubuntu-24.04` に固定し、`actions/checkout@v5` と `actions/setup-node@v5` を採用。CI 用 Node.js を `24` に更新 (ランナー非推奨と `ubuntu-latest` 移行の注釈を解消)。
* CLI (`bin/` / `dist/` / `src/`) の振る舞いは v1.0.9のまま。

## v1.0.9: 2026-11-05

### Changed

* 開発依存を更新 (`@s2j/docs-linter` ^1.0.32、`@types/node` ^26.6.6、`eslint` ^10.14.0、`globals` ^17.14.0、`typescript-eslint` ^8.72.1、`vite` ^8.3.6、`vitest` ^5.1.0)。
* `composer.lock` を現行 Composer で再生成 (lock メタデータのみ。依存パッケージは v1.0.8のまま)。
* CLI (`bin/` / `dist/` / `src/`) の振る舞いは v1.0.8のまま。

## v1.0.8: 2026-10-24

### Changed

* 開発依存を更新 (`@s2j/docs-linter` ^1.0.30、`eslint` ^10.13.0、`typescript-eslint` ^8.72.0、`vite` ^8.3.5、`vitest` ^5.0.5)。CLI (`bin/` / `dist/` / `src/`) の振る舞いは v1.0.7のまま。

## v1.0.7: 2026-10-15

### Changed

* 開発依存を更新 (`@s2j/docs-linter` ^1.0.29、`@types/node` ^26.6.5、`eslint` ^10.12.0、`prettier` ^3.9.10、`typescript-eslint` ^8.71.2、`vite` ^8.3.4、`vitest` ^5.0.4)。CLI (`bin/` / `dist/` / `src/`) の振る舞いは v1.0.6のまま。

## v1.0.6: 2026-10-02

### Changed

* `.vscode/settings.json` で `json.schemaDownload.enable` を有効にし、廃止された `npm.enableScriptExplorer` を外す。
* 開発依存を更新 (`@s2j/docs-linter` ^1.0.26、`@types/node` ^26.6.4、`globals` ^17.13.0、`typescript-eslint` ^8.71.0、`vite` ^8.3.2、`vitest` ^5.0.3)。CLI (`bin/` / `dist/` / `src/`) の振る舞いは v1.0.5のまま。

## v1.0.5: 2026-09-26

### Changed

* README の Vite バッジを `8.3` に追従。
* `composer.json` で CCU プラグイン (`webworkerjoshua/composer-check-updates`) を `allow-plugins` する。
* `composer.lock` をリポジトリ管理対象にする。
* 開発依存を更新 (`@s2j/docs-linter` ^1.0.25、`@types/node` ^26.6.3、`eslint` ^10.11.0、`prettier` ^3.9.9、`typescript-eslint` ^8.70.1、`vite` ^8.3.1、`vitest` ^5.0.2)。CLI (`bin/` / `dist/` / `src/`) の振る舞いは v1.0.4のまま。

## v1.0.4: 2026-09-09

### Changed

* README に Vite バッジ (`8.2`) を追加。
* 開発依存を更新 (`@s2j/docs-linter` ^1.0.24、`@types/node` ^26.5.0、`eslint` ^10.10.0、`globals` ^17.12.0、`typescript-eslint` ^8.70.0、`vitest` ^5.0.0)。CLI (`bin/` / `dist/` / `src/`) の振る舞いは v1.0.3のまま。

## v1.0.3: 2026-08-31

### Changed

* README の macOS バッジを `26.6.2` に追従。
* 開発依存を更新 (`@s2j/docs-linter` ^1.0.23、`@types/node` ^26.4.0、`eslint` ^10.9.1、`typescript-eslint` ^8.68.0、`vite` ^8.2.2、`vitest` ^4.1.11)。CLI (`bin/` / `dist/` / `src/`) の振る舞いは v1.0.2のまま。

## v1.0.2: 2026-08-17

### Changed

* README の macOS バッジを `26.6.1` に追従。
* `package.json` から `private: true` を外す。CLI (`bin/` / `dist/` / `src/`) の振る舞いは v1.0.1のまま。
* NAM-03: `package.json` が npm publish 可能 (`private` ではない) であることを確認する。

## v1.0.1: 2026-08-16

### Added

* Packagist に `stein2nd/global-composer` を初回 submit。GitHub Hook で tag push が自動クロールされる。
* `.cursor/` (`allowlist.json`) をリポジトリ管理対象にする。

## v1.0.0: 2026-08-15

### Added

* `global-composer` CLUI (TypeScript + Vite)。姉妹 Global npm Setup v2.2相当の6サブコマンド (`check` / `update` / `install` / `sync` / `add` / `list`)。
* overlay manifest (`user-deps.json` + 実効 `composer.json`) と C 型 install (`composer global require` 列挙)。
* ライセンス GPL-3.0-or-later。

* 仕様準拠テストの残項目を自動テスト化し、`docsMod/test-results.md` に PASS / PENDING を出す。サンドボックス E2E (check / update / install / list) と CI の PHP 8.3 / Composer。
* 実機テスト台帳 (`test/manual-tests.json`)。macOS / Windows 11別の確認方法を報告書に転記。macOS は HW-01〜09実施済み。

### Changed

* 実効 `composer.json` の `name` を `global-composer/user-manifest` に変更。Composer の `vendor/package` 形式に合わせ、CCU が読めるようにする。

### Fixed

* Vite CJS 成果物で `import.meta.url` が空になり CLI が落ちる問題。bin の実パスから package root を解決する。
* サブコマンドなし / 未知サブコマンドでは package root 解決前に usage を出す。
