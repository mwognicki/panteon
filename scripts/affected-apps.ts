import { execFileSync } from "node:child_process";
import { appendFileSync, existsSync, readFileSync, readdirSync } from "node:fs";
import { pathToFileURL } from "node:url";

import type { IChangeEvent, IWorkspace, IWorkspaceManifest } from "./affected-apps.types";

const IMAGE_APPS = ["gateway", "web"];
const SHARED_INPUTS = new Set([
  "package.json",
  "pnpm-lock.yaml",
  "pnpm-workspace.yaml",
  "turbo.json",
  ".npmrc",
  ".node-version",
  ".nvmrc",
  "tsconfig.json",
]);

export function selectAffectedApps(files: string[] | undefined, workspaces: IWorkspace[]) {
  const images = new Set<string>();
  let gatewayTests = false;
  let rejewskiTests = false;
  const all = () => {
    gatewayTests = true;
    rejewskiTests = true;
    IMAGE_APPS.forEach((app) => images.add(app));
  };

  if (files === undefined) all();
  for (const file of files ?? []) {
    if (/\.(md|mdx)$/i.test(file) || file.startsWith("docs/") || file.startsWith("apps/docs/"))
      continue;
    if (
      SHARED_INPUTS.has(file) ||
      file.startsWith("patches/") ||
      file.startsWith("scripts/affected-apps")
    ) {
      all();
      continue;
    }
    if (file === ".github/workflows/gateway-tests.yml") {
      gatewayTests = true;
      continue;
    }
    if (file === ".github/workflows/rejewski-tests.yml") {
      rejewskiTests = true;
      continue;
    }
    if (
      [
        ".dockerignore",
        ".github/workflows/publish-images.yml",
        "scripts/build-metadata.ts",
      ].includes(file)
    ) {
      IMAGE_APPS.forEach((app) => images.add(app));
      continue;
    }
    if (file.startsWith(".github/")) continue;
    if (file.startsWith("infra/") || file.startsWith("scripts/publish-helm-chart.")) continue;

    const owner = workspaces.find((workspace) => file.startsWith(`${workspace.directory}/`));
    if (!owner) {
      all();
      continue;
    }
    const affected = new Set([owner.name]);
    for (const name of affected) {
      for (const workspace of workspaces) {
        if (workspace.dependencies.includes(name)) affected.add(workspace.name);
      }
    }
    const testOnly =
      /(?:^|\/)(?:test|tests|__tests__)\//.test(file) ||
      /\.(?:spec|test)\.[cm]?[jt]sx?$/.test(file) ||
      /\/(?:vitest\.config\.[^/]+|tsconfig\.test\.json)$/.test(file);
    for (const workspace of workspaces.filter((item) => affected.has(item.name))) {
      if (workspace.directory === "packages/rejewski") rejewskiTests = true;
      if (workspace.directory === "apps/gateway" && !file.endsWith("/Dockerfile"))
        gatewayTests = true;
      for (const app of IMAGE_APPS) {
        if (
          workspace.directory === `apps/${app}` &&
          !(testOnly && owner.directory.startsWith("apps/"))
        )
          images.add(app);
      }
    }
  }
  return { gatewayTests, rejewskiTests, images: IMAGE_APPS.filter((app) => images.has(app)) };
}

export function selectChart(files: string[] | undefined, images: string[]) {
  return (
    images.length > 0 ||
    files === undefined ||
    files.some(
      (file) =>
        !/\.(md|mdx)$/i.test(file) &&
        (file.startsWith("infra/charts/panteon/") ||
          file.startsWith("scripts/publish-helm-chart.")),
    )
  );
}

export function compareEvent(eventName: string, event: IChangeEvent) {
  if (eventName === "workflow_dispatch") return undefined;
  if (!["pull_request", "push"].includes(eventName))
    throw new Error(`Unsupported event: ${eventName}`);
  const base = eventName === "pull_request" ? event.pull_request?.base.sha : event.before;
  const head = eventName === "pull_request" ? event.pull_request?.head.sha : event.after;
  if (
    !base ||
    !head ||
    !/^[a-f0-9]{40}$/i.test(base) ||
    !/^[a-f0-9]{40}$/i.test(head) ||
    /^0+$/.test(base)
  )
    return undefined;
  const comparison = `${base}${eventName === "pull_request" ? "..." : ".."}${head}`;
  try {
    return execFileSync("git", ["diff", "--name-only", "--no-renames", "-z", comparison], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    })
      .split("\0")
      .filter(Boolean);
  } catch {
    console.warn("Comparison history unavailable; selecting all workspace checks and images.");
    return undefined;
  }
}

function readWorkspaces(): IWorkspace[] {
  return ["apps", "packages"].flatMap((parent) =>
    readdirSync(parent, { withFileTypes: true })
      .filter((entry) => entry.isDirectory() && existsSync(`${parent}/${entry.name}/package.json`))
      .map((entry) => {
        const directory = `${parent}/${entry.name}`;
        const manifest = JSON.parse(
          readFileSync(`${directory}/package.json`, "utf8"),
        ) as IWorkspaceManifest;
        return {
          name: manifest.name,
          directory,
          dependencies: Object.keys({
            ...manifest.dependencies,
            ...manifest.devDependencies,
            ...manifest.optionalDependencies,
            ...manifest.peerDependencies,
          }),
        };
      }),
  );
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const event = JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH!, "utf8")) as IChangeEvent;
  const files = compareEvent(process.env.GITHUB_EVENT_NAME!, event);
  const result = selectAffectedApps(files, readWorkspaces());
  const chart = selectChart(files, result.images);
  if (process.env.GITHUB_OUTPUT) {
    appendFileSync(
      process.env.GITHUB_OUTPUT,
      [
        `gateway_tests=${result.gatewayTests}`,
        `rejewski_tests=${result.rejewskiTests}`,
        `has_images=${result.images.length > 0}`,
        `has_chart=${chart}`,
        `matrix=${JSON.stringify({ app: result.images })}`,
        "",
      ].join("\n"),
    );
  }
  console.log(JSON.stringify({ ...result, chart }));
}
