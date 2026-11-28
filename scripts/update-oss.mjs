#!/usr/bin/env node
// Rebuilds the open-source card (assets/oss-{light,dark}.svg) and the OSS block in
// README.md from my pull requests to other people's public repositories.
// No dependencies. Needs Node 20+ and a token in GITHUB_TOKEN (or GH_TOKEN).

import { mkdir, readFile, writeFile } from "node:fs/promises";
import { ossNames } from "./profile.mjs";
import { THEMES, WIDTH, chip, esc, eyebrow, frame, textWidth } from "./theme.mjs";

const login = process.env.GH_LOGIN || process.env.GITHUB_REPOSITORY_OWNER;
const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
if (!login || !token) {
  console.error("Set GH_LOGIN (or GITHUB_REPOSITORY_OWNER) and GITHUB_TOKEN.");
  process.exit(1);
}

const root = new URL("../", import.meta.url);
const START = "<!--OSS:START-->";
const END = "<!--OSS:END-->";
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MAX_MERGED_ROWS = 8;

const prettyDate = (iso) => {
  const d = new Date(iso);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
};
const stars = (n) => (n >= 10000 ? `${Math.round(n / 1000)}k` : n >= 1000 ? `${(n / 1000).toFixed(1).replace(/\.0$/, "")}k` : String(n));
const projectName = (repo) => ossNames[repo] ?? repo.split("/")[1].replace(/^./, (c) => c.toUpperCase());

async function fetchPullRequests() {
  const query = `query($q: String!, $after: String) {
    search(query: $q, type: ISSUE, first: 100, after: $after) {
      pageInfo { hasNextPage endCursor }
      nodes {
        ... on PullRequest {
          title url state merged mergedAt createdAt isDraft
          repository { nameWithOwner stargazerCount isPrivate }
        }
      }
    }
  }`;
  const prs = [];
  let after = null;
  do {
    const res = await fetch("https://api.github.com/graphql", {
      method: "POST",
      headers: {
        authorization: `bearer ${token}`,
        "content-type": "application/json",
        "user-agent": `${login}-oss-card`,
      },
      body: JSON.stringify({ query, variables: { q: `is:pr author:${login} -user:${login}`, after } }),
    });
    const body = await res.json();
    if (!res.ok || body.errors || !body.data?.search) {
      throw new Error(`GitHub API ${res.status}: ${JSON.stringify(body.errors ?? body)}`);
    }
    prs.push(...body.data.search.nodes);
    after = body.data.search.pageInfo.hasNextPage ? body.data.search.pageInfo.endCursor : null;
  } while (after);

  // Only real contributions to public projects: no drafts, nothing closed unmerged,
  // and not the follow-up PRs that just add my name to a credits file.
  return prs.filter(
    (pr) =>
      pr?.repository &&
      !pr.repository.isPrivate &&
      !pr.isDraft &&
      (pr.merged || pr.state === "OPEN") &&
      !/\bcredits?\b/i.test(pr.title),
  );
}

function summarise(prs) {
  const merged = prs.filter((p) => p.merged).sort((a, b) => b.mergedAt.localeCompare(a.mergedAt));
  const open = prs.filter((p) => !p.merged).sort((a, b) => b.repository.stargazerCount - a.repository.stargazerCount);
  const mergedRepos = new Map(merged.map((p) => [p.repository.nameWithOwner, p.repository.stargazerCount]));
  return {
    merged,
    open,
    projects: new Set(prs.map((p) => p.repository.nameWithOwner)).size,
    mergedStars: [...mergedRepos.values()].reduce((a, b) => a + b, 0),
    updated: new Date().toISOString(),
  };
}

function fit(text, size, maxWidth) {
  if (textWidth(text, size) <= maxWidth) return text;
  let out = text;
  while (out.length > 1 && textWidth(`${out}…`, size) > maxWidth) out = out.slice(0, -1);
  return `${out.trimEnd()}…`;
}

