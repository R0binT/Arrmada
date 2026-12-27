import {
  APK_NAME_PREFIX,
  APK_NAME_SUFFIX,
  GITHUB_RELEASES_LATEST_URL,
} from "./constants";
import type { FetchLatestReleaseResult, LatestRelease } from "./types";

type GitHubAsset = {
  readonly name?: unknown;
  readonly browser_download_url?: unknown;
  readonly size?: unknown;
};

type GitHubReleasePayload = {
  readonly tag_name?: unknown;
  readonly assets?: unknown;
};

type ParsedRelease =
  | { readonly ok: true; readonly release: LatestRelease }
  | { readonly ok: false; readonly kind: "parse" | "noApk" };

const SEMVER_TAG_RE = /^(?:[A-Za-z0-9._-]+-)?v?(\d+\.\d+\.\d+)$/;

const parseVersionFromTag = (tag: string): string | null => {
  const match = SEMVER_TAG_RE.exec(tag.trim());
  if (!match) return null;
  return match[1] ?? null;
};

const findApkAsset = (
  assets: readonly GitHubAsset[],
  version: string,
): { readonly url: string; readonly size?: number } | null => {
  const expectedName = `${APK_NAME_PREFIX}${version}${APK_NAME_SUFFIX}`;
  for (const asset of assets) {
    if (
      asset.name === expectedName &&
      typeof asset.browser_download_url === "string"
    ) {
      const size =
        typeof asset.size === "number" && asset.size >= 0 ? asset.size : undefined;
      return { url: asset.browser_download_url, size };
    }
  }
  return null;
};

const parseRelease = (payload: GitHubReleasePayload): ParsedRelease => {
  if (typeof payload.tag_name !== "string") return { ok: false, kind: "parse" };
  const tag = payload.tag_name;
  const version = parseVersionFromTag(tag);
  if (!version) return { ok: false, kind: "parse" };
  if (!Array.isArray(payload.assets)) return { ok: false, kind: "parse" };
  const apk = findApkAsset(payload.assets as readonly GitHubAsset[], version);
  if (!apk) return { ok: false, kind: "noApk" };
  return {
    ok: true,
    release: { version, tag, apkUrl: apk.url, apkSize: apk.size },
  };
};

const FETCH_TIMEOUT_MS = 15_000;

export const fetchLatestRelease = async (deps?: {
  readonly fetchFn?: typeof fetch;
}): Promise<FetchLatestReleaseResult> => {
  const fetchFn = deps?.fetchFn ?? fetch;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  let response: Response;
  try {
    response = await fetchFn(GITHUB_RELEASES_LATEST_URL, {
      headers: {
        Accept: "application/vnd.github+json",
      },
      signal: controller.signal,
    });
  } catch {
    clearTimeout(timer);
    return { ok: false, error: { kind: "network" } };
  }
  if (!response.ok) {
    clearTimeout(timer);
    return { ok: false, error: { kind: "http" } };
  }
  try {
    const payload = (await response.json()) as GitHubReleasePayload;
    const parsed = parseRelease(payload);
    if (!parsed.ok) return { ok: false, error: { kind: parsed.kind } };
    return { ok: true, release: parsed.release };
  } catch {
    return { ok: false, error: { kind: "parse" } };
  } finally {
    clearTimeout(timer);
  }
};