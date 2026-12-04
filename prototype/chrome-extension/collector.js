function collectFromPage(pageUrl, capturedAt, testDocument) {
  const page = testDocument || document;
  const reservedRoutes = new Set([
    "home", "explore", "search", "notifications", "messages", "compose",
    "settings", "i", "intent", "hashtag"
  ]);
  const firstPathPart = new URL(pageUrl).pathname.split("/").filter(Boolean)[0] || null;
  const profileHandle = firstPathPart && !reservedRoutes.has(firstPathPart.toLowerCase())
    ? firstPathPart.replace(/^@/, "")
    : null;

  const nameNode = page.querySelector('[data-testid="UserName"]');
  const bioNode = page.querySelector('[data-testid="UserDescription"]');
  const profileNameText = nameNode ? (nameNode.innerText || nameNode.textContent || "").trim() : "";
  const profile = profileHandle ? {
    handle: profileHandle,
    displayName: profileNameText.split("\n").map(value => value.trim()).find(Boolean) || null,
    bio: bioNode ? (bioNode.innerText || bioNode.textContent || "").trim() || null : null
  } : null;

  const articles = Array.from(page.querySelectorAll("article"))
    .filter(article => typeof article.getClientRects !== "function" || article.getClientRects().length > 0)
    .slice(0, 100);
  const byId = new Map();
  let skippedWithoutPostId = 0;
  let duplicatePostIds = 0;

  for (const article of articles) {
    const statusLinks = Array.from(article.querySelectorAll('a[href*="/status/"]'));
    const timeNode = article.querySelector("time");
    const timestampLink = timeNode && typeof timeNode.closest === "function"
      ? timeNode.closest('a[href*="/status/"]')
      : null;
    const candidateLinks = timestampLink ? [timestampLink, ...statusLinks] : statusLinks;

    let selected = null;
    for (const link of candidateLinks) {
      const href = link.href || (typeof link.getAttribute === "function" && link.getAttribute("href")) || "";
      const match = href.match(/\/status\/(\d+)/);
      if (match) {
        selected = { href, postId: match[1] };
        break;
      }
    }
    if (!selected) {
      skippedWithoutPostId += 1;
      continue;
    }

    const authorMatch = selected.href.match(/\/([^/?#]+)\/status\/\d+/);
    const textNodes = Array.from(article.querySelectorAll('[data-testid="tweetText"]'));
    const text = textNodes
      .map(node => (node.innerText || node.textContent || "").trim())
      .filter(Boolean)
      .join("\n");
    const contextLabels = Array.from(article.querySelectorAll('[data-testid="socialContext"]'))
      .map(node => (node.innerText || node.textContent || "").trim())
      .filter(Boolean);
    const contextText = contextLabels.join(" ");
    const articleText = (article.innerText || article.textContent || "").trim();
    const structuralQuoteCue = Boolean(article.querySelector('[data-testid="quoteTweet"], article article'));
    const quoteLabelCue = /(?:^|\s)Quote\s+\S|(?:^|\s)引用(?:ポスト)?\s+\S/i.test(articleText);
    const hasQuote = structuralQuoteCue || quoteLabelCue;
    const replyCue = /replying to|返信先|への返信/i.test(contextText)
      || /^(replying to|返信先)/i.test(articleText);
    const repostCue = /retweeted|reposted|リポスト/i.test(contextText);

    let kind = "post";
    const kindEvidence = [];
    if (repostCue) {
      kind = "repost";
      kindEvidence.push("visible repost label");
    } else if (hasQuote) {
      kind = "quote";
      kindEvidence.push(structuralQuoteCue ? "quote container marker" : "visible Quote label");
    } else if (replyCue) {
      kind = "reply";
      kindEvidence.push("visible reply context");
    } else {
      kindEvidence.push("no reply, quote, or repost marker detected");
    }

    const mediaNodes = Array.from(article.querySelectorAll(
      '[data-testid="tweetPhoto"] img[src], [data-testid="videoPlayer"] video[src], [data-testid="videoPlayer"] video[poster]'
    ));
    const mediaReferences = [];
    const seenMedia = new Set();
    for (const node of mediaNodes) {
      const url = node.currentSrc
        || node.src
        || (typeof node.getAttribute === "function" && (node.getAttribute("src") || node.getAttribute("poster")))
        || "";
      if (!url || seenMedia.has(url)) continue;
      seenMedia.add(url);
      mediaReferences.push({
        kind: String(node.tagName || "").toLowerCase() === "video" ? "video" : "image",
        url
      });
    }

    const post = {
      postId: selected.postId,
      authorHandle: authorMatch && authorMatch[1] !== "web" ? authorMatch[1] : profileHandle,
      postUrl: selected.href.startsWith("http")
        ? selected.href.split("?")[0]
        : new URL(selected.href, pageUrl).href.split("?")[0],
      publishedAt: timeNode
        ? (timeNode.dateTime || (typeof timeNode.getAttribute === "function" && timeNode.getAttribute("datetime")) || null)
        : null,
      text: text || null,
      kind,
      kindConfidence: "heuristic",
      kindEvidence,
      mediaReferences
    };

    if (byId.has(post.postId)) {
      duplicatePostIds += 1;
    } else {
      byId.set(post.postId, post);
    }
  }

  return {
    capturedAt,
    pageUrl,
    profile,
    counts: {
      renderedArticlesInspected: articles.length,
      uniquePosts: byId.size,
      duplicatePostIds,
      articlesSkippedWithoutPostId: skippedWithoutPostId
    },
    posts: Array.from(byId.values())
  };
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { collectFromPage };
}





