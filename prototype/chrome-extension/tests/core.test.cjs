const test = require("node:test");
const assert = require("node:assert/strict");
const { collectFromPage } = require("../collector.js");

function makeNode({ text = "", href = null, tagName = "DIV", attributes = {}, children = {} } = {}) {
  return {
    innerText: text,
    textContent: text,
    href,
    tagName,
    dateTime: attributes.datetime || null,
    src: attributes.src || null,
    currentSrc: attributes.src || null,
    getClientRects() { return [{}]; },
    getAttribute(name) { return attributes[name] || null; },
    closest(selector) { return selector.includes("/status/") ? (children.timestampLink || null) : null; },
    querySelector(selector) { return children.single && children.single[selector] || null; },
    querySelectorAll(selector) { return children.multiple && children.multiple[selector] || []; }
  };
}

function makeArticle({ id, author = "Akikukeo1", text = "Example post", kind = "post", timestamp = "2026-01-02T03:04:05.000Z", media = [], quoteMarker = true }) {
  const statusLink = makeNode({ href: "https://x.com/" + author + "/status/" + id });
  const time = makeNode({
    tagName: "TIME",
    text: "Jan 2",
    attributes: { datetime: timestamp },
    children: { timestampLink: statusLink }
  });
  const textNode = makeNode({ text });
  const contextText = kind === "reply" ? "Replying to @someone" : kind === "repost" ? "Akikukeo1 reposted" : "";
  const contextNode = makeNode({ text: contextText });
  const quoteNode = kind === "quote" && quoteMarker ? makeNode({ text: "Quoted post" }) : null;
  const articleText = [contextText, text, kind === "quote" ? "Quote Quoted Author @quoted" : ""].filter(Boolean).join("\n");
  const mediaNodes = media.map(item => makeNode({
    tagName: item.kind === "video" ? "VIDEO" : "IMG",
    attributes: { src: item.url }
  }));

  const multiple = {
    'a[href*="/status/"]': [statusLink],
    '[data-testid="tweetText"]': [textNode],
    '[data-testid="socialContext"]': contextText ? [contextNode] : [],
    '[data-testid="tweetPhoto"] img[src], [data-testid="videoPlayer"] video[src], [data-testid="videoPlayer"] video[poster]': mediaNodes
  };
  const single = {
    "time": time,
    '[data-testid="quoteTweet"], article article': quoteNode
  };
  return makeNode({
    text: articleText,
    children: { single, multiple }
  });
}

function makeDocument(articles, profileName = "Nanahoshi\n@Chaba_A15", bio = "Profile bio") {
  const name = makeNode({ text: profileName });
  const description = makeNode({ text: bio });
  return {
    querySelector(selector) {
      if (selector === '[data-testid="UserName"]') return name;
      if (selector === '[data-testid="UserDescription"]') return description;
      return null;
    },
    querySelectorAll(selector) {
      return selector === "article" ? articles : [];
    }
  };
}

test("extracts ID, author, URL, timestamp, text, profile and media reference", () => {
  const article = makeArticle({
    id: "123456789",
    author: "Chaba_A15",
    text: "hello",
    media: [{ kind: "image", url: "https://pbs.twimg.com/media/example.jpg" }]
  });
  const result = collectFromPage("https://x.com/Chaba_A15", "2026-12-05T00:00:00.000Z", makeDocument([article]));

  assert.equal(result.profile.handle, "Chaba_A15");
  assert.equal(result.profile.displayName, "Nanahoshi");
  assert.equal(result.profile.bio, "Profile bio");
  assert.equal(result.posts[0].postId, "123456789");
  assert.equal(result.posts[0].authorHandle, "Chaba_A15");
  assert.equal(result.posts[0].postUrl, "https://x.com/Chaba_A15/status/123456789");
  assert.equal(result.posts[0].publishedAt, "2026-01-02T03:04:05.000Z");
  assert.equal(result.posts[0].text, "hello");
  assert.equal(result.posts[0].mediaReferences[0].kind, "image");
  assert.equal(result.posts[0].mediaReferences[0].url, "https://pbs.twimg.com/media/example.jpg");
});

test("classifies the four requested post kinds using visible markers", () => {
  const articles = [
    makeArticle({ id: "1", kind: "post" }),
    makeArticle({ id: "2", kind: "reply" }),
    makeArticle({ id: "3", kind: "quote", quoteMarker: false }),
    makeArticle({ id: "4", kind: "repost" }),
    makeArticle({ id: "5", kind: "quote", quoteMarker: true })
  ];
  const result = collectFromPage("https://x.com/Akikukeo1", "2026-12-05T00:00:00.000Z", makeDocument(articles));

  assert.deepEqual(result.posts.map(post => post.kind), ["post", "reply", "quote", "repost", "quote"]);
  assert.ok(result.posts.every(post => post.kindConfidence === "heuristic"));
  assert.ok(result.posts[2].kindEvidence.includes("visible Quote label"));
  assert.ok(result.posts[4].kindEvidence.includes("quote container marker"));
});

test("deduplicates by Post ID and counts articles without an ID", () => {
  const first = makeArticle({ id: "77", text: "first copy" });
  const duplicate = makeArticle({ id: "77", text: "duplicate copy" });
  const noId = makeNode({ text: "article without a status link" });
  const result = collectFromPage("https://x.com/Akikukeo1", "2026-12-05T00:00:00.000Z", makeDocument([first, duplicate, noId]));

  assert.equal(result.counts.uniquePosts, 1);
  assert.equal(result.counts.duplicatePostIds, 1);
  assert.equal(result.counts.articlesSkippedWithoutPostId, 1);
  assert.equal(result.posts[0].text, "first copy");
});



