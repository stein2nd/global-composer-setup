# Global Composer Package Setup - 実装状況

最終更新…**2026-12-01**

進行中 initiative の入口です。完了分は [docs/archive/](../docs/archive/README.md) をご覧ください。
仕様正本は [docs/specs.md](../docs/specs.md) です。

| Initiative | 概要 | 完了版 (目標) | 記録 |
| --- | --- | --- | --- |
| mod-s-clui | S2J CLI Manager 連携 (JSON / upgrade / remove) | Packagist **v1.2.0** (案) | [mod-s-clui/](./mod-s-clui/) |

横断進捗 (Adapter / Issue 表) の正本: [S2J CLI Manager — 外部 CLUI Issue](https://github.com/stein2nd/s2j-cli-manager/blob/main/docs/status.md#status-s-clui-issue)。

## 現行リリース (v1.1.x) `{@status:s-v1-x}`

| 項目 | 状態 |
| --- | --- |
| ツールチェイン (Vite / TypeScript / ESLint / Prettier) | 実装済み |
| domain 純関数 (merge / spec / parse / CCU apply) | 実装済み |
| adapters (paths / fs / Composer / CCU) | 実装済み |
| application + CLI (6サブコマンド) | 実装済み |
| 仕様準拠テスト (SYNC / RANGE / CLI) | 実装済み |
| 仕様正本 (`docs/`) | 確定済み (2026-11-26) |
| Packagist / Git tag リリース | 継続 (v1.1.1まで公開済み) |

進行中 initiative の詳細タスクは [modification.md](./modification.md) および [mod-s-clui/status.md](./mod-s-clui/status.md) をご覧ください。

**次の改修** を起票するときは、本ディレクトリに新しい initiative 用フォルダーを追加し、[modification.md](./modification.md) からリンクしてください。