function renderCard(s, t) {
  const X = 32;
  const inner = WIDTH - 2 * X;
  let svg =
    `<text x="${X}" y="46" font-size="15" font-weight="600" fill="${t.ink}">Open-source contributions</text>` +
    `<text x="${WIDTH - X}" y="46" font-size="12" text-anchor="end" fill="${t.muted}">Updated ${prettyDate(s.updated)}</text>`;

  const tiles = [
    [String(s.merged.length), "pull requests merged"],
    [stars(s.mergedStars), "stars on those projects"],
    [String(s.open.length), "pull requests in review"],
    [String(s.projects), "projects contributed to"],
  ];
  const tileW = inner / tiles.length;
  tiles.forEach(([value, label], i) => {
    const x = X + i * tileW;
    svg += `<text x="${x}" y="96" font-size="28" font-weight="700" fill="${t.ink}">${esc(value)}</text>`;
    svg += `<text x="${x}" y="116" font-size="12.5" fill="${t.secondary}">${esc(fit(label, 12.5, tileW - 16))}</text>`;
  });

  let y = 142;
  if (s.merged.length) {
    svg += `<line x1="${X}" y1="${y}" x2="${WIDTH - X}" y2="${y}" stroke="${t.border}"/>`;
    y += 32;
    svg += eyebrow(X, y, "Merged", t);
    y += 14;
    const rows = s.merged.slice(0, MAX_MERGED_ROWS);
    for (const pr of rows) {
      const name = projectName(pr.repository.nameWithOwner);
      const date = `Merged ${prettyDate(pr.mergedAt)}`;
      const nameW = textWidth(name, 15, { bold: true });
      const star = chip(X + 18 + nameW + 10, y + 7, `★ ${stars(pr.repository.stargazerCount)}`, t, { size: 11.5, height: 22, padX: 8 });
      svg +=
        `<rect x="${X + 0.5}" y="${y + 0.5}" width="${inner - 1}" height="55" rx="10" fill="${t.raised}" stroke="${t.border}"/>` +
        `<text x="${X + 18}" y="${y + 23}" font-size="15" font-weight="600" fill="${t.ink}">${esc(name)}</text>` +
        star.svg +
        `<circle cx="${WIDTH - X - 18 - textWidth(date, 12) - 12}" cy="${y + 19}" r="4" fill="${t.good}"/>` +
        `<text x="${WIDTH - X - 18}" y="${y + 23}" font-size="12" text-anchor="end" fill="${t.muted}">${esc(date)}</text>` +
        `<text x="${X + 18}" y="${y + 43}" font-size="12.5" fill="${t.secondary}">${esc(fit(pr.title, 12.5, inner - 36))}</text>`;
      y += 64;
    }
    if (s.merged.length > rows.length) {
      svg += `<text x="${X}" y="${y + 10}" font-size="12" fill="${t.muted}">and ${s.merged.length - rows.length} more, listed below</text>`;
      y += 22;
    }
    y -= 8;
  }

  if (s.open.length) {
    y += 22;
    svg += eyebrow(X, y + 4, "In review", t);
    y += 16;
    let cx = X;
    const h = 26;
    for (const pr of s.open) {
      const label = `${projectName(pr.repository.nameWithOwner)}  ★ ${stars(pr.repository.stargazerCount)}`;
      const w = Math.ceil(textWidth(label, 12) + 22);
      if (cx > X && cx + w > X + inner) {
        cx = X;
        y += h + 8;
      }
      svg += chip(cx, y, label, t, { size: 12, height: h, padX: 11 }).svg;
      cx += w + 8;
    }
    y += h;
  }

  const desc =
    `${s.merged.length} pull requests merged into ${new Set(s.merged.map((p) => p.repository.nameWithOwner)).size} open-source projects with ${stars(s.mergedStars)} stars between them, ${s.open.length} more in review. ` +
    (s.merged.length ? `Merged: ${s.merged.map((p) => `${projectName(p.repository.nameWithOwner)} (${p.title})`).join("; ")}. ` : "") +
    (s.open.length ? `In review: ${[...new Set(s.open.map((p) => projectName(p.repository.nameWithOwner)))].join(", ")}.` : "");

  return frame(y + 30, t, { title: "Open-source contributions", desc, body: svg });
}

function renderReadmeBlock(s) {
  const line = (pr) =>
    `- **[${projectName(pr.repository.nameWithOwner)}](https://github.com/${pr.repository.nameWithOwner})** ` +
    `<sub>★ ${stars(pr.repository.stargazerCount)}</sub>: [${pr.title.replace(/([\[\]])/g, "\\$1").replace(/</g, "&lt;").replace(/>/g, "&gt;")}](${pr.url})`;
  const alt =
    `${s.merged.length} pull requests merged into open-source projects with ${stars(s.mergedStars)} stars between them, ` +
    `${s.open.length} more in review. The full list follows as text.`;
  const out = [
    START,
    "<picture>",
    '  <source media="(prefers-color-scheme: dark)" srcset="assets/oss-dark.svg">',
    `  <img src="assets/oss-light.svg" width="100%" alt="${esc(alt)}">`,
    "</picture>",
    "",
  ];
  if (s.merged.length) out.push("**Merged**", "", ...s.merged.map(line), "");
  if (s.open.length) {
    out.push(
      "<details>",
      `<summary>In review (${s.open.length})</summary>`,
      "",
      ...s.open.map(line),
      "",
      "</details>",
      "",
    );
  }
  out.push(`<sub>Pulled from GitHub twice a day by <a href=".github/workflows/activity.yml">a GitHub Action</a>.</sub>`, END);
  return out.join("\n");
}

async function writeIfChanged(relPath, content) {
  const url = new URL(relPath, root);
  const before = await readFile(url, "utf8").catch(() => null);
  if (before === content) return false;
  await writeFile(url, content);
  return true;
}

const prs = await fetchPullRequests();
const s = summarise(prs);

await mkdir(new URL("assets/", root), { recursive: true });
const changed = [];
// The date in the card changes every run; only rewrite when something else did too.
const sameDay = (svg) => svg.replace(/Updated [^<]+/, "");
for (const [name, t] of Object.entries(THEMES)) {
  const file = `assets/oss-${name}.svg`;
  const next = renderCard(s, t);
  const before = await readFile(new URL(file, root), "utf8").catch(() => null);
  if (before && sameDay(before) === sameDay(next)) continue;
  if (await writeIfChanged(file, next)) changed.push(file);
}

const readme = await readFile(new URL("README.md", root), "utf8");
const from = readme.indexOf(START);
const to = readme.indexOf(END);
if (from === -1 || to === -1 || to < from) {
  throw new Error(`README.md needs a ${START} ... ${END} block.`);
}
const nextReadme = readme.slice(0, from) + renderReadmeBlock(s) + readme.slice(to + END.length);
if (await writeIfChanged("README.md", nextReadme)) changed.push("README.md");

console.log(
  JSON.stringify(
    { login, merged: s.merged.length, open: s.open.length, projects: s.projects, mergedStars: s.mergedStars, changed },
    null,
    2,
  ),
);
