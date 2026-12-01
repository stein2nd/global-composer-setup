# mod-s-clui Golden fixtures (計画)

S2J CLI Manager 連携向け JSON ABI のテスト用データです。契約正本は GitHub Issue [#3](https://github.com/stein2nd/global-composer-setup/issues/3) / [#4](https://github.com/stein2nd/global-composer-setup/issues/4)。

進捗: [docsMod/mod-s-clui/status.md](../../../docsMod/mod-s-clui/status.md)。ABI ・exit 表: [docs/cli-json.md](../../../docs/cli-json.md)。

## テスト ID と依存順

| 順 | ID | 層 | 内容 |
| --- | --- | --- | --- |
| 1 | `CHECK-JSON-01` | domain | CCU 生 JSON → ラッパー正規化 (fixture 入力) |
| 2 | `CHECK-JSON-02` | CLI 統合 | `check --format json`、stdout のみ JSON、`setupDir` / `composerHome` |
| 3 | `CLI-S01` | spec-compliance | 静的: `parseFormatArg` と `group`/`json` |
| 4 | `LIST-JSON-01` | domain | `composer global show` テキスト → `packages[]` |
| 5 | `LIST-CLI-01`〜`03` | CLI | `list --format json`、exit 正規化 |
| 6 | `CLI-S02` | spec-compliance | 静的: `text`/`json` |
| 7 | `UPGRADE-01` | integration | upgrade1件のみ・他 require 不変 |

**ルール:** domain (`01`) → CLI 統合 (`02`) → spec-compliance 静的追跡 (`CLI-S0x`)。npm の `check-json.test` / `CLI-23` 分割と同型。

## ファイル一覧 (予定)

| ファイル | 用途 | テスト ID |
| --- | --- | --- |
| `check-json-schema-v1.example.json` | ルート形状の参照 | `CHECK-JSON-01` |
| `check-json-uptodate.json` | 期待出力 (`upToDate: true`) | `CHECK-JSON-01` |
| `check-json-outdated.json` | outdated1件以上 | `CHECK-JSON-01` |
| `list-json-schema-v1.example.json` | ルート形状 | `LIST-JSON-01` |
| `list-json-sample.json` | 1件以上の packages | `LIST-JSON-01` |
| `sandbox-setup-check-json/` | サンドボックス最小 setup | `CHECK-JSON-02` |

## 実装メモ

* domain 層は **spawn なし** で fixture を入力に正規化関数を検証する。
* CLI 層は `GLOBAL_COMPOSER_SETUP_DIR` を向けた統合テストで stdout を `JSON.parse` する。
* `check` 無引数 ≡ `--format group` を回帰で固定。CCU は **`--format group` を明示** ([cli-json.md](../../../docs/cli-json.md))。

## 姉妹

* [global-npm-setup/test/fixtures/](https://github.com/stein2nd/global-npm-setup/tree/main/test/fixtures)