# Global Composer Package Setup - Modification

進行中の改修 initiative のタスク管理資料です。完了時は [docs/archive/](../docs/archive/README.md) に退避します。
確定した仕様は [docs/specs.md](../docs/specs.md) および `docs/` の各 `.md` に反映します。

## 完了済み initiative `{@modification:s-initiative}`

### 2026-08-15: CLUI 初版 `{@modification:s2026}`

* [x] `src/{cli,application,domain,adapters}` の FOP 分割
* [x] Vite で `dist/global-composer.js` をビルド
* [x] `composer.json` を upstream 正本 + Packagist 定義にする
* [x] SYNC-01〜11 / RANGE-01〜03 / CLI-20〜23のテスト
* [x] Packagist submit と Git tag `v1.0.0`
* [x] 仕様草案を `docsMod/` から `docs/` に移す (2026-11-26)

## 進行中 initiative `{@modification:s-initiative-2}`

### mod-s-clui: S2J CLI Manager 連携 (2026-12-01〜) `{@modification:s-mod-s-clui-s2j-cli-manager}`

S2J CLI Manager の Composer Adapter 向け CLUI 拡張です。契約正本は Issue [#3](https://github.com/stein2nd/global-composer-setup/issues/3)〜[#6](https://github.com/stein2nd/global-composer-setup/issues/6)。

* [mod-s-clui/modification.md](./mod-s-clui/modification.md):
    * 索引、Deltas、`syncManifest()` マトリックス
* [mod-s-clui/status.md](./mod-s-clui/status.md):
    * 100% 完了条件チェックリスト

進捗チェックリスト (横断):

* [ ] Issue `#3` `check --format group|json`
* [ ] Issue `#4` `list --format text|json`
* [ ] Issue `#5` `upgrade`
* [ ] Issue `#6` `remove`
* [ ] docs 正本 (`cli-json.md` 等) + Golden テスト
* [ ] release v1.2.0 (Packagist) → `docs/archive/mod-s-clui/` に退避
