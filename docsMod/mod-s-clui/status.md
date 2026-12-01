# Global Composer Package Setup - 実装状況

**Initiative:** mod-s-clui (S2J CLI Manager 連携 CLUI) — **v1.2.0実装完了** (G8 / publish はゲート外)

| 項目 | 内容 |
| --- | --- |
| 最終更新 | 2026-12-01 |
| Packagist / npm 版 (正本) | **1.2.0** (ローカル; publish は [§ゲート外](#status-s-h018)) |

## 概要 `{@status:s-h001}`

本ファイルは **mod-s-clui** initiative の実装スナップショットです。CLUI 契約の正本は Issue [#3](https://github.com/stein2nd/global-composer-setup/issues/3)〜[#6](https://github.com/stein2nd/global-composer-setup/issues/6)、索引は [modification.md](./modification.md) です。

## 目的 `{@status:s-h002}`

* フェーズ別の完了度と、**今フォーカスすべき未了** を短時間で把握する。
* **100% 完了条件チェックリスト** で Must を `[x]` / `[ ]` として追跡する。
* [S2J CLI Manager — 外部 CLUI Issue](https://github.com/stein2nd/s2j-cli-manager/blob/main/docs/status.md#status-s-clui-issue) と進捗を突き合わせる入口にする。

## 非目的 `{@status:s-h003}`

* [#7](https://github.com/stein2nd/global-composer-setup/issues/7) (Adapter JSON 優先切替) — **S2J CLI Manager 側** の完了条件 ([modification.md §正本の階層](./modification.md) 参照)。
* 完了済み initiative の長期アーカイブ ( [docs/archive/](../../docs/archive/README.md) )。

## 正本との関係 `{@status:s-h004}`

| トピック | 正本 |
| --- | --- |
| v1の CLUI 契約 | Issue `#3`〜`#6` |
| 索引・フェーズ | [modification.md](./modification.md) |
| JSON ABI | [docs/cli-json.md](../../docs/cli-json.md) |
| 利用者向け CLI | [docs/cli.md](../../docs/cli.md)、[usage.md](../../docs/usage.md) |
| 横断進捗 (Adapter UI) | [S2J CLI Manager `docs/status.md`](https://github.com/stein2nd/s2j-cli-manager/blob/main/docs/status.md) |

**運用:** マイルストーン完了や Issue 受け入れのたびに **最終更新** と [§100% 完了条件チェックリスト](#status-s100) を更新する。

**完了条件列:** `[x]` = 満たし済み、`[ ]` = 未。実装％は当該§の `[x]` 数 ÷ 全項目数。**分母外:** [§ゲート外](#status-s-h018) (publish、実機、[#7](https://github.com/stein2nd/global-composer-setup/issues/7) Adapter 追随)。

**M1定義:** [modification §横断マイルストーン](./modification.md) の #1— **索引ひな型済 ≠ M1完了**。M1 = Issue 受け入れが本チェックリストの粒度まで落ちていること。

## 機能一覧 `{@status:s-h005}`

| 機能名 | 実装済み/未実装 | 実装％ | 完了条件 (100%) |
| --- | --- | --- | --- |
| Initiative 索引と docs | 完了 | 83 | [§索引と docs](#status-s-initiative-docs) (5/6、G8除く) |
| 横断マイルストーン (`#1`–`#6`) | ほぼ完了 | 83 | [§横断マイルストーン](#status-s-h011) (5/6, M6=G8) |
| Issue `#3` `check --format json` | 完了 | 100 | [§Issue #3](#status-s-issue-check) (5/5) |
| Issue `#4` `list --format json` | 完了 | 100 | [§Issue #4](#status-s-issue-list) (4/4) |
| Issue `#5` `upgrade` | 完了 | 100 | [§Issue #5](#status-s-issue-upgrade) (3/3) |
| Issue `#6` `remove` | 完了 | 100 | [§Issue #6](#status-s-issue-remove) (2/2) |
| 品質ゲート (ローカル) | 完了 | 100 | [§品質 (ローカル)](#status-s-h016) (3/3) |

**Must 合計 (ゲート外除く):** **26項目中25項目** = **96%** (`usage` / README の G8 1項のみ `[ ]`)。

## 全体進捗 (サマリー) `{@status:s-h006}`

| 区分 | 進捗 | 備考 |
| --- | --- | --- |
| **Must チェックリスト** | **96%** | G8 ([usage](../../docs/usage.md) / README) のみ未。publish、実機は [§ゲート外](#status-s-h018) |
| **フェーズ A – D (`#3`–`#6`)** | **完了** | Golden / `CLI-S01`〜`04` 済 |
| **横断マイルストーン #7** | **後続** | Packagist publish (ゲート外) |
| **横断進捗の正本** | — | [S2J CLI Manager `{@status:s-clui-issue}`](https://github.com/stein2nd/s2j-cli-manager/blob/main/docs/status.md#status-s-clui-issue) |

> **進捗率の算定**
>
> * 上表の％は [§100% 完了条件チェックリスト](#status-s100) の `[x]` / 全項目 (ゲート外を除く)。
> * Adapter / UI の％は S2J CLI Manager 側 ([#7](https://github.com/stein2nd/global-composer-setup/issues/7) 含む)。

## 横断マイルストーン `{@status:s-h007}`

| # | タスク | 完了条件 | 状態 |
| --- | --- | --- | --- |
| 1 | Issue 同期 | **M1完了** = 受け入れが §100% に落ちていること ([modification.md](./modification.md) #1) | ✅ |
| 2 | docs 確定 | `cli-json` / `cli` / `cli-list`(`usage` / README は **M6・ G8**) | ✅ |
| 3 | 実装 A – B | `#3`–`#4`、`json` + `group` / `text` 回帰 | ✅ |
| 4 | 実装 C – D | `#5`–`#6`、テキスト stdout | ✅ |
| 5 | テスト | Golden、exit code、仕様準拠、人間出力 | ✅ |
| 6 | README / usage | 利用者向け (**G8** ゲート後) | ⬜ (G8) |
| 7 | Packagist publish | v1.2.0tag | ⬜ ([§ゲート外](#status-s-h018)) |

## Issue 対応表 `{@status:s-issue}`

| Issue | フェーズ | 状態 | modification 参照 |
| --- | --- | --- | --- |
| [#3](https://github.com/stein2nd/global-composer-setup/issues/3) | A | ✅ Must 済 (GitHub クローズは G6) | § `check` — Issue `#3` |
| [#4](https://github.com/stein2nd/global-composer-setup/issues/4) | B | ✅ Must 済 | § `list` — Issue `#4` |
| [#5](https://github.com/stein2nd/global-composer-setup/issues/5) | C | ✅ Must 済 | § `upgrade` — Issue `#5` |
| [#6](https://github.com/stein2nd/global-composer-setup/issues/6) | D | ✅ Must 済 | § `remove` — Issue `#6` |

## 100% 完了条件チェックリスト `{@status:s100}`

[S2J CLI Manager `docs/status.md` §100% 完了条件チェックリスト](https://github.com/stein2nd/s2j-cli-manager/blob/main/docs/status.md#status-s100) 同型です。検証は `npm test` / `npm run lint:docs` を正本とします。**publish と実機確認** は [§ゲート外](#status-s-h018) に分離し、分母外とします。

### Initiative 索引と docs `{@status:s-initiative-docs}`

* [x] [modification.md](./modification.md) — Issue 索引、フェーズ、Composer Deltas
* [x] [status.md](./status.md) — 実装状況の入口と本チェックリスト
* [x] [docs/cli-json.md](../../docs/cli-json.md) — `check` / `list` JSON ABI ・**モード別 exit 表**
* [x] [docs/cli.md](../../docs/cli.md) / [cli-list.md](../../docs/cli-list.md) — 契約 (`upgrade` / `remove` 含む)
* [ ] [docs/usage.md](../../docs/usage.md) / [README.md](../../README.md) — **G8:** 実装 + テスト + S2J CLI Manager 確認後に **8** サブコマンドを反映
* [x] `npm run lint:docs` が `docsMod/**/*.md` を対象に含む

### 横断マイルストーン (`#1`–`#6`) `{@status:s-h011}`

* [x] マイルストーン1: Issue 同期 (契約正本= Issue、受け入れ明文化)
* [x] マイルストーン2: docs 確定 (`cli-json` / `cli` / `cli-list` / `usage` は G8除く)
* [x] マイルストーン3: 実装フェーズ A – B (`#3` / `#4`)
* [x] マイルストーン4: 実装フェーズ C – D (`#5` / `#6`)
* [x] マイルストーン5: テスト (仕様準拠 CLI-S01〜04、domain Golden、`LIST-CLI-*`)
* [ ] マイルストーン6: README / usage (G8ゲート完了)

### Issue `#3` `check` `{@status:s-issue-check}`

* [x] `docs/cli.md` に `--format group|json` を追記 (exit は [cli-json.md](../../docs/cli-json.md)。**`usage.md` は G8後**)
* [x] Golden: `test/fixtures/mod-s-clui/check-json-*.json` + `test/check-json.test.ts` (`CHECK-JSON-01` domain / `CHECK-JSON-02` CLI)
* [x] `schemaVersion` 導入と将来インクリメント時の CHANGELOG 運用 (`cli-json.md` 記載どおり)
* [x] `GLOBAL_COMPOSER_SETUP_DIR` 上書き時 `setupDir` / `composerHome` が JSON に反映 (`CHECK-JSON-02`、`resolveComposerHome` 共有)
* [x] stderr 分離: prepare / root-version が stdout JSON を汚さない (パイプテスト)

### Issue `#4` `list` `{@status:s-issue-list}`

* [x] `docs/cli-list.md` に `--format text|json` (事前 sync なし、`setupDir` は JSON のみ・[cli-json.md](../../docs/cli-json.md) § list)
* [x] Golden: `LIST-JSON-01` + `test/list-json.test.ts` + spec-compliance
* [x] `composerHome` がルートフィールドであること (パッケージ行ではない)
* [x] `json` の exit 正規化 (`0` 成功、用法エラー `1`) — `LIST-CLI-02` / `LIST-CLI-03` (`text` は Composer 委譲のため実機はゲート外)

### Issue `#5` `upgrade` `{@status:s-issue-upgrade}`

* [x] `docs/cli.md` / `USAGE` に `upgrade` 追記 (**`usage.md` / README の8本化は G8**)
* [x] domain 純関数 + spec-compliance CLI-S03 (spawn は adapters、C 型 global 反映)
* [x] Golden **UPGRADE-01**: 1件 upgrade のみ・他 require constraint 不変 (Issue `#5` 受け入れ)

### Issue `#6` `remove` `{@status:s-issue-remove}`

* [x] `docs/cli.md` / `USAGE` に `remove` 追記 (`add` と対称) + spec-compliance CLI-S04 + `remove-policy` テスト (**`usage.md` / README は G8**)

### 品質 (ローカル) `{@status:s-h016}`

* [x] `npm test` がローカルで緑 (仕様準拠レポート含む)
* [x] `npm run lint:docs` が緑
* [x] CHANGELOG **v1.2.0**、`package.json` / Packagist version **1.2.0**

## テスト計画 (Golden / 仕様準拠) `{@status:s-golden}`

実装前に ID と fixture を固定します。[test/fixtures/mod-s-clui/README.md](../../../test/fixtures/mod-s-clui/README.md) が一覧の正本です。

| ID | 種別 | 内容 | 状態 |
| --- | --- | --- | --- |
| `CHECK-JSON-01` | domain / fixture | CCU JSON → ラッパー正規化 (`check-json-uptodate` 等) | 済 |
| `CHECK-JSON-02` | CLI / e2e | `check --format json` が `schemaVersion: 1` を stdout のみに出す | 済 |
| `LIST-JSON-01` | domain / fixture | `composer global show` 行 → `packages[]` | 済 |
| `LIST-CLI-01` | CLI | `list --format json` で `composerHome` / `setupDir` | 済 (`list-json.test.ts`) |
| `LIST-CLI-02` | CLI | `json` 成功時 exit `0` | 済 |
| `LIST-CLI-03` | CLI | 未知 `--format` で exit `1` | 済 |
| `CLI-S01` | spec-compliance | `check` が `--format group\|json` を解釈 | PASS |
| `CLI-S02` | spec-compliance | `list` が `--format text\|json` を解釈 | PASS |
| `CLI-S03` | spec-compliance | `upgrade` サブコマンド存在 | PASS |
| `CLI-S04` | spec-compliance | `remove` サブコマンド存在 | PASS |
| `UPGRADE-01` | integration / fixture | upgrade1件のみ・他 require 不変 | 済 (`upgrade-target.test.ts`) |

## ゲート外 (後続) `{@status:s-h018}`

**100% 分母外。** 未完了でも [§100% 完了条件](#status-s100) の Must は **100%** のままとします (完了時)。

| # | 内容 | 備考 |
| --- | --- | --- |
| G1 | マイルストーン7: **Packagist publish** v1.2.0 | tag + post-release |
| G2 | Issue `#3`: macOS / Windows 11 **実機** で `setupDir` / `composerHome` 再確認 | サンドボックスで `CHECK-JSON-02` 済 |
| G3 | Issue `#4`: `text` モードの exit が Composer 委譲どおり (**実機**) | `json` は `LIST-CLI-*` で検証済 |
| G4 | Issue `#5`: upgrade 後 `check` / user-deps 再 sync (**実機**) | |
| G5 | Issue `#6`: remove 後 `list` / `check` / `--keep-global` (**実機**) | |
| G6 | Issue `#3`〜`#6` の GitHub **受け入れクローズ** | 実機ゲート完了後 |
| G7 | [#7](https://github.com/stein2nd/global-composer-setup/issues/7) Adapter JSON 優先 | S2J CLI Manager 側 |
| G8 | [docs/usage.md](../../docs/usage.md) + [README.md](../../README.md) 更新 (**8** サブコマンド) | 実装 → テスト → 当該機能の CLI Manager 動作確認 → 問題なし。続けて [modification §利用者向け docs ゲート](../../docsMod/mod-s-clui/modification.md) に従い反映 |

## 補足 `{@status:s-h019}`

### 既知の前提 `{@status:s-h020}`

* ランタイム Node **≥22.12** (`engines`、現行 **1.2.0**)。
* v1.1系までの6サブコマンド契約は維持。`list` は **事前 sync なし**、`check` は **事前 sync あり**([modification.md](./modification.md) マトリックス)。
* 姉妹 npm: [@s2j/global-npm v2.4.0](https://github.com/stein2nd/global-npm-setup/releases/tag/v2.4.0) で同等 Issue 完了済み。