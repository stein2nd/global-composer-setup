# Global Composer Package Setup - Modification

**mod-s-clui** — S2J CLI Manager 連携向け CLUI 拡張の進行記録です (**進行中**)。

確定した仕様は [specs.md](../../docs/specs.md)、[cli-json.md](../../docs/cli-json.md) (ABI と exit 表)、[cli.md](../../docs/cli.md) ほか `docs/` を正本とします。

**v1契約の正本:** GitHub Issue [#3](https://github.com/stein2nd/global-composer-setup/issues/3)〜[#6](https://github.com/stein2nd/global-composer-setup/issues/6)。本ファイルは索引、Deltas のスナップショットです。

## 用語 `{@modification:s-h001}`

| 用語 | 意味 |
| --- | --- |
| 実効 `composer.json` | `$SETUP_DIR/composer.json` (overlay マージ後。コード上は materialized) |
| `syncManifest()` | 実効 `composer.json` を再生成する内部処理 (利用者向けサブコマンド名は `sync`) |
| `setupDir` | `GLOBAL_COMPOSER_SETUP_DIR` 解決後の絶対パス (JSON ルートのフィールド名) |
| `composerHome` | `composer global config home` 相当 (`list` / `check` JSON ルート。**パッケージ行のフィールドではない**) |
| C 型 install | 実効 `require` を列挙し `composer global require` で global project に入れる方式 ([install.md](../../docs/install.md)) |

表記は **S2J CLI Manager** に統一します。

## 正本の階層 `{@modification:s-h002}`

| 層 | 場所 |
| --- | --- |
| v1の CLUI 契約 | Issue `#3`〜`#6` |
| 本 initiative | 本ファイル + [status.md](./status.md)(タスク、Issue 別受け入れ) |
| 横断進捗％ | [S2J CLI Manager status.md — `{@status:s-clui-issue}`](https://github.com/stein2nd/s2j-cli-manager/blob/main/docs/status.md#status-s-clui-issue) (見出しタグ変更に注意) |
| Adapter 消費側 | [global-composer-adapter-implementation-memo.md](https://github.com/stein2nd/s2j-cli-manager/blob/main/docs/global-composer-adapter-implementation-memo.md) |
| 下流追随 | [#7](https://github.com/stein2nd/global-composer-setup/issues/7) — **リポジトリは global-composer-setup、実装は S2J CLI Manager が Adapter で追随** (本 initiative の完了条件に含めない) |

**運用:** Adapter 列 (下表) は **索引用**。CLI 契約は Issue / 左列が正です。

## GitHub Issue (CLUI 先行) `{@modification:s-github-issue-clui}`

| Issue | CLI 契約 (正本) | Adapter 索引 (S2J CLI Manager) |
| --- | --- | --- |
| [#3](https://github.com/stein2nd/global-composer-setup/issues/3) | `check [--format group\|json]` | `ComposerCheckParser` / Refresh merge |
| [#4](https://github.com/stein2nd/global-composer-setup/issues/4) | `list [--format text\|json]` | `ComposerListParser` / Installed 一覧 |
| [#5](https://github.com/stein2nd/global-composer-setup/issues/5) | `upgrade <name> [--to <semver>] [--dev]`(v1はテキスト stdout) | `runUpgradePackage` |
| [#6](https://github.com/stein2nd/global-composer-setup/issues/6) | `remove <name> [--dev] [--keep-global]`(v1はテキスト stdout) | `runUninstallGlobal` |

姉妹: [global-npm-setup Issue `#9`〜`#12`](https://github.com/stein2nd/global-npm-setup/issues/9) (完了 `@s2j/global-npm@2.4.0`)。

## 実装フェーズ (依存順) `{@modification:s-h004}`

CLI Manager [status.md](https://github.com/stein2nd/s2j-cli-manager/blob/main/docs/status.md) と同型です。

| フェーズ | Issue | 内容 | v1stdout |
| --- | --- | --- | --- |
| A | `#3` | `check --format json` | `group` 互換 + `json` |
| B | `#4` | `list --format json` | `text` 互換 + `json` |
| C | `#5` | 単体 `upgrade` | テキスト (`--format json` は `#7` 連動または後続) |
| D | `#6` | `remove` | テキスト (同上) |

## 事前 `syncManifest()` マトリックス `{@modification:s-syncmanifest}`

現行 CLI ([cli.md](../../docs/cli.md)) + 本 initiative 追加分です。

| サブコマンド | 事前 `syncManifest()` | 備考 |
| --- | --- | --- |
| `check` (`group` / `json`) | **あり** | `prepare` → CCU `--working-dir=$SETUP_DIR` |
| `list` (`text` / `json`) | **なし** | [cli-list.md](../../docs/cli-list.md) 維持。`setupDir` は JSON 参照用のみ |
| `upgrade` | **あり** | `#5` |
| `remove` | **なし** (user-deps 削除 **後** **`syncManifest()`**) | `#6` (npm `remove` と同型) |
| `update` / `install` | **あり** | 既存どおり |
| `sync` / `add` | 契約どおり | 既存どおり |

## Composer 固有 (npm コピー & ペースト禁止) `{@modification:s-composer-npm}`

| トピック | 本ツール (Composer) | 姉妹 npm (参考) |
| --- | --- | --- |
| check エンジン | CCU `composer check-updates --dry-run --format group` + `--working-dir=$SETUP_DIR` | ncu `--format time` |
| check `--format` デフォルト | **`group`** (省略時 ≡ `--format group`) | `time` |
| list 人間モード | **`text`**: `COMPOSER_HOME=` 1行 + `composer global show` 透過 (**show 単体ではない**) | `npm ls -g --depth=0` (`tree`) |
| list `--format` デフォルト | **`text`** | `tree` |
| JSON ルート | `composerHome` + `setupDir` (両方必須、`#3` / `#4` 整合) | `globalPrefix` + `setupDir` |
| install 実体 | **C 型** `composer global require` 列挙 | `npm install -g` |
| upgrade 実体 | 実効 manifest constraint 更新 → **C 型 install 相当**で1件 (`#5` 詳細は Issue) | `npm install -g name@concrete` |
| remove 実体 | user-deps 削除 → sync → **`composer global remove`** (通常) | `npm uninstall -g` |
| stderr | Composer **root-version** 警告等は **stderr** (パース非対象) | npm 警告同様 |

## JSON 共通 (`check` / `list` の `json` 時) `{@modification:s-json-check-list-json}`

| 項目 | 契約 |
| --- | --- |
| stdout | **JSON の1オブジェクトのみ**(CCU / Composer 生テキストを混ぜない) |
| stderr | ログ、prepare、子プロセス診断 — **パース対象にしない** |
| `schemaVersion` | v1は常に `1` ([ #3 ](https://github.com/stein2nd/global-composer-setup/issues/3)、[ #4 ](https://github.com/stein2nd/global-composer-setup/issues/4)) |
| Golden | [test/fixtures/mod-s-clui/](../../../test/fixtures/mod-s-clui/) (計画。[status §テスト計画](./status.md#status-s-test-plan)) |

### サブコマンド別 `--format` `{@modification:s-format}`

| サブコマンド | 省略時 (現行互換) | 追加値 | 人間モードの委譲先 |
| --- | --- | --- | --- |
| `check` | `group` | `json` | CCU `--dry-run --format group` |
| `list` | `text` | `json` | `composer global show` 透過 (**`group` は不可**) |

## `check` — Issue `#3` `{@modification:s-check-issue}`

* **正本:** [#3](https://github.com/stein2nd/global-composer-setup/issues/3)(スキーマ全文・サンプル JSON)
* **要約:** ルートに `command: "check"`、`setupDir`、`composerHome`、`checkedAt`、`upToDate`、`packages[]`
* **実装メモ:** `json` 時は CCU `--format json` を domain が正規化してラップ。`composerHome` は `list` と一致 (`resolveComposerHome()`)。
* **exit code:** [cli-json.md §check](../../docs/cli-json.md)(`group` = 子プロセス委譲 / `json` = 0–3正規化)
* **回帰:** 無引数 ≡ `--format group`(明示スイッチで意図を固定)

## `list` — Issue `#4` `{@modification:s-list-issue}`

* **正本:** [#4](https://github.com/stein2nd/global-composer-setup/issues/4)
* **要約:** ルートに `command: "list"`、`setupDir`、`composerHome`、`listedAt`、`packages[]`(`name` / `version`)
* **`text` モード:** 現行どおり追加引数なしを **`--format` 追加で更新** ([cli-list.md](../../docs/cli-list.md) タスク)
* **`setupDir`:** 事前 sync なし。JSON ルートは `resolveSetupContext()` のみ — manifest は古い可能性あり ([cli-json.md](../../docs/cli-json.md) § list)。
* **exit code:** [cli-json.md §list](../../docs/cli-json.md)(`text` = Composer 委譲 / `json` = 0–3正規化)

## `upgrade` — Issue `#5` (v1) `{@modification:s-upgrade-issue-v1}`

```sh
global-composer upgrade <vendor/package> [--to <semver>] [--dev]
```

| 項目 | 内容 |
| --- | --- |
| 目的 | 指定1パッケージの global 実体と実効 `composer.json` (必要なら user-deps) を整合 |
| 非目的 | manifest 未登録のみ更新、全件 `update`+`install` の代替 |
| `update` との関係 | **`update` は CCU 全件のまま**。単体は **`upgrade` のみ** |
| 処理順 (application) | Issue `#5` 記載: `syncManifest()` → 存在検証 → constraint 更新 → user-deps 同期 → **C 型**で global に反映 |
| overlay | [overlay-manifest.md](../../docs/overlay-manifest.md) |
| stdout | v1 **人間向けサマリ** |

## `remove` — Issue `#6` (v1) `{@modification:s-remove-issue-v1}`

```sh
global-composer remove <vendor/package> [--dev] [--keep-global]
```

| 項目 | 内容 |
| --- | --- |
| 目的 | `add` の逆。宣言削除 + (通常) global アンインストール |
| 処理順 | `user-deps.json` から削除 → **`syncManifest()`** → `--keep-global` **でないとき** `composer global remove` |
| エッジ (v1方針) | upstream 正本のみ、user-deps なしの管理対象は **削除拒否 + usage 案内** (`#6`) |
| `stein2nd/global-composer` | `#6` 受け入れと同時に Deltas で確定 |

## 非目標 (S2J CLI Manager 側) `{@modification:s-s2j-cli-manager}`

Maintenance Store との三軸 merge、ワークスペース UI、Store 永続化は S2J CLI Manager の責務です。本ツールは CLUI 契約と global / 実効 `composer.json` の整合を提供します。

## Deltas (Issue 正本との差分メモ) `{@modification:s-deltas-issue}`

| 項目 | 内容 |
| --- | --- |
| `--format` 命名 | npm の `time`/`tree` ではなく **`group`/`text`** (`#3` / `#4`)。理由は CCU / `composer global show` の現行出力に合わせるため。 |
| `check` CCU 呼び出し | `group` 時は **`--format group` を明示** (省略時と同一)。無引数 ≡ `--format group` |
| `composerHome` | `check` / `list` とも **`resolveComposerHome()`** (`COMPOSER_HOME` env があれば優先) |
| `list` `text` | **`COMPOSER_HOME=` 行 + show** を `text` と呼ぶ (show 単体ではない) |
| `upgrade --to` | Issue `#5` 正本: **`semver`** 目的値 (constraint へ写すのは domain) |
| `upgrade` C 型 | 1件 `composer global require`、必要時のみ最小 `global install` — Golden **UPGRADE-01** で他 require 不変 |
| `stein2nd/global-composer` remove | 未決。`#6` 受け入れと同時に Deltas で確定 |

(差分がないときは本表を空のままにし、Issue を正本とする)

## 確定先ドキュメント (方針固定) `{@modification:s-h015}`

| ファイル | 内容 | 更新タイミング |
| --- | --- | --- |
| [docs/cli-json.md](../../docs/cli-json.md) | JSON ABI (`#3` / `#4`、exit 表) | 実装フェーズと同期 (Issue → cli-json → Deltas) |
| [docs/cli.md](../../docs/cli.md) | サブコマンド契約、`--format` | 各 Issue 実装と同期 |
| [docs/cli-list.md](../../docs/cli-list.md) | `list [--format text\|json]` | Issue `#4` 実装と同期 |
| [docs/specs.md](../../docs/specs.md) | 索引 (`cli-json.md` 等) | cli-json 起票時 |
| [docs/usage.md](../../docs/usage.md) | 利用者向けシナリオ | **ゲート後**(下記 §利用者向け docs ゲート) |
| [README.md](../../README.md) | 入口・コマンド一覧 | **ゲート後**(同上) |

## 利用者向け docs ゲート (`usage` / README) `{@modification:s-docs-usage-readme}`

**`docs/usage.md` と `README.md` は、次の順を満たしてから実装修正を反映します。**

1. **実装修正** (Issue `#3`〜`#6` の該当範囲)
2. **実装テスト** (`npm test`、Golden、`CHECK-*` / `LIST-*` / `UPGRADE-01` 等)
3. **S2J CLI Manager からの動作確認**(当該機能の Adapter 経路。ゲート外 [#7](https://github.com/stein2nd/global-composer-setup/issues/7) 全体完了を待たないが、**当該サブコマンドは CLI Manager 上で問題なし**)

**反映内容の例:** サブコマンド **6→8**、`check --format group|json`、`upgrade` / `remove` の利用例。

**先行して書く場所:** 契約は [cli.md](../../docs/cli.md) / [cli-json.md](../../docs/cli-json.md)。`usage` / README への写しはゲート後 (`cli.md` の check 節だけ先行済みは許容)。

## 版番号候補 (非破壊の追加を前提) `{@modification:s-h017}`

| リリース | 範囲 |
| --- | --- |
| **v1.2.0** (案) | フェーズ A – D 一式 (`#3`–`#6`)、`--format json` + `upgrade` / `remove` |
| 次版以降 | `#7` 追随、JSON の `upgrade` / `remove` (未決) |

## 横断マイルストーン (残タスク) `{@modification:s-h018}`

| # | タスク | 概要 | 状態 |
| --- | --- | --- | --- |
| 1 | Issue 同期完了 | **M1完了** = Issue 受け入れが [status §100%](./status.md#status-s100) の `[ ]` に落ちていること (**索引ひな型のみは未完**) | ⬜ (索引ひな型済) |
| 2 | 仕様書 (docs) | `cli-json` / `cli` / `cli-list` + overlay 等 (**`usage` / README は M6ゲート**) | ⬜ |
| 3 | 実装フェーズ A – B | `check` / `list` の `json` + 人間モード回帰 | ⬜ |
| 4 | 実装フェーズ C – D | `upgrade` / `remove`(v1テキスト) | ⬜ |
| 5 | テスト | Golden JSON、exit code、仕様準拠、人間向け出力 | ⬜ |
| 6 | README / usage | 利用者向け (**§利用者向け docs ゲート** 後) | ⬜ (G8) |
| 7 | Packagist publish | v1.2.0tag + post-release | ⬜ ([status ゲート外](./status.md#status-s-h018)) |

Issue 別の受け入れと Must 合計は [status.md §100% 完了条件チェックリスト](./status.md#status-s100) を正本とする。

## 確定時の移行 `{@modification:s-h019}`

1. [status.md](./status.md) と Issue チェックリストを完了にする。
2. `docs/specs.md` に `cli-json.md` 行を反映済であることを確認する。
3. `docsMod/mod-s-clui/` を [docs/archive/mod-s-clui/](../../docs/archive/mod-s-clui/) に退避する (README 行を更新)。

## ベストプラクティス (運用) `{@modification:s-h020}`

1. **正本の写し順:** Issue 更新 → [cli-json.md](../../docs/cli-json.md) → modification は Deltas のみ → status の `[x]` 更新。
2. **Phase A 最初の PR:** `parseFormatArg` + `check --format json` + domain 正規化 + `CHECK-JSON-01/02` のみ (`upgrade` / `remove` は触らない)。
3. **`group` 回帰:** 無引数 ≡ `--format group` を1本固定。CCU は `--format group` を明示。
4. **stderr 契約:** prepare / root-version は stderr。stdout JSON をパイプで汚さないテストを1本。
5. **テスト分割:** `CHECK-JSON-01` = domain、`CHECK-JSON-02` = CLI、`CLI-S01` = spec-compliance 静的追跡 ([fixtures README](../../../test/fixtures/mod-s-clui/README.md))。
6. **実装メモ:** `json` check = `captureCcuJson` → domain wrap → 単一 `JSON.stringify` stdout。`json` list = `composer global show` パースは domain 純関数。`upgrade` = **1キーのみ merge** ([overlay-manifest](../../docs/overlay-manifest.md) の優先を再利用)。
7. **#7境界:** initiative 完了 = CLI がパイプで JSON を出すまで。Adapter 追随はゲート外。
8. **`usage` / README:** [§利用者向け docs ゲート](#modification-s-usage-readme-gate) を満たしてから **6→8** サブコマンドを反映。先行は [cli.md](../../docs/cli.md) / `USAGE` 文字列のみ。
9. **#7:** Adapter 切替は S2J CLI Manager 側。本リポジトリでは CLUI を先に merge / publish する。
