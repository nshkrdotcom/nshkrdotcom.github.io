const MARKDOWN_TYPE = "text/markdown";

function parseAccept(acceptHeader) {
  if (!acceptHeader) {
    return [];
  }

  return acceptHeader
    .split(",")
    .map((entry) => entry.trim())
    .filter(Boolean)
    .map((entry) => {
      const [type, ...params] = entry.split(";").map((p) => p.trim());
      const qParam = params.find((p) => p.startsWith("q="));
      const q = qParam ? Number.parseFloat(qParam.slice(2)) : 1;
      return {
        type: type.toLowerCase(),
        q: Number.isFinite(q) ? q : 0,
      };
    });
}

function prefersMarkdown(acceptHeader) {
  const tokens = parseAccept(acceptHeader);
  if (!tokens.length) {
    return false;
  }

  let markdownQ = 0;
  let htmlQ = 0;
  let wildcardQ = 0;

  for (const { type, q } of tokens) {
    if (type === MARKDOWN_TYPE || type === "text/x-markdown") {
      markdownQ = Math.max(markdownQ, q);
    } else if (type === "text/html") {
      htmlQ = Math.max(htmlQ, q);
    } else if (type === "*/*" || type === "text/*") {
      wildcardQ = Math.max(wildcardQ, q);
    }
  }

  return markdownQ > Math.max(htmlQ, wildcardQ);
}

function buildMarkdownPath(pathname) {
  if (!pathname || pathname === "/") {
    return "/index.md";
  }
  if (pathname.endsWith(".md")) {
    return pathname;
  }
  if (pathname.endsWith("/")) {
    return `${pathname}index.md`;
  }

  const hasExtension = /\.[^/]+$/.test(pathname);
  return hasExtension ? pathname.replace(/\.[^/.]+$/, ".md") : `${pathname}/index.md`;
}

function addVaryHeader(response, headerName = "Accept") {
  const headers = new Headers(response.headers);
  const current = headers.get("Vary");
  if (!current) {
    headers.set("Vary", headerName);
  } else if (!current.toLowerCase().includes(headerName.toLowerCase())) {
    headers.set("Vary", `${current}, ${headerName}`);
  }
  return headers;
}

async function fetchMarkdownVariant(request, env) {
  const url = new URL(request.url);
  url.pathname = buildMarkdownPath(url.pathname);

  if (env.ORIGIN_BASE_URL) {
    const origin = new URL(env.ORIGIN_BASE_URL);
    url.protocol = origin.protocol;
    url.hostname = origin.hostname;
    url.port = origin.port;
  }

  const rewritten = new Request(url.toString(), request);
  const headers = new Headers(rewritten.headers);
  headers.set("Accept", `${MARKDOWN_TYPE}, text/plain;q=0.9, */*;q=0.8`);
  headers.set("CF-Markdown-Rewrite", "1");

  return fetch(
    new Request(rewritten, {
      headers,
    })
  );
}

function shouldRewrite(request, acceptHeader, preferLocalMarkdown) {
  const method = request.method.toUpperCase();
  if (method !== "GET" && method !== "HEAD") {
    return false;
  }

  const url = new URL(request.url);
  if (url.pathname.endsWith(".md")) {
    return false;
  }

  if (preferLocalMarkdown) {
    return true;
  }

  return prefersMarkdown(acceptHeader);
}

function asMarkdownResponse(response) {
  const headers = addVaryHeader(response);
  headers.set("Content-Type", `${MARKDOWN_TYPE}; charset=utf-8`);
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

export default {
  async fetch(request, env) {
    const accept = request.headers.get("Accept") || "";
    const preferLocalMarkdown = (env.LOCAL_DEV_MARKDOWN || "false").toLowerCase() === "true";

    if (!shouldRewrite(request, accept, preferLocalMarkdown)) {
      const htmlResponse = await fetch(request);
      return new Response(htmlResponse.body, {
        status: htmlResponse.status,
        statusText: htmlResponse.statusText,
        headers: addVaryHeader(htmlResponse),
      });
    }

    try {
      const markdownResponse = await fetchMarkdownVariant(request, env);
      if (markdownResponse.ok) {
        return asMarkdownResponse(markdownResponse);
      }
      // Fall back to HTML for 4xx/5xx so we never block the request.
      console.warn("Markdown fetch failed", markdownResponse.status, markdownResponse.statusText);
    } catch (error) {
      console.error("Markdown rewrite error", error);
    }

    const fallbackResponse = await fetch(request);
    return new Response(fallbackResponse.body, {
      status: fallbackResponse.status,
      statusText: fallbackResponse.statusText,
      headers: addVaryHeader(fallbackResponse),
    });
  },
};
