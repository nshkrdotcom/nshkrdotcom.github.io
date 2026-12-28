const MARKDOWN_TYPE = "text/markdown";

function parseAccept(header) {
  return (header || "").split(",").map((entry) => {
    const [type, ...params] = entry.trim().toLowerCase().split(";").map((part) => part.trim());
    const quality = params.find((part) => part.startsWith("q="));
    const q = quality ? Number(quality.slice(2)) : 1;
    return { type, q: Number.isFinite(q) && q >= 0 && q <= 1 ? q : 0 };
  }).filter(({ type }) => type);
}

function prefersMarkdown(header) {
  const tokens = parseAccept(header);
  // A specific media range takes precedence over a wildcard, including q=0.
  const quality = (type) => {
    for (const match of [type, "text/*", "*/*"]) {
      const matching = tokens.filter((token) => token.type === match);
      if (matching.length) return Math.max(...matching.map((token) => token.q));
    }
    return 0;
  };
  const explicit = tokens.filter(({ type }) => type === MARKDOWN_TYPE || type === "text/x-markdown");
  const markdownQ = explicit.length ? Math.max(...explicit.map(({ q }) => q)) : 0;
  return markdownQ > 0 && markdownQ > quality("text/html");
}

function buildMarkdownPath(pathname) {
  if (pathname === "/") return "/index.md";
  if (pathname.endsWith("/")) return `${pathname}index.md`;
  if (pathname.endsWith(".html")) return pathname.slice(0, -5) + ".md";
  return `${pathname}/index.md`;
}

function canonicalURL(requestURL) {
  const url = new URL(requestURL);
  url.search = "";
  url.hash = "";
  if (url.pathname.endsWith("/index.md")) {
    url.pathname = url.pathname.slice(0, -8);
  } else if (url.pathname.endsWith(".md")) {
    // Only generated index.md files have a known pretty-URL canonical.
    return null;
  } else if (url.pathname.endsWith("/index.html")) {
    url.pathname = url.pathname.slice(0, -10);
  } else if (!url.pathname.endsWith("/") && !/\.[^/]+$/.test(url.pathname)) {
    url.pathname += "/";
  }
  return url.toString();
}

function responseHeaders(response, canonical = null) {
  const headers = new Headers(response.headers);
  const vary = (headers.get("Vary") || "").split(",").map((part) => part.trim()).filter(Boolean);
  if (!vary.some((part) => part.toLowerCase() === "accept") && !vary.includes("*")) {
    vary.push("Accept");
  }
  headers.set("Vary", vary.join(", "));
  if (canonical) {
    const existing = headers.get("Link");
    if (!existing || !/rel\s*=\s*["']?canonical\b/i.test(existing)) {
      headers.append("Link", `<${canonical}>; rel="canonical"`);
    }
  }
  return headers;
}

function asResponse(response, request, markdown = false) {
  const headers = responseHeaders(response, markdown ? canonicalURL(request.url) : null);
  if (markdown) headers.set("Content-Type", `${MARKDOWN_TYPE}; charset=utf-8`);
  return new Response(request.method === "HEAD" ? null : response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

function isMarkdownResponse(response) {
  if (!response.ok && response.status !== 304) return false;
  const type = (response.headers.get("Content-Type") || "").split(";")[0].trim().toLowerCase();
  // Some static hosts return a successful HTML fallback for a missing .md file.
  return !type || [MARKDOWN_TYPE, "text/x-markdown", "text/plain", "application/octet-stream"].includes(type);
}

export default {
  async fetch(request, env = {}) {
    const url = new URL(request.url);
    const readable = request.method === "GET" || request.method === "HEAD";
    if (!readable) return asResponse(await fetch(request), request);

    if (url.pathname.endsWith(".md")) {
      const response = await fetch(request);
      return asResponse(response, request, isMarkdownResponse(response));
    }

    const documentPath = url.pathname.endsWith("/") || !/\.[^/]+$/.test(url.pathname) || url.pathname.endsWith(".html");
    const forceMarkdown = String(env.LOCAL_DEV_MARKDOWN || "false").toLowerCase() === "true";
    if (!documentPath || (!forceMarkdown && !prefersMarkdown(request.headers.get("Accept")))) {
      return asResponse(await fetch(request), request);
    }

    const markdownURL = new URL(request.url);
    markdownURL.pathname = buildMarkdownPath(markdownURL.pathname);
    if (env.ORIGIN_BASE_URL) {
      const origin = new URL(env.ORIGIN_BASE_URL);
      markdownURL.protocol = origin.protocol;
      markdownURL.hostname = origin.hostname;
      markdownURL.port = origin.port;
    }
    const headers = new Headers(request.headers);
    headers.set("Accept", `${MARKDOWN_TYPE}, text/plain;q=0.9, */*;q=0.8`);
    headers.set("CF-Markdown-Rewrite", "1");
    try {
      const response = await fetch(new Request(markdownURL.toString(), new Request(request, { headers })));
      if (isMarkdownResponse(response)) return asResponse(response, request, true);
    } catch (error) {
      console.warn("Markdown variant unavailable; serving the original document.", error);
    }
    return asResponse(await fetch(request), request);
  },
};
