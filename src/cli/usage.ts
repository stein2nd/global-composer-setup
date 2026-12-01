export const USAGE = `Usage: global-composer <check|update|install|sync|add|list|upgrade|remove>

  check     Check for available updates (composer check-updates --dry-run)
  update    Update version constraints in composer.json (ccu)
  install   Install require into the Composer global project
  sync      Merge upstream + user-deps into materialized composer.json
  add       Add a package to user-deps.json (optional: --dev)
  list     List packages in the Composer global project (composer global show)
  upgrade   Upgrade a single package in manifest and Composer global
  remove    Remove a package from user-deps, sync, and composer global
`;

export function printUsage(): void {
  console.error(USAGE);
}