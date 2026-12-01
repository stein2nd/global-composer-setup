# Global Composer Package Setup - CLI JSON ABI

S2J CLI Manager など **外部ツール向け** の JSON 出力です (mod-s-clui / Issue `#3`、`#4`)。

**v1.2.0:** `check` / `list` の `--format json` を実装済み。契約正本は GitHub Issue。本ファイルは [docsMod/mod-s-clui/](../docsMod/mod-s-clui/) と同期して更新します。

[docs/usage.md](./usage.md) と [README.md](../README.md) は、実装、テスト、S2J CLI Manager 確認のあと反映します ([mod-s-clui §利用者向け docs ゲート](../docsMod/mod-s-clui/modification.md))。

## 共通 `{@cli-json:s-h001}`

| 項目 | 内容 |
| --- | --- |
| `schemaVersion` | 現時点は `1` |
| stdout | 単一の JSON オブジェクトのみ |
| stderr | ログ、`prepare` / sync、Composer root-version 警告 — **パース対象外** |

`schemaVersion` をインクリメントするときは [CHANGELOG](../CHANGELOG.md) に **破壊的変更** として明記します。

正本の写し順: Issue 更新 → 本ファイル (ABI + exit 表) → [mod-s-clui/modification.md](../docsMod/mod-s-clui/modification.md) は Deltas のみ → [status §100%](../docsMod/mod-s-clui/status.md#status-s100) の `[x]` 更新。

## `composerHome` の解釈 `{@cli-json:s-composerhome}`

`check` / `list` の JSON ルート `composerHome` は、人間モードの `COMPOSER_HOME=` 1行目と **同一** です。

解決順 (実装は `resolveComposerHome()` に集約):

1. 環境変数 `COMPOSER_HOME` が非空ならその絶対パス
2. それ以外は `composer global config home` の stdout

Issue `#3` / `#4` 受け入れ: `COMPOSER_HOME` 上書き時も JSON が追随すること。

## `global-composer check --format group|json` `{@cli-json:s-h003}`

正本: [Issue #3](https://github.com/stein2nd/global-composer-setup/issues/3)

### `--format` `{@cli-json:s-format}`

| 値 | 振る舞い |
| --- | --- |
| `group` (省略時・**現行互換**) | `prepare` 後、CCU を `composer check-updates --dry-run --format group` で起動 (`--working-dir=$SETUP_DIR`) |
| `json` | 同上の事前処理のあと、CCU `--dry-run --format json` を domain が正規化し、**stdout にラッパー JSON のみ** |

**回帰:** `check` 無引数 ≡ `check --format group` (専用テストで固定)。

子プロセス: [ccu.ts](../src/adapters/ccu.ts)(`json` 時は `captureCcuJson`)。

### ラッパー JSON ( `json` 時) `{@cli-json:s-json-json}`

| フィールド | 説明 |
| --- | --- |
| `command` | `"check"` |
| `setupDir` | `GLOBAL_COMPOSER_SETUP_DIR` 解決後の絶対パス |
| `composerHome` | § composerHome |
| `checkedAt` | UTC タイムスタンプ文字列 (`ISO8601`) |
| `upToDate` | CCU「All dependencies match…」相当 |
| `packages[]` | Issue #3の表どおり (`name` / `current` / `wanted` / `constraint?` / …) |

事前に `syncManifest()` を実行します ([cli.md](./cli.md))。

### 終了コード `{@cli-json:s-h006}`

| モード | exit | 意味 |
| --- | --- | --- |
| **`group`** | — | **CCU / Composer 子プロセスの exit を委譲** (ラッパーは正規化しない) |
| **`json`** | `0` | JSON 生成成功 (outdated ありでも `0`) |
| **`json`** | `1` | 用法エラー |
| **`json`** | `2` | `prepare` / sync / setup ディレクトリ失敗 |
| **`json`** | `3` | CCU / Composer 失敗、JSON 未生成 |

検証 (計画): `test/check-json.test.ts`、`CHECK-JSON-01` (domain)、`CHECK-JSON-02` (CLI)、stderr 分離テスト。

## `global-composer list --format text|json` `{@cli-json:s-h007}`

正本: [Issue #4](https://github.com/stein2nd/global-composer-setup/issues/4)

### `--format` `{@cli-json:s-format-2}`

| 値 | 振る舞い |
| --- | --- |
| `text` (省略時・**現行互換**) | 1行目 `COMPOSER_HOME=…` + `composer global show` を **stdio 透過** (先頭行あり。show 出力単体ではない) |
| `json` | **stdout にラッパー JSON のみ** |

事前に `syncManifest()` は **呼びません** ([cli-list.md](./cli-list.md))。

### `setupDir` (JSON のみ) `{@cli-json:s-setupdir-json}`

`list` は manifest を読まないが、Adapter 切り分けのため JSON ルートに `setupDir` を含めます。値は `resolveSetupContext()` の絶対パスのみ — **実効 `composer.json` は同期されない** ため、manifest 内容が古い可能性があります (Installed 一覧とは独立)。

### ラッパー JSON ( `json` 時) `{@cli-json:s-json-json-2}`

| フィールド | 説明 |
| --- | --- |
| `command` | `"list"` |
| `setupDir` | 上記 § setupDir |
| `composerHome` | § composerHome |
| `listedAt` | UTC タイムスタンプ文字列 (`ISO8601`) |
| `packages[]` | `composer global show` 相当 (`name` / `version`) |

### 終了コード `{@cli-json:s-h011}`

| モード | exit | 意味 |
| --- | --- | --- |
| **`text`** | — | **Composer `global show` の exit を委譲** |
| **`json`** | `0` | JSON 生成成功 (0件でも `0`) |
| **`json`** | `1` | 用法エラー |
| **`json`** | `2` | PHP / Composer 未検出 |
| **`json`** | `3` | `composer global show` 失敗か JSON 生成不能 |

検証 (計画): `test/list-json.test.ts`、`LIST-JSON-01`、`LIST-CLI-*`。

## `upgrade` / `remove` (v1) `{@cli-json:s-upgrade-remove-v1}`

v1は **人間向けテキスト stdout** のみ (Issue `#5` / `#6`)。`--format json` は [#7](https://github.com/stein2nd/global-composer-setup/issues/7) 連動または後続。

## 関連 `{@cli-json:s-h013}`

| ドキュメント | 内容 |
| --- | --- |
| [cli.md](./cli.md) | 全サブコマンド (実装完了後に `upgrade` / `remove` を含む) |
| [cli-list.md](./cli-list.md) | `list` の人間モード、`--format` |
| [overlay-manifest.md](./overlay-manifest.md) | 事前 sync マトリックス |
| [docsMod/mod-s-clui/](../docsMod/mod-s-clui/) | 進行記録、100% チェックリスト |
