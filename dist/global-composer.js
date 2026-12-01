#!/usr/bin/env node
// \0rolldown/runtime.js
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
	if (from && typeof from === "object" || typeof from === "function") {
		for (let key of __getOwnPropNames(from)) if (!__hasOwnProp.call(to, key) && key !== except) {
			desc = __getOwnPropDesc(from, key);
			__defProp(to, key, {
				get: desc && desc.get && !desc.configurable ? desc.get : () => from[key],
				enumerable: !desc || desc.enumerable
			});
		}
	}
	return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(isNodeMode || !mod || !mod.__esModule || !__hasOwnProp.call(mod, "default") ? __defProp(target, "default", {
	value: mod,
	enumerable: true
}) : target, mod));
let node_fs = require("node:fs");
let node_path = require("node:path");
let node_url = require("node:url");
let node_os = require("node:os");
let node_child_process = require("node:child_process");
node_fs = __toESM(node_fs);
node_path = __toESM(node_path);
node_os = __toESM(node_os);
// src/domain/constants.ts
var PHP_CONSTRAINT = ">=8.3";
var SELF_PACKAGE = "stein2nd/global-composer";
var CCU_PACKAGE = "webworkerjoshua/composer-check-updates";
var MATERIALIZED_NAME = "global-composer/user-manifest";
var MATERIALIZED_DESCRIPTION = "Effective Composer global manifest (generated)";
var SETUP_DIR_NAME = "global-composer";
// src/adapters/package-root.ts
function findPackageRoot(startDir) {
	let dir = node_path.default.resolve(startDir);
	while (true) {
		const composerPath = node_path.default.join(dir, "composer.json");
		if (node_fs.default.existsSync(composerPath)) try {
			if (JSON.parse(node_fs.default.readFileSync(composerPath, "utf8")).name === "stein2nd/global-composer") return dir;
		} catch {}
		const parent = node_path.default.dirname(dir);
		if (parent === dir) break;
		dir = parent;
	}
	throw new Error(`Could not locate ${SELF_PACKAGE} package root from ${startDir}`);
}
function fileUrlDir(url) {
	return node_path.default.dirname((0, node_url.fileURLToPath)(url));
}
function defaultStartDir() {
	const script = process.argv[1];
	if (script) try {
		return node_path.default.dirname(node_fs.default.realpathSync(script));
	} catch {
		return node_path.default.dirname(node_path.default.resolve(script));
	}
	return process.cwd();
}
function resolvePackageRoot(fromUrl) {
	if (fromUrl && fromUrl.startsWith("file:")) return findPackageRoot(fileUrlDir(fromUrl));
	return findPackageRoot(defaultStartDir());
}
// src/adapters/paths.ts
function defaultSetupDir() {
	if (process.platform === "win32") {
		const appData = process.env.APPDATA ?? node_path.default.join(node_os.default.homedir(), "AppData", "Roaming");
		return node_path.default.join(appData, SETUP_DIR_NAME);
	}
	return node_path.default.join(node_os.default.homedir(), ".config", SETUP_DIR_NAME);
}
function resolveSetupContext(packageRoot) {
	const setupDir = node_path.default.resolve(process.env["GLOBAL_COMPOSER_SETUP_DIR"]?.trim() || defaultSetupDir());
	return {
		packageRoot,
		setupDir,
		upstreamComposerPath: node_path.default.join(packageRoot, "composer.json"),
		materializedComposerPath: node_path.default.join(setupDir, "composer.json"),
		userDepsPath: node_path.default.join(setupDir, "user-deps.json"),
		metaPath: node_path.default.join(setupDir, ".upstream-meta.json")
	};
}
// src/adapters/json-io.ts
function readJson(filePath) {
	if (!node_fs.default.existsSync(filePath)) return null;
	const raw = node_fs.default.readFileSync(filePath, "utf8");
	return JSON.parse(raw);
}
function writeJson(filePath, data) {
	node_fs.default.mkdirSync(node_path.default.dirname(filePath), { recursive: true });
	node_fs.default.writeFileSync(filePath, `${JSON.stringify(data, null, 4)}\n`, "utf8");
}
function ensureSetupDir(ctx) {
	node_fs.default.mkdirSync(ctx.setupDir, { recursive: true });
	if (!node_fs.default.existsSync(ctx.userDepsPath)) writeJson(ctx.userDepsPath, {
		require: {},
		"require-dev": {}
	});
}
function readConstraintMap(value) {
	if (!value || typeof value !== "object" || Array.isArray(value)) return {};
	const result = {};
	for (const [name, constraint] of Object.entries(value)) if (typeof constraint === "string") result[name] = constraint;
	return result;
}
function readUserDeps(ctx) {
	const data = readJson(ctx.userDepsPath);
	return {
		require: readConstraintMap(data?.require),
		requireDev: readConstraintMap(data?.["require-dev"])
	};
}
function writeUserDeps(ctx, userDeps) {
	writeJson(ctx.userDepsPath, {
		require: userDeps.require,
		"require-dev": userDeps.requireDev
	});
}
function readMaterialized(filePath) {
	const data = readJson(filePath);
	if (!data) return null;
	return {
		require: readConstraintMap(data.require),
		requireDev: readConstraintMap(data["require-dev"])
	};
}
function readRequire(filePath) {
	return readMaterialized(filePath)?.require ?? {};
}
// src/domain/parse-add-spec.ts
var COMPOSER_NAME = /^[a-z0-9]([_.-]?[a-z0-9]+)*\/[a-z0-9]([_.-]?[a-z0-9]+)*$/i;
function isComposerPackageName(name) {
	return COMPOSER_NAME.test(name);
}
function parseAddSpec(arg) {
	if (!arg || typeof arg !== "string") return {
		name: "",
		constraint: void 0,
		valid: false
	};
	const colon = arg.indexOf(":");
	const name = colon === -1 ? arg : arg.slice(0, colon);
	const rawConstraint = colon === -1 ? void 0 : arg.slice(colon + 1);
	return {
		name,
		constraint: rawConstraint === "" ? void 0 : rawConstraint,
		valid: isComposerPackageName(name)
	};
}
// src/adapters/spawn.ts
function useShell() {
	return process.platform === "win32";
}
function runCommand(command, args, { spawn = node_child_process.spawnSync, inherit = true, cwd } = {}) {
	return spawn(command, args, {
		cwd,
		encoding: "utf8",
		stdio: inherit ? "inherit" : "pipe",
		shell: useShell()
	});
}
function exitStatus(result) {
	if (result.error) {
		console.error(result.error.message);
		return 1;
	}
	return result.status ?? 1;
}
// src/adapters/composer.ts
function runComposer(args, options = {}) {
	return exitStatus(runCommand("composer", args, {
		inherit: true,
		...options
	}));
}
function captureComposer(args, options = {}) {
	const result = runCommand("composer", args, {
		inherit: false,
		...options
	});
	return {
		status: result.error ? 1 : result.status ?? 1,
		stdout: result.stdout ?? "",
		stderr: result.stderr ?? ""
	};
}
function resolveComposerHome(options = {}) {
	const fromEnv = process.env.COMPOSER_HOME?.trim();
	if (fromEnv) return node_path.default.resolve(fromEnv);
	const line = captureComposer([
		"global",
		"config",
		"home"
	], options).stdout.trim().split(/\r?\n/).map((entry) => entry.trim()).filter(Boolean).pop();
	if (!line) throw new Error("Failed to resolve COMPOSER_HOME via `composer global config home`.");
	return line;
}
function allowCcuPlugin(options = {}) {
	return runComposer([
		"global",
		"config",
		`allow-plugins.${CCU_PACKAGE}`,
		"true"
	], options);
}
// src/domain/parse-latest-stable.ts
var UNSTABLE = /(?:^dev-)|-(?:dev|alpha|a|beta|b|rc|preview)\d*/i;
function isStableVersion(version) {
	const normalized = version.trim().replace(/^v/i, "");
	if (!normalized) return false;
	return !UNSTABLE.test(normalized) && !normalized.startsWith("dev-");
}
function parseLatestStable(stdout) {
	const trimmed = stdout.trim();
	if (!trimmed) return;
	try {
		const stable = collectVersions(JSON.parse(trimmed)).find((version) => isStableVersion(version));
		if (stable) return stripVersionPrefix(stable);
	} catch {
		const match = trimmed.match(/\b(?:v)?(\d+\.\d+\.\d+(?:[.-][0-9A-Za-z]+)?)\b/);
		if (match && isStableVersion(match[1])) return stripVersionPrefix(match[1]);
	}
}
function collectVersions(parsed) {
	if (typeof parsed === "string" && parsed) return [parsed];
	if (Array.isArray(parsed)) return parsed.filter((item) => typeof item === "string");
	if (!parsed || typeof parsed !== "object") return [];
	const record = parsed;
	if (typeof record.latest === "string") return [record.latest];
	if (typeof record.version === "string") return [record.version];
	if (Array.isArray(record.versions)) return record.versions.filter((item) => typeof item === "string");
	if (record.versions && typeof record.versions === "object") return Object.keys(record.versions);
	return [];
}
function stripVersionPrefix(version) {
	return version.trim().replace(/^v/i, "");
}
// src/application/resolve-default-constraint.ts
function resolveDefaultConstraint(packageName, { spawn, log = console.error } = {}) {
	const result = captureComposer([
		"show",
		packageName,
		"--available",
		"--format=json"
	], { spawn });
	if (result.status === 0) {
		const version = parseLatestStable(result.stdout);
		if (version) return `^${version}`;
	}
	log(`Warning: could not resolve latest version for ${packageName}; using "*".`);
	return "*";
}
// src/domain/materialized.ts
function buildMaterializedComposer(merged) {
	return {
		name: MATERIALIZED_NAME,
		description: MATERIALIZED_DESCRIPTION,
		require: merged.require,
		requireDev: merged.requireDev
	};
}
function toComposerJson(manifest) {
	return {
		name: manifest.name,
		description: manifest.description,
		require: manifest.require,
		"require-dev": manifest.requireDev
	};
}
// src/domain/merge-require.ts
function mergeRequire({ upstream, current, meta, userDeps }) {
	const merged = {};
	const upstreamRequire = upstream.require ?? {};
	const userOverrides = userDeps.require ?? {};
	const prevUpstream = meta?.require ?? {};
	const currentRequire = current?.require ?? {};
	for (const [name, upstreamConstraint] of Object.entries(upstreamRequire)) {
		if (name === "php") {
			merged[name] = PHP_CONSTRAINT;
			continue;
		}
		if (Object.hasOwn(userOverrides, name)) {
			merged[name] = userOverrides[name];
			continue;
		}
		const currentConstraint = currentRequire[name];
		const prevConstraint = prevUpstream[name];
		if (currentConstraint !== void 0 && prevConstraint !== void 0 && currentConstraint !== prevConstraint) merged[name] = currentConstraint;
		else merged[name] = upstreamConstraint;
	}
	for (const [name, constraint] of Object.entries(userOverrides)) if (!Object.hasOwn(upstreamRequire, name)) merged[name] = constraint;
	for (const [name, constraint] of Object.entries(currentRequire)) {
		if (Object.hasOwn(merged, name) || name === "php") continue;
		const wasUpstream = Object.hasOwn(prevUpstream, name);
		const stillUpstream = Object.hasOwn(upstreamRequire, name);
		if (wasUpstream && !stillUpstream && !Object.hasOwn(userOverrides, name)) continue;
		merged[name] = constraint;
	}
	merged["php"] = PHP_CONSTRAINT;
	return merged;
}
// src/domain/merge-require-dev.ts
function mergeRequireDev({ current, meta, userDeps }) {
	const merged = {};
	const userDev = userDeps.requireDev ?? {};
	const prevUserDev = meta?.userDeps?.requireDev ?? {};
	const currentDev = current?.requireDev ?? {};
	for (const [name, userConstraint] of Object.entries(userDev)) {
		const currentConstraint = currentDev[name];
		const prevConstraint = prevUserDev[name];
		if (currentConstraint !== void 0 && prevConstraint !== void 0 && currentConstraint !== prevConstraint) merged[name] = currentConstraint;
		else merged[name] = userConstraint;
	}
	for (const [name, constraint] of Object.entries(currentDev)) {
		if (Object.hasOwn(merged, name) || Object.hasOwn(userDev, name)) continue;
		if (Object.hasOwn(prevUserDev, name)) continue;
		merged[name] = constraint;
	}
	return merged;
}
// src/domain/official-require.ts
function officialRequireFromComposerJson(composerJson) {
	const extraRequire = composerJson.extra?.["global-composer"]?.require ?? {};
	return {
		...composerJson.require ?? {},
		...extraRequire
	};
}
// src/domain/report.ts
function diffSections(before = {}, after = {}) {
	const added = [];
	const updated = [];
	const removed = [];
	for (const [name, range] of Object.entries(after)) if (!Object.hasOwn(before, name)) added.push({
		name,
		range
	});
	else if (before[name] !== range) updated.push({
		name,
		from: before[name],
		to: range
	});
	for (const name of Object.keys(before)) if (!Object.hasOwn(after, name)) removed.push({
		name,
		range: before[name]
	});
	return {
		added,
		updated,
		removed
	};
}
function buildReport(before, after) {
	return {
		require: diffSections(before?.require, after.require),
		requireDev: diffSections(before?.requireDev, after.requireDev)
	};
}
function hasReportChanges(report) {
	for (const section of Object.values(report)) if (section.added.length > 0 || section.updated.length > 0 || section.removed.length > 0) return true;
	return false;
}
function formatReport(report) {
	const lines = [];
	const sections = [["require", report.require], ["require-dev", report.requireDev]];
	for (const [sectionName, section] of sections) {
		for (const { name, range } of section.added) lines.push(`+ ${sectionName} ${name}:${range}`);
		for (const { name, from, to } of section.updated) lines.push(`~ ${sectionName} ${name}: ${from} -> ${to}`);
		for (const { name, range } of section.removed) lines.push(`- ${sectionName} ${name}:${range}`);
	}
	return lines;
}
// src/application/sync-manifest.ts
function readUpstreamVersion(upstream) {
	const extra = upstream.extra;
	if (extra && typeof extra === "object" && !Array.isArray(extra)) {
		const block = extra["global-composer"];
		if (block && typeof block === "object" && !Array.isArray(block)) {
			const version = block["upstream-version"];
			if (typeof version === "string" && version) return version;
		}
	}
	if (typeof upstream.version === "string" && upstream.version) return upstream.version;
	return "0.0.0-dev";
}
function syncManifest(ctx, { dryRun = false } = {}) {
	const upstream = readJson(ctx.upstreamComposerPath);
	if (!upstream) throw new Error(`Failed to read upstream composer.json: ${ctx.upstreamComposerPath}`);
	const userDeps = readUserDeps(ctx);
	const current = readMaterialized(ctx.materializedComposerPath);
	const metaRaw = readJson(ctx.metaPath);
	const metaUserDeps = metaRaw?.userDeps && typeof metaRaw.userDeps === "object" ? metaRaw.userDeps : {};
	const meta = metaRaw ? {
		upstreamVersion: typeof metaRaw.upstreamVersion === "string" ? metaRaw.upstreamVersion : "",
		require: readConstraintMap(metaRaw.require),
		userDeps: {
			require: readConstraintMap(metaUserDeps.require),
			requireDev: readConstraintMap(metaUserDeps["require-dev"])
		}
	} : null;
	const extra = upstream.extra && typeof upstream.extra === "object" && !Array.isArray(upstream.extra) ? upstream.extra : {};
	const extraBlock = extra["global-composer"] && typeof extra["global-composer"] === "object" && !Array.isArray(extra["global-composer"]) ? extra["global-composer"] : {};
	const upstreamRequire = officialRequireFromComposerJson({
		require: readConstraintMap(upstream.require),
		extra: { "global-composer": { require: readConstraintMap(extraBlock.require) } }
	});
	const merged = {
		require: mergeRequire({
			upstream: { require: upstreamRequire },
			current,
			meta,
			userDeps
		}),
		requireDev: mergeRequireDev({
			current,
			meta,
			userDeps
		})
	};
	const nextPkg = toComposerJson(buildMaterializedComposer(merged));
	const report = buildReport(current, merged);
	const changed = hasReportChanges(report);
	if (!dryRun) {
		writeJson(ctx.materializedComposerPath, nextPkg);
		writeJson(ctx.metaPath, {
			upstreamVersion: readUpstreamVersion(upstream),
			require: { ...upstreamRequire },
			userDeps: {
				require: { ...userDeps.require },
				"require-dev": { ...userDeps.requireDev }
			}
		});
	}
	return {
		changed,
		report,
		nextPkg
	};
}
// src/application/handle-add.ts
function handleAdd(ctx, args) {
	const isDev = args.includes("--dev");
	const positional = args.filter((arg) => arg !== "--dev");
	if (positional.length !== 1) {
		console.error("Usage: global-composer add <vendor/pkg>[:constraint] [--dev]");
		return 1;
	}
	const spec = parseAddSpec(positional[0]);
	if (!spec.valid) {
		console.error("Package name must be in vendor/package form.");
		return 1;
	}
	const constraint = spec.constraint !== void 0 ? spec.constraint : resolveDefaultConstraint(spec.name);
	ensureSetupDir(ctx);
	const userDeps = readUserDeps(ctx);
	if (isDev) userDeps.requireDev[spec.name] = constraint;
	else userDeps.require[spec.name] = constraint;
	writeUserDeps(ctx, userDeps);
	syncManifest(ctx);
	const section = isDev ? "require-dev" : "require";
	console.error(`Added ${spec.name}:${constraint} to user-deps.json (${section}).`);
	return 0;
}
// src/adapters/ccu.ts
function ccuArgs(setupDir, extra) {
	return [
		"--working-dir",
		setupDir,
		"check-updates",
		...extra
	];
}
function runCcuCheck(setupDir, options = {}) {
	return runComposer(ccuArgs(setupDir, [
		"--dry-run",
		"--format",
		"group"
	]), options);
}
function captureCcuJson(setupDir, options = {}) {
	return captureComposer(ccuArgs(setupDir, [
		"--dry-run",
		"--format",
		"json"
	]), options);
}
// src/domain/parse-ccu-json.ts
function extractJsonObject(text) {
	const start = text.indexOf("{");
	const end = text.lastIndexOf("}");
	if (start === -1 || end === -1 || end <= start) return null;
	try {
		return JSON.parse(text.slice(start, end + 1));
	} catch {
		return null;
	}
}
function parseCcuJson(stdout) {
	const data = extractJsonObject(stdout);
	if (!data || typeof data !== "object" || Array.isArray(data)) return [];
	const updates = [];
	for (const [pkg, raw] of Object.entries(data)) {
		if (!raw || typeof raw !== "object") continue;
		updates.push({
			package: pkg,
			constraint: typeof raw.constraint === "string" ? raw.constraint : "",
			installed: typeof raw.installed === "string" ? raw.installed : void 0,
			dev: Boolean(raw.dev),
			inRange: raw.inRange ?? null,
			latest: raw.latest ?? null,
			suggestedConstraint: typeof raw.suggestedConstraint === "string" ? raw.suggestedConstraint : void 0
		});
	}
	return updates;
}
// src/domain/build-check-json.ts
function pickWanted(raw) {
	if (typeof raw.inRange === "string" && raw.inRange) return raw.inRange;
	if (typeof raw.latest === "string" && raw.latest) return raw.latest;
	return "";
}
function isOutdated(raw) {
	const installed = typeof raw.installed === "string" ? raw.installed : "";
	const wanted = pickWanted(raw);
	if (wanted && installed && wanted !== installed) return true;
	if (typeof raw.suggestedConstraint === "string" && typeof raw.constraint === "string" && raw.suggestedConstraint !== raw.constraint) return true;
	return false;
}
function buildCheckJsonPackages(ccuStdout) {
	const data = extractJsonObject(ccuStdout);
	if (!data || typeof data !== "object" || Array.isArray(data)) return [];
	const packages = [];
	for (const [name, rawValue] of Object.entries(data)) {
		if (!rawValue || typeof rawValue !== "object" || Array.isArray(rawValue)) continue;
		const raw = rawValue;
		if (!isOutdated(raw)) continue;
		const current = typeof raw.installed === "string" && raw.installed ? raw.installed : "";
		const wanted = pickWanted(raw);
		if (!current || !wanted) continue;
		const entry = {
			name,
			current,
			wanted,
			dev: Boolean(raw.dev)
		};
		if (typeof raw.constraint === "string" && raw.constraint) entry.constraint = raw.constraint;
		if (typeof raw.suggestedConstraint === "string" && raw.suggestedConstraint) entry.suggestedConstraint = raw.suggestedConstraint;
		if (typeof raw.group === "string" && raw.group) entry.group = raw.group;
		packages.push(entry);
	}
	packages.sort((a, b) => a.name.localeCompare(b.name));
	return packages;
}
function buildCheckJsonPayload(input) {
	const packages = buildCheckJsonPackages(input.ccuStdout);
	return {
		schemaVersion: 1,
		command: "check",
		setupDir: input.setupDir,
		composerHome: input.composerHome,
		checkedAt: input.checkedAt ?? (/* @__PURE__ */ new Date()).toISOString(),
		upToDate: packages.length === 0,
		packages
	};
}
// src/application/prepare.ts
function prepare(ctx) {
	ensureSetupDir(ctx);
	return syncManifest(ctx);
}
// src/application/handle-check.ts
function handleCheck(ctx, format = "group") {
	try {
		prepare(ctx);
	} catch (error) {
		const message = error instanceof Error ? error.message : String(error);
		console.error(message);
		return format === "json" ? 2 : 1;
	}
	if (format === "group") return runCcuCheck(ctx.setupDir);
	let composerHome;
	try {
		composerHome = resolveComposerHome();
	} catch (error) {
		const message = error instanceof Error ? error.message : String(error);
		console.error(message);
		return 2;
	}
	const captured = captureCcuJson(ctx.setupDir);
	if (captured.stderr) process.stderr.write(captured.stderr);
	if (captured.status !== 0) return 3;
	const payload = buildCheckJsonPayload({
		setupDir: ctx.setupDir,
		composerHome,
		ccuStdout: captured.stdout
	});
	console.log(JSON.stringify(payload));
	return 0;
}
// src/domain/install-spec.ts
function toGlobalInstallSpec(name, constraint) {
	const trimmed = typeof constraint === "string" ? constraint.trim() : "";
	if (!trimmed) return name;
	return `${name}:${trimmed}`;
}
// src/domain/platform-package.ts
function isPlatformPackage(name) {
	return name === "php" || name.startsWith("ext-");
}
// src/application/handle-install.ts
function handleInstall(ctx) {
	prepare(ctx);
	const requireMap = readRequire(ctx.materializedComposerPath);
	const specs = Object.entries(requireMap).filter(([name]) => !isPlatformPackage(name)).map(([name, constraint]) => toGlobalInstallSpec(name, constraint));
	if (specs.length === 0) {
		console.error("No packages to install.");
		return 1;
	}
	const allowStatus = allowCcuPlugin();
	if (allowStatus !== 0) return allowStatus;
	return runComposer([
		"global",
		"require",
		"--",
		...specs
	]);
}
// src/domain/build-list-json.ts
function parseGlobalShowJson(stdout) {
	const trimmed = stdout.trim();
	if (!trimmed) return [];
	let parsed;
	try {
		parsed = JSON.parse(trimmed);
	} catch {
		return [];
	}
	if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return [];
	const installed = parsed.installed;
	if (!Array.isArray(installed)) return [];
	const packages = [];
	for (const row of installed) {
		if (!row || typeof row !== "object" || Array.isArray(row)) continue;
		const name = row.name;
		const version = row.version;
		if (typeof name !== "string" || typeof version !== "string") continue;
		packages.push({
			name,
			version
		});
	}
	packages.sort((a, b) => a.name.localeCompare(b.name));
	return packages;
}
function buildListJsonPayload(input) {
	return {
		schemaVersion: 1,
		command: "list",
		setupDir: input.setupDir,
		composerHome: input.composerHome,
		listedAt: input.listedAt ?? (/* @__PURE__ */ new Date()).toISOString(),
		packages: parseGlobalShowJson(input.showStdout)
	};
}
// src/application/handle-list.ts
function handleList(ctx, format = "text") {
	if (format === "text") {
		const home = resolveComposerHome();
		console.log(`COMPOSER_HOME=${home}`);
		return runComposer(["global", "show"]);
	}
	let composerHome;
	try {
		composerHome = resolveComposerHome();
	} catch (error) {
		const message = error instanceof Error ? error.message : String(error);
		console.error(message);
		return 2;
	}
	const captured = captureComposer([
		"global",
		"show",
		"--format=json"
	]);
	if (captured.stderr) process.stderr.write(captured.stderr);
	if (captured.status !== 0) return 3;
	const payload = buildListJsonPayload({
		setupDir: ctx.setupDir,
		composerHome,
		showStdout: captured.stdout
	});
	console.log(JSON.stringify(payload));
	return 0;
}
// src/domain/remove-policy.ts
function evaluateRemovePolicy(input) {
	if (input.name === "stein2nd/global-composer") return {
		allowed: false,
		reason: `Refusing to remove ${SELF_PACKAGE} via remove (use composer global remove separately if needed).`
	};
	const userSection = input.isDev ? input.userDeps.requireDev : input.userDeps.require;
	if (Object.hasOwn(userSection, input.name)) return { allowed: true };
	const upstreamSection = input.isDev ? input.upstreamRequireDev : input.upstreamRequire;
	if (Object.hasOwn(upstreamSection, input.name)) return {
		allowed: false,
		reason: "Package is upstream-managed. Add an explicit user-deps entry or edit user-deps.json before remove."
	};
	const matSection = input.isDev ? input.materialized?.requireDev ?? {} : input.materialized?.require ?? {};
	if (Object.hasOwn(matSection, input.name)) return { allowed: true };
	return {
		allowed: false,
		reason: "Package is not in the effective manifest for this section."
	};
}
function removeFromUserDeps(userDeps, name, isDev) {
	const next = {
		require: { ...userDeps.require },
		requireDev: { ...userDeps.requireDev }
	};
	if (isDev) delete next.requireDev[name];
	else delete next.require[name];
	return next;
}
// src/domain/parse-subcommand-args.ts
function parseUpgradeArgs(args) {
	let isDev = false;
	let toVersion;
	const positional = [];
	for (let i = 0; i < args.length; i += 1) {
		const arg = args[i];
		if (arg === "--dev") isDev = true;
		else if (arg === "--to") {
			const value = args[i + 1];
			if (!value || value.startsWith("--")) return {
				name: "",
				isDev,
				invalid: true
			};
			toVersion = value;
			i += 1;
		} else positional.push(arg);
	}
	if (positional.length !== 1) return {
		name: "",
		isDev,
		toVersion,
		invalid: true
	};
	return {
		name: positional[0],
		isDev,
		toVersion,
		invalid: false
	};
}
function parseRemoveArgs(args) {
	let isDev = false;
	let keepGlobal = false;
	const positional = [];
	for (let i = 0; i < args.length; i += 1) {
		const arg = args[i];
		if (arg === "--dev") isDev = true;
		else if (arg === "--keep-global") keepGlobal = true;
		else positional.push(arg);
	}
	if (positional.length !== 1) return {
		name: "",
		isDev,
		keepGlobal,
		invalid: true
	};
	return {
		name: positional[0],
		isDev,
		keepGlobal,
		invalid: false
	};
}
// src/application/handle-remove.ts
function handleRemove(ctx, args) {
	const parsed = parseRemoveArgs(args);
	if (parsed.invalid || !isComposerPackageName(parsed.name)) {
		console.error("Usage: global-composer remove <vendor/package> [--dev] [--keep-global]");
		return 1;
	}
	try {
		ensureSetupDir(ctx);
	} catch (error) {
		const message = error instanceof Error ? error.message : String(error);
		console.error(message);
		return 2;
	}
	const upstream = readJson(ctx.upstreamComposerPath);
	const userDeps = readUserDeps(ctx);
	const materialized = readMaterialized(ctx.materializedComposerPath);
	const policy = evaluateRemovePolicy({
		name: parsed.name,
		isDev: parsed.isDev,
		upstreamRequire: readConstraintMap(upstream?.require),
		upstreamRequireDev: readConstraintMap(upstream?.["require-dev"]),
		userDeps,
		materialized
	});
	if (!policy.allowed) {
		console.error(policy.reason ?? "Remove not allowed.");
		return 1;
	}
	const nextUserDeps = removeFromUserDeps(userDeps, parsed.name, parsed.isDev);
	try {
		writeUserDeps(ctx, nextUserDeps);
		syncManifest(ctx);
	} catch (error) {
		const message = error instanceof Error ? error.message : String(error);
		console.error(message);
		return 2;
	}
	const actions = ["user-deps", "manifest"];
	if (!parsed.keepGlobal) {
		const result = captureComposer([
			"global",
			"remove",
			parsed.name,
			"--no-interaction"
		]);
		if (result.status !== 0) {
			const message = result.stderr.trim() || "composer global remove failed.";
			if (!/not found|is not installed/i.test(message)) {
				console.error(message);
				return 3;
			}
		} else actions.push("global");
	}
	console.log(`Removed ${parsed.name} (${actions.join(", ")}).`);
	return 0;
}
// src/application/handle-sync.ts
function handleSync(ctx, dryRun) {
	ensureSetupDir(ctx);
	const { changed, report } = syncManifest(ctx, { dryRun });
	if (dryRun) {
		const lines = formatReport(report);
		if (lines.length === 0) console.error("No changes.");
		else for (const line of lines) console.error(line);
		return 0;
	}
	if (changed) console.error(`Synced materialized manifest: ${ctx.materializedComposerPath}`);
	return 0;
}
// src/domain/apply-ccu-updates.ts
function applyCcuUpdates(current, updates) {
	const requireMap = { ...current.require };
	const requireDev = { ...current.requireDev };
	for (const update of updates) {
		const suggested = update.suggestedConstraint;
		if (!suggested) continue;
		if (update.dev) {
			if (Object.hasOwn(requireDev, update.package)) requireDev[update.package] = suggested;
			continue;
		}
		if (update.package === "php") continue;
		if (Object.hasOwn(requireMap, update.package)) requireMap[update.package] = suggested;
	}
	requireMap["php"] = PHP_CONSTRAINT;
	return {
		...current,
		require: requireMap,
		requireDev
	};
}
// src/application/handle-update.ts
function handleUpdate(ctx) {
	prepare(ctx);
	const captured = captureCcuJson(ctx.setupDir);
	if (captured.stderr) process.stderr.write(captured.stderr);
	if (captured.status !== 0) {
		if (captured.stdout) process.stdout.write(captured.stdout);
		return captured.status;
	}
	const current = readMaterialized(ctx.materializedComposerPath) ?? {
		require: { ["php"]: ">=8.3" },
		requireDev: {}
	};
	const next = applyCcuUpdates({
		name: MATERIALIZED_NAME,
		description: MATERIALIZED_DESCRIPTION,
		require: current.require,
		requireDev: current.requireDev
	}, parseCcuJson(captured.stdout));
	writeJson(ctx.materializedComposerPath, toComposerJson(next));
	if (captured.stdout.trim()) process.stdout.write(captured.stdout.endsWith("\n") ? captured.stdout : `${captured.stdout}\n`);
	return 0;
}
// src/domain/resolve-upgrade-target.ts
function pickConcrete(update) {
	if (typeof update.inRange === "string" && update.inRange) return update.inRange;
	if (typeof update.latest === "string" && update.latest) return update.latest;
}
function upgradeTargetFromExplicitVersion(name, explicitTo, registryOk) {
	if (!registryOk) return {
		ok: false,
		code: 4,
		message: `Cannot resolve ${name}@${explicitTo} on the registry.`
	};
	return {
		ok: true,
		concrete: explicitTo,
		suggestedConstraint: `^${explicitTo}`
	};
}
function upgradeTargetFromCcu(name, updates) {
	const update = updates.find((entry) => entry.package === name);
	if (!update) return {
		ok: false,
		code: 1,
		message: `No upgrade candidate for ${name} (already up to date or not managed in check).`
	};
	const concrete = pickConcrete(update);
	if (!concrete) return {
		ok: false,
		code: 4,
		message: `No upgrade version resolved for ${name}.`
	};
	return {
		ok: true,
		concrete,
		suggestedConstraint: typeof update.suggestedConstraint === "string" && update.suggestedConstraint ? update.suggestedConstraint : `^${concrete}`
	};
}
// src/application/handle-upgrade.ts
function handleUpgrade(ctx, args) {
	const parsed = parseUpgradeArgs(args);
	if (parsed.invalid || !isComposerPackageName(parsed.name)) {
		console.error("Usage: global-composer upgrade <vendor/package> [--to <semver>] [--dev]");
		return 1;
	}
	try {
		prepare(ctx);
	} catch (error) {
		const message = error instanceof Error ? error.message : String(error);
		console.error(message);
		return 2;
	}
	const materialized = readMaterialized(ctx.materializedComposerPath) ?? {
		require: { ["php"]: ">=8.3" },
		requireDev: {}
	};
	const section = parsed.isDev ? materialized.requireDev : materialized.require;
	if (!Object.hasOwn(section, parsed.name)) {
		console.error(`${parsed.name} is not in materialized ${parsed.isDev ? "require-dev" : "require"} (manifest not managed).`);
		return 1;
	}
	let resolved;
	if (parsed.toVersion) {
		const registry = captureComposer([
			"show",
			`${parsed.name}:${parsed.toVersion}`,
			"--format=json"
		]);
		resolved = upgradeTargetFromExplicitVersion(parsed.name, parsed.toVersion, registry.status === 0);
	} else {
		const captured = captureCcuJson(ctx.setupDir);
		if (captured.stderr) process.stderr.write(captured.stderr);
		if (captured.status !== 0) {
			console.error(captured.stderr.trim() || "CCU check-updates failed.");
			return 3;
		}
		resolved = upgradeTargetFromCcu(parsed.name, parseCcuJson(captured.stdout));
	}
	if (!resolved.ok) {
		console.error(resolved.message);
		return resolved.code;
	}
	const nextRequire = { ...materialized.require };
	const nextRequireDev = { ...materialized.requireDev };
	if (parsed.isDev) nextRequireDev[parsed.name] = resolved.suggestedConstraint;
	else nextRequire[parsed.name] = resolved.suggestedConstraint;
	nextRequire["php"] = PHP_CONSTRAINT;
	const next = {
		name: MATERIALIZED_NAME,
		description: MATERIALIZED_DESCRIPTION,
		require: nextRequire,
		requireDev: nextRequireDev
	};
	try {
		writeJson(ctx.materializedComposerPath, toComposerJson(next));
	} catch (error) {
		const message = error instanceof Error ? error.message : String(error);
		console.error(message);
		return 2;
	}
	const userDeps = readUserDeps(ctx);
	const userSection = parsed.isDev ? userDeps.requireDev : userDeps.require;
	if (Object.hasOwn(userSection, parsed.name)) {
		const nextUserDeps = {
			require: { ...userDeps.require },
			requireDev: { ...userDeps.requireDev }
		};
		if (parsed.isDev) nextUserDeps.requireDev[parsed.name] = resolved.suggestedConstraint;
		else nextUserDeps.require[parsed.name] = resolved.suggestedConstraint;
		try {
			writeUserDeps(ctx, nextUserDeps);
		} catch (error) {
			const message = error instanceof Error ? error.message : String(error);
			console.error(message);
			return 2;
		}
	}
	if (allowCcuPlugin() !== 0) return 3;
	if (runComposer([
		"global",
		"require",
		"--",
		toGlobalInstallSpec(parsed.name, resolved.suggestedConstraint)
	]) !== 0) return 3;
	console.log(`Upgraded ${parsed.name} to ${resolved.concrete} (manifest + global).`);
	return 0;
}
// src/domain/parse-format-arg.ts
function parseFormatArg(restArgs, { allowed, defaultFormat, flag = "--format" }) {
	let format = defaultFormat;
	const extras = [];
	for (let i = 0; i < restArgs.length; i += 1) {
		const arg = restArgs[i];
		if (arg === flag) {
			const value = restArgs[i + 1];
			if (value === void 0 || !allowed.includes(value)) return {
				format: null,
				invalid: true
			};
			format = value;
			i += 1;
		} else extras.push(arg);
	}
	if (extras.length > 0) return {
		format: null,
		invalid: true
	};
	return {
		format,
		invalid: false
	};
}
// src/cli/usage.ts
var USAGE = `Usage: global-composer <check|update|install|sync|add|list|upgrade|remove>

  check     Check for available updates (composer check-updates --dry-run)
  update    Update version constraints in composer.json (ccu)
  install   Install require into the Composer global project
  sync      Merge upstream + user-deps into materialized composer.json
  add       Add a package to user-deps.json (optional: --dev)
  list     List packages in the Composer global project (composer global show)
  upgrade   Upgrade a single package in manifest and Composer global
  remove    Remove a package from user-deps, sync, and composer global
`;
function printUsage() {
	console.error(USAGE);
}
// src/cli/run.ts
function runMain(argv) {
	const [subcommand, ...rest] = argv;
	const ctx = resolveSetupContext(resolvePackageRoot());
	try {
		if (subcommand === "check") {
			const parsed = parseFormatArg(rest, {
				allowed: ["group", "json"],
				defaultFormat: "group"
			});
			if (parsed.invalid) {
				printUsage();
				return 1;
			}
			return handleCheck(ctx, parsed.format);
		}
		if (subcommand === "list") {
			const parsed = parseFormatArg(rest, {
				allowed: ["text", "json"],
				defaultFormat: "text"
			});
			if (parsed.invalid) {
				printUsage();
				return 1;
			}
			return handleList(ctx, parsed.format);
		}
		switch (subcommand) {
			case "update":
				if (rest.length > 0) {
					printUsage();
					return 1;
				}
				return handleUpdate(ctx);
			case "install":
				if (rest.length > 0) {
					printUsage();
					return 1;
				}
				return handleInstall(ctx);
			case "sync":
				if (rest.some((arg) => arg !== "--dry-run")) {
					printUsage();
					return 1;
				}
				return handleSync(ctx, rest.includes("--dry-run"));
			case "add": {
				const positional = rest.filter((arg) => arg !== "--dev");
				if (positional.length !== 1 || !parseAddSpec(positional[0]).valid) {
					printUsage();
					return 1;
				}
				return handleAdd(ctx, rest);
			}
			case "upgrade": return handleUpgrade(ctx, rest);
			case "remove": return handleRemove(ctx, rest);
			default:
				printUsage();
				return 1;
		}
	} catch (error) {
		const message = error instanceof Error ? error.message : String(error);
		console.error(message);
		return 1;
	}
}
// src/cli/main.ts
process.exit(runMain(process.argv.slice(2)));

//# sourceMappingURL=global-composer.js.map