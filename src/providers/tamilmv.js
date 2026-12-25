/**
 * tamilmv - Built from src/tamilmv/
 * Generated: 2026-12-25T10:13:33.523Z
 */
var __defProp = Object.defineProperty;
var __getOwnPropSymbols = Object.getOwnPropertySymbols;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __propIsEnum = Object.prototype.propertyIsEnumerable;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __spreadValues = (a, b) => {
  for (var prop in b || (b = {}))
    if (__hasOwnProp.call(b, prop))
      __defNormalProp(a, prop, b[prop]);
  if (__getOwnPropSymbols)
    for (var prop of __getOwnPropSymbols(b)) {
      if (__propIsEnum.call(b, prop))
        __defNormalProp(a, prop, b[prop]);
    }
  return a;
};
var __async = (__this, __arguments, generator) => {
  return new Promise((resolve, reject) => {
    var fulfilled = (value) => {
      try {
        step(generator.next(value));
      } catch (e) {
        reject(e);
      }
    };
    var rejected = (value) => {
      try {
        step(generator.throw(value));
      } catch (e) {
        reject(e);
      }
    };
    var step = (x) => x.done ? resolve(x.value) : Promise.resolve(x.value).then(fulfilled, rejected);
    step((generator = generator.apply(__this, __arguments)).next());
  });
};

// src/providers/tamilmv/index.js
var cheerio = require("cheerio-without-node-native");
var TMDB_API_KEY = "1b3113663c9004682ed61086cf967c44";
var TMDB_BASE_URL = "https://api.themoviedb.org/3";
var POTENTIAL_DOMAINS = [
  "https://www.1tamilmv.durban",
  "https://www.1tamilmv.cymru",
  "https://www.1tamilmv.immo",
  "https://www.1tamilmv.pm",
  "https://www.1tamilmv.org",
  "https://www.1tamilmv.lat",
  "https://www.1tamilmv.vin",
  "https://www.1tamilmv.st"
];
var MAIN_URL = POTENTIAL_DOMAINS[0];
var HEADERS = {
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36",
  "Referer": `${MAIN_URL}/`
};
var EMBED_ONLY_HOSTS = [
  /streamcash\.to/i,
  /luluvid\.com/i,
  /luluvdo\.com/i,
  /vidnest/i,
  /hglink/i,
  /hubglink/i,
  /wishonly/i,
  /dhcplay/i,
  /gdriveplayer/i,
  /streamdady/i,
  /yuguaab/i,
  /cavanhabg/i,
  /drakkar\.st/i,
  /seekplays\.pro/i,
  /brainzaps\.tv/i
];
var FILE_HOST_PATTERNS = [
  /1tamilmv\./i,
  /strmup/i,
  /mdrive\.(buzz|ink)/i,
  /gdflix\.(dev|app)/i,
  /hubcloud/i,
  /gdxcloud/i,
  /vcloud\.zip/i,
  /filebee\.xyz/i,
  /filepress/i,
  /fastdl\.zip/i,
  /busycdn\.xyz/i,
  /fastcdn-dl/i,
  /goflix\.sbs/i,
  /nexdrive/i,
  /pub-[a-z0-9]+\.r2\.dev/i,
  /gamerxyt\.com/i,
  /cdn\.fsl-buckets\.life/i,
  /hubcloud\.fans/i
];
var SKIP_HOST_PATTERNS = [
  /google(apis)?\./i,
  /cloudflare/i,
  /cdnjs\./i,
  /facebook/i,
  /twitter/i,
  /bit\.ly/i,
  /tinyurl/i,
  /w3\.org/i,
  /googletagmanager/i,
  /fonts\.googleapis/i,
  /gstatic/i,
  /gravatar/i,
  /linkedin/i,
  /instagram/i,
  /youtube/i,
  /github/i,
  /wordpress/i,
  /litespeed/i,
  /megaup/i,
  /gofile/i,
  /vikingfile/i,
  /gdflix\.(dev|app)/i
];
var cachedDomain = null;
var cachedDomainTime = 0;
var DOMAIN_CACHE_TTL = 15 * 60 * 1e3;
function fetchWithTimeout(_0) {
  return __async(this, arguments, function* (url, options = {}, timeout = 1e4) {
    const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), timeout) : null;
    try {
      return yield Promise.race([
        fetch(url, __spreadValues(__spreadValues({}, options), controller ? { signal: controller.signal } : {})),
        new Promise(
          (_, reject) => setTimeout(() => reject(new Error(`Timeout after ${timeout}ms`)), timeout)
        )
      ]);
    } finally {
      if (timer)
        clearTimeout(timer);
    }
  });
}
function extractTamilmvDomains(text) {
  if (!text)
    return [];
  const matches = text.match(/https?:\/\/(?:www\.)?1tamilmv\.[a-z]{2,15}/gi) || [];
  const normalized = matches.map((u) => {
    try {
      return new URL(u).origin;
    } catch (e) {
      return null;
    }
  }).filter(Boolean);
  return [...new Set(normalized)];
}
function probeDomain(domain, timeout = 6e3) {
  return __async(this, null, function* () {
    const res = yield fetchWithTimeout(domain, {
      method: "GET",
      redirect: "follow",
      headers: {
        "User-Agent": HEADERS["User-Agent"],
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8"
      }
    }, timeout);
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const finalUrl = res.url || domain;
    let finalOrigin = domain;
    try {
      finalOrigin = new URL(finalUrl).origin;
    } catch (e) {
    }
    const html = yield res.text();
    const isTamilmv = /1tamilmv|ipsLayout|ipsApp/i.test(html);
    const discovered = extractTamilmvDomains(html);
    if (isTamilmv) {
      return { domain: finalOrigin, discovered };
    }
    if (discovered.length > 0) {
      return { domain: null, discovered };
    }
    throw new Error("Response does not look like TamilMV");
  });
}
function setActiveDomain(domain) {
  MAIN_URL = domain;
  HEADERS.Referer = `${domain}/`;
  cachedDomain = domain;
  cachedDomainTime = Date.now();
}
var DOMAINS_CONFIG_URL = "https://raw.githubusercontent.com/Abinanthankv/nuvio-providers-test/main/domains.json";
function loadRemoteDomains() {
  return __async(this, null, function* () {
    try {
      const res = yield fetchWithTimeout(DOMAINS_CONFIG_URL, { method: "GET" }, 4e3);
      if (!res.ok)
        return [];
      const data = yield res.json();
      if (Array.isArray(data.tamilmv) && data.tamilmv.length > 0) {
        return data.tamilmv;
      }
    } catch (e) {
    }
    return [];
  });
}
function getCandidateDomains() {
  return __async(this, null, function* () {
    const remote = yield loadRemoteDomains();
    return [.../* @__PURE__ */ new Set([...remote, ...POTENTIAL_DOMAINS])];
  });
}
function getReadyDomain() {
  return __async(this, null, function* () {
    if (cachedDomain && Date.now() - cachedDomainTime < DOMAIN_CACHE_TTL) {
      console.log(`[TamilMV] Using cached domain: ${cachedDomain}`);
      return cachedDomain;
    }
    const candidateDomains = yield getCandidateDomains();
    console.log(`[TamilMV] Checking ${candidateDomains.length} domains concurrently...`);
    const tried = new Set(candidateDomains);
    const newlyDiscovered = /* @__PURE__ */ new Set();
    const results = yield Promise.allSettled(
      candidateDomains.map((domain) => probeDomain(domain, 5e3))
    );
    for (const r of results) {
      if (r.status === "fulfilled") {
        if (r.value.domain) {
          console.log(`[TamilMV] Found working domain: ${r.value.domain}`);
          setActiveDomain(r.value.domain);
          return r.value.domain;
        }
        for (const d of r.value.discovered) {
          if (!tried.has(d))
            newlyDiscovered.add(d);
        }
      }
    }
    if (newlyDiscovered.size > 0) {
      const candidates = [...newlyDiscovered];
      console.log(`[TamilMV] Probing newly discovered domains: ${candidates.join(", ")}`);
      const extraResults = yield Promise.allSettled(
        candidates.map((domain) => probeDomain(domain, 5e3))
      );
      for (const r of extraResults) {
        if (r.status === "fulfilled" && r.value.domain) {
          console.log(`[TamilMV] Found working discovered domain: ${r.value.domain}`);
          setActiveDomain(r.value.domain);
          return r.value.domain;
        }
      }
    }
    console.log("[TamilMV] No working domain found, using default");
    return POTENTIAL_DOMAINS[0];
  });
}
function unpack(p, a, c, k) {
  while (c--) {
    if (k[c]) {
      const placeholder = c.toString(a);
      p = p.replace(new RegExp("\\b" + placeholder + "\\b", "g"), k[c]);
    }
  }
  return p;
}
function normalizeTitle(title) {
  if (!title)
    return "";
  return title.toLowerCase().replace(/[^a-z0-9\s]/g, "").replace(/\s+/g, " ").trim();
}
function toTitleCase(str) {
  if (!str)
    return "";
  return str.replace(/\w\S*/g, (txt) => txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase());
}
function calculateTitleSimilarity(title1, title2) {
  const norm1 = normalizeTitle(title1);
  const norm2 = normalizeTitle(title2);
  if (norm1 === norm2)
    return 1;
  const words1 = norm1.split(/\s+/).filter((w) => w.length > 2);
  const words2 = norm2.split(/\s+/).filter((w) => w.length > 2);
  const wordSet1 = new Set(words1);
  const wordSet2 = new Set(words2);
  const sharedWords = words1.filter((w) => wordSet2.has(w));
  const sharedScore = sharedWords.length / Math.max(words1.length, words2.length);
  if (sharedScore >= 0.5)
    return 0.9;
  const intersection = new Set([...wordSet1].filter((w) => wordSet2.has(w)));
  const union = /* @__PURE__ */ new Set([...wordSet1, ...wordSet2]);
  if (union.size === 0)
    return 0;
  return intersection.size / union.size;
}
function findBestTitleMatch(mediaInfo, watchLinks) {
  if (!watchLinks || watchLinks.length === 0)
    return null;
  const targetTitle = mediaInfo.title.toLowerCase().replace(/[^a-z0-9\s]/g, "").trim();
  const targetYear = mediaInfo.year ? parseInt(mediaInfo.year) : null;
  let bestMatch = null;
  let bestScore = 0;
  for (const result of watchLinks) {
    const normalizedResultTitle = result.title.toLowerCase().replace(/[^a-z0-9\s]/g, "").trim();
    let score = calculateTitleSimilarity(mediaInfo.title, result.title);
    const wordBoundaryMatch = new RegExp("\\b" + targetTitle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b", "i");
    const titleMatch = wordBoundaryMatch.test(normalizedResultTitle);
    const yearMatch = !targetYear || result.title.includes(targetYear.toString()) || result.title.includes((targetYear + 1).toString()) || result.title.includes((targetYear - 1).toString());
    if (titleMatch && yearMatch)
      score += 0.5;
    if (score > bestScore) {
      bestScore = score;
      bestMatch = result;
    }
  }
  if (bestMatch && bestScore > 0.4) {
    console.log(`[TamilMV] Best title match: "${bestMatch.title}" (score: ${bestScore.toFixed(2)})`);
    return bestMatch;
  }
  return null;
}
function formatStreamTitle(mediaInfo, stream) {
  const { title: movieTitle, year } = mediaInfo;
  const { quality = "Unknown", size = "Unknown", language = "Tamil", type = "Movie" } = stream;
  const displayTitle = toTitleCase(movieTitle);
  const yearStr = year ? ` (${year})` : "";
  const isTorrent = stream.streamType === "torrent";
  const sizeLine = size && size !== "Unknown" ? `\u{1F4BE}: ${size}
` : "";
  if (isTorrent) {
    return `TamilMV (Torrent) (${quality})
\u{1F4FC}: ${displayTitle}${yearStr} ${quality}
${sizeLine}\u{1F310}: ${language.toUpperCase()}`;
  }
  const typeLine = type ? `\u{1F4F9}: ${type}
` : "";
  return `TamilMV (Instant) (${quality})
${typeLine}\u{1F4FC}: ${displayTitle}${yearStr} ${quality}
${sizeLine}\u{1F310}: ${language.toUpperCase()}`;
}
function extractQuality(text) {
  if (/2160p|4K/i.test(text))
    return "4K";
  if (/1080p/i.test(text))
    return "1080p";
  if (/720p/i.test(text))
    return "720p";
  if (/480p/i.test(text))
    return "480p";
  return "HD";
}
function isFileHost(url) {
  return FILE_HOST_PATTERNS.some((p) => p.test(url));
}
function isSkippable(url) {
  return SKIP_HOST_PATTERNS.some((p) => p.test(url));
}
function extractDirectVideoUrls(html) {
  const urls = /* @__PURE__ */ new Set();
  const patterns = [
    /https?:\/\/pub-[a-z0-9]+\.r2\.dev\/[^\"'\\s<>]+\.(?:mp4|mkv|webm)(?:\?[^\"'\\s<>]*)?/gi,
    /https?:\/\/[^\"'\\s<>]+\.(?:mp4|mkv|webm)(?:\?[^\"'\\s<>]*)?/gi,
    /https?:\/\/[^\"'\\s<>]+\.(?:m3u8|txt)(?:\?[^\"'\\s<>]*)?/gi
  ];
  for (const p of patterns) {
    const matches = html.match(p);
    if (matches)
      matches.forEach((u) => urls.add(u));
  }
  const scripts = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/gi)];
  for (const [, script] of scripts) {
    if (!script.includes("eval(function(p,a,c,k"))
      continue;
    const callStart = script.indexOf("}(");
    if (callStart === -1)
      continue;
    const callStr = script.substring(callStart + 2);
    let depth = 0, parts = [], current = "", inString = false, stringChar = null;
    for (let i = 0; i < callStr.length; i++) {
      const ch = callStr[i];
      if (inString) {
        if (ch === "\\") {
          current += ch + callStr[++i];
          continue;
        }
        current += ch;
        if (ch === stringChar)
          inString = false;
        continue;
      }
      if (ch === "'" || ch === '"') {
        inString = true;
        stringChar = ch;
        current += ch;
        continue;
      }
      if (ch === "(" || ch === "[" || ch === "{") {
        depth++;
        current += ch;
        continue;
      }
      if (ch === ")" || ch === "]" || ch === "}") {
        depth--;
        current += ch;
        continue;
      }
      if (ch === "," && depth === 0) {
        parts.push(current);
        current = "";
        continue;
      }
      current += ch;
    }
    if (current)
      parts.push(current);
    if (parts.length < 4)
      continue;
    const data = parts[0].replace(/^'/, "").replace(/'$/, "");
    const a = parseInt(parts[1]);
    const c = parseInt(parts[2]);
    let kStr = parts[3].replace(/\.split\(['"]\|['"]\)\)?\s*;?\s*$/, "").replace(/^'/, "").replace(/'$/, "");
    const k = kStr.split("|");
    const decoded = unpack(data, a, c, k);
    const vidUrls = decoded.match(/https?:\/\/[^\"'\s<>,;)]+\.(?:m3u8|mp4|mkv|webm)[^\"'\s<>,;)]*/gi);
    if (vidUrls)
      vidUrls.forEach((u) => urls.add(u));
  }
  return [...urls];
}
function extractExternalLinks(html, baseUrl) {
  let base = "";
  try {
    base = baseUrl ? new URL(baseUrl).origin : "";
  } catch (e) {
  }
  const anchors = [...html.matchAll(/<a[^>]*href=\"([^\"]+)\"[^>]*>/gi)];
  const links = [];
  const seen = /* @__PURE__ */ new Set();
  for (const [, href] of anchors) {
    try {
      let url = href.trim();
      if (url.startsWith("//"))
        url = "https:" + url;
      else if (url.startsWith("/") && base)
        url = base + url;
      else if (url.startsWith("?"))
        continue;
      if (!url.startsWith("http"))
        continue;
      new URL(url);
      if (seen.has(url))
        continue;
      seen.add(url);
      links.push(url);
    } catch (e) {
    }
  }
  return links;
}
function smartExtract(_0) {
  return __async(this, arguments, function* (url, depth = 0, maxDepth = 2, visited = /* @__PURE__ */ new Set()) {
    if (depth > maxDepth || visited.has(url))
      return [];
    visited.add(url);
    const streams = [];
    try {
      const timeout = depth === 0 ? 8e3 : 5e3;
      const res = yield fetchWithTimeout(url, { headers: HEADERS, redirect: "follow" }, timeout);
      const ct = res.headers.get("content-type") || "";
      if (ct.startsWith("video/") || /\.(mp4|mkv|webm|m3u8)(\?|$)/i.test(url)) {
        return [{ url, quality: extractQuality(url), isMaster: false }];
      }
      if (!ct.includes("text/html"))
        return streams;
      const html = yield res.text();
      const directUrls = extractDirectVideoUrls(html);
      for (const u of directUrls) {
        if (!visited.has(u)) {
          visited.add(u);
          streams.push({ url: u, quality: extractQuality(u), isMaster: false });
        }
      }
      const isEmbedOnly = EMBED_ONLY_HOSTS.some((p) => p.test(url));
      if (depth < maxDepth && !isEmbedOnly) {
        const links = extractExternalLinks(html, url);
        const hostLinks = links.filter((l) => isFileHost(l) && !isSkippable(l));
        const batchSize = 3;
        for (let i = 0; i < hostLinks.length; i += batchSize) {
          const batch = hostLinks.slice(i, i + batchSize);
          const results = yield Promise.all(batch.map(
            (link) => smartExtract(link, depth + 1, maxDepth, visited)
          ));
          results.forEach((r) => streams.push(...r));
        }
      }
    } catch (e) {
      if (depth === 0)
        console.error(`[TamilMV] Extract error: ${e.message}`);
    }
    return streams;
  });
}
function extractMagnetLinks(topicUrl) {
  return __async(this, null, function* () {
    try {
      console.log(`[TamilMV] Scanning topic page for magnet links: ${topicUrl}`);
      const response = yield fetchWithTimeout(topicUrl, { headers: HEADERS }, 8e3);
      if (!response.ok)
        return [];
      const html = yield response.text();
      const magnets = [];
      const magnetRegex = /<a[^>]*href="(magnet:[^"]+)"[^>]*>/gi;
      let match;
      while ((match = magnetRegex.exec(html)) !== null) {
        const magnetUrl = match[1].replace(/&amp;/g, "&");
        let quality = "Unknown";
        let size = "Unknown";
        const dnMatch = magnetUrl.match(/[?&]dn=([^&]+)/);
        if (dnMatch) {
          const dn = decodeURIComponent(dnMatch[1].replace(/\+/g, " "));
          if (/2160p|4K/i.test(dn))
            quality = "4K";
          else if (/1080p/i.test(dn))
            quality = "1080p";
          else if (/720p/i.test(dn))
            quality = "720p";
          else if (/480p/i.test(dn))
            quality = "480p";
          const sizeMatch = dn.match(/(\d+(?:\.\d+)?)\s*(GB|MB)/i);
          if (sizeMatch)
            size = sizeMatch[1] + " " + sizeMatch[2];
        }
        magnets.push({ url: magnetUrl, quality, size });
      }
      const torrentLinkRegex = /<a[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi;
      let tMatch;
      while ((tMatch = torrentLinkRegex.exec(html)) !== null) {
        const rawHref = tMatch[1].replace(/&amp;/g, "&").trim();
        const linkText = tMatch[2].replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
        const isTorrentFile = /\.torrent(\?|$)/i.test(rawHref) || /\/attachment\.php\?id=/i.test(rawHref);
        if (!isTorrentFile)
          continue;
        let torrentUrl = rawHref;
        if (torrentUrl.startsWith("//"))
          torrentUrl = "https:" + torrentUrl;
        else if (!/^https?:\/\//i.test(torrentUrl)) {
          try {
            torrentUrl = new URL(torrentUrl, topicUrl).href;
          } catch (e) {
            continue;
          }
        }
        const infoText = `${linkText} ${decodeURIComponent(torrentUrl)}`;
        let quality = "Unknown";
        let size = "Unknown";
        if (/2160p|4K/i.test(infoText))
          quality = "4K";
        else if (/1080p/i.test(infoText))
          quality = "1080p";
        else if (/720p/i.test(infoText))
          quality = "720p";
        else if (/480p/i.test(infoText))
          quality = "480p";
        const sizeMatch = infoText.match(/(\d+(?:\.\d+)?)\s*(GB|MB)/i);
        if (sizeMatch)
          size = sizeMatch[1] + " " + sizeMatch[2];
        magnets.push({ url: torrentUrl, quality, size });
      }
      const seen = /* @__PURE__ */ new Set();
      const unique = magnets.filter((m) => {
        const hash = m.url.match(/btih:([a-f0-9]+)/i);
        const key = hash ? hash[1] : m.url;
        if (seen.has(key))
          return false;
        seen.add(key);
        return true;
      });
      console.log(`[TamilMV] Found ${unique.length} unique magnet/torrent links`);
      return unique;
    } catch (error) {
      console.error(`[TamilMV] Error extracting magnet links: ${error.message}`);
      return [];
    }
  });
}
var DIRECT_HOST_PATTERNS = [
  /mdrive\.(buzz|ink)/i,
  /gdflix\.(dev|app)/i,
  /pub-[a-z0-9]+\.r2\.dev/i,
  /goflix\.sbs/i,
  /filepress/i,
  /nexdrive/i,
  /hubcloud/i,
  /gamerxyt\.com/i,
  /cdn\.fsl-buckets\.life/i
];
function extractTopicDirectLinks(topicUrl) {
  return __async(this, null, function* () {
    const streams = [];
    try {
      const res = yield fetchWithTimeout(topicUrl, { headers: HEADERS }, 8e3);
      if (!res.ok)
        return streams;
      const html = yield res.text();
      const links = [...html.matchAll(/<a[^>]*href="([^"]+)"[^>]*>/gi)];
      const fileHostUrls = [];
      for (const [, href] of links) {
        try {
          const url = href.startsWith("http") ? href : new URL(href, topicUrl).href;
          if (DIRECT_HOST_PATTERNS.some((p) => p.test(url))) {
            fileHostUrls.push(url);
          }
        } catch (e) {
        }
      }
      console.log(`[TamilMV] Found ${fileHostUrls.length} direct file host links on topic page`);
      const visited = /* @__PURE__ */ new Set();
      for (const url of fileHostUrls.slice(0, 5)) {
        const extracted = yield smartExtract(url, 0, 1, visited);
        streams.push(...extracted);
      }
    } catch (e) {
      console.error(`[TamilMV] extractTopicDirectLinks error: ${e.message}`);
    }
    return streams;
  });
}
function getTMDBDetails(tmdbId, mediaType) {
  return __async(this, null, function* () {
    const type = mediaType === "movie" ? "movie" : "tv";
    const url = `${TMDB_BASE_URL}/${type}/${tmdbId}?api_key=${TMDB_API_KEY}`;
    try {
      const response = yield fetchWithTimeout(url, {}, 8e3);
      if (!response.ok)
        throw new Error(`TMDB error: ${response.status}`);
      const data = yield response.json();
      if (!data.title && !data.name)
        throw new Error("TMDB returned no title");
      const info = {
        title: data.title || data.name,
        year: (data.release_date || data.first_air_date || "").split("-")[0]
      };
      console.log(`[TamilMV] TMDB Info: "${info.title}" (${info.year || "N/A"})`);
      return info;
    } catch (error) {
      console.error("[TamilMV] Error fetching TMDB metadata:", error.message);
      throw error;
    }
  });
}
function resolveImdbId(imdbId) {
  return __async(this, null, function* () {
    var _a, _b;
    try {
      const url = `${TMDB_BASE_URL}/find/${imdbId}?api_key=${TMDB_API_KEY}&external_source=imdb_id`;
      const response = yield fetchWithTimeout(url, {}, 8e3);
      const data = yield response.json();
      const movie = (_a = data.movie_results) == null ? void 0 : _a[0];
      const tv = (_b = data.tv_results) == null ? void 0 : _b[0];
      if (movie) {
        const info = { title: movie.title, year: (movie.release_date || "").split("-")[0] };
        console.log(`[TamilMV] IMDb ${imdbId} -> Movie: "${info.title}" (${info.year || "N/A"})`);
        return info;
      }
      if (tv) {
        const info = { title: tv.name, year: (tv.first_air_date || "").split("-")[0] };
        console.log(`[TamilMV] IMDb ${imdbId} -> TV: "${info.title}" (${info.year || "N/A"})`);
        return info;
      }
      console.log(`[TamilMV] IMDb ${imdbId} not found on TMDB`);
      return null;
    } catch (error) {
      console.error(`[TamilMV] Error resolving IMDb ID ${imdbId}:`, error.message);
      return null;
    }
  });
}
function extractHomepageWatchLinks(html) {
  if (typeof html !== "string")
    return [];
  const $ = cheerio.load(html);
  const results = [];
  const wLinkRegex = /<a[^>]*href="([^"]+)"[^>]*>\[W\]<\/a>/gi;
  let match;
  while ((match = wLinkRegex.exec(html)) !== null) {
    const watchUrl = match[1];
    if (!watchUrl || results.some((r) => r.watchUrl === watchUrl))
      continue;
    const brBefore = html.lastIndexOf("<br", match.index);
    const sectionStart = brBefore > -1 ? html.indexOf(">", brBefore) + 1 : Math.max(0, match.index - 300);
    const sectionEnd = match.index + match[0].length;
    let section = html.substring(sectionStart, sectionEnd);
    const topicMatch = section.match(/<a[^>]*href="([^"]*\/forums\/topic\/[^"]*)"[^>]*>/i);
    const topicUrl = topicMatch ? topicMatch[1] : null;
    const $sec = cheerio.load("<div>" + section + "</div>");
    let title = $sec.root().text().trim();
    title = title.replace(/\s*-\s*\[.*?\]\s*$/, "").trim();
    title = title.replace(/\s*-\s*$/, "").trim();
    title = title.replace(/\s+/g, " ").trim();
    if (title && title.length > 5 && title.length <= 200 && !title.includes("\n")) {
      results.push({ title, watchUrl, topicUrl });
    }
  }
  $('a[href*="/forums/topic/"]').each((i, el) => {
    const href = $(el).attr("href");
    if (!href)
      return;
    if (results.some((r) => r.watchUrl === href || r.topicUrl === href))
      return;
    let title = $(el).parent().text().trim();
    const linkText = $(el).text().trim();
    if (linkText.match(/^\[.*\]$/) || linkText.match(/^\d+p/)) {
      title = title.replace(linkText, "").replace(/\s*-\s*$/, "").trim();
    }
    title = title.replace(/\s+/g, " ").trim();
    if (title && title.length > 5 && title.length <= 200 && !title.includes("\n") && !title.includes("login") && !title.includes("register")) {
      results.push({ title, watchUrl: href, topicUrl: href });
    }
  });
  return results;
}
function searchTamilMV(query, year = null) {
  return __async(this, null, function* () {
    const results = [];
    const domainsToTry = [MAIN_URL];
    for (const domain of domainsToTry) {
      try {
        console.log(`[TamilMV] Trying domain: ${domain}`);
        const homeResponse = yield fetchWithTimeout(domain, { method: "GET" }, 8e3);
        let homeHtml = null;
        try {
          if (typeof homeResponse === "string") {
            homeHtml = homeResponse;
          } else if (typeof (homeResponse == null ? void 0 : homeResponse.text) === "function") {
            homeHtml = yield homeResponse.text();
          } else if (typeof (homeResponse == null ? void 0 : homeResponse.text) === "string") {
            homeHtml = homeResponse.text;
          } else if (homeResponse == null ? void 0 : homeResponse.body) {
            homeHtml = String(homeResponse.body);
          } else if (homeResponse == null ? void 0 : homeResponse._body) {
            homeHtml = String(homeResponse._body);
          } else if (homeResponse == null ? void 0 : homeResponse.data) {
            homeHtml = String(homeResponse.data);
          } else if (homeResponse && typeof homeResponse.toString === "function") {
            homeHtml = homeResponse.toString();
          }
        } catch (_) {
        }
        if (!homeHtml || typeof homeHtml !== "string")
          continue;
        const watchLinks = extractHomepageWatchLinks(homeHtml);
        if (watchLinks.length > 0) {
          const matchingLinks = watchLinks.filter((link) => {
            const score = calculateTitleSimilarity(query, link.title);
            return score > 0.2 || link.title.toLowerCase().includes(query.toLowerCase());
          });
          if (matchingLinks.length > 0) {
            console.log(`[TamilMV] Found ${matchingLinks.length} matching links on homepage`);
            for (const wl of matchingLinks) {
              results.push({
                title: wl.title,
                url: wl.watchUrl.startsWith("http") ? wl.watchUrl : domain + (wl.watchUrl.startsWith("/") ? "" : "/") + wl.watchUrl,
                topicUrl: wl.topicUrl ? wl.topicUrl.startsWith("http") ? wl.topicUrl : domain + (wl.topicUrl.startsWith("/") ? "" : "/") + wl.topicUrl : null
              });
            }
            if (domain !== MAIN_URL) {
              MAIN_URL = domain;
              HEADERS.Referer = `${MAIN_URL}/`;
            }
            return results;
          }
          if (watchLinks.length > 0) {
            for (const wl of watchLinks.slice(0, 20)) {
              results.push({
                title: wl.title,
                url: wl.watchUrl.startsWith("http") ? wl.watchUrl : domain + (wl.watchUrl.startsWith("/") ? "" : "/") + wl.watchUrl,
                topicUrl: wl.topicUrl ? wl.topicUrl.startsWith("http") ? wl.topicUrl : domain + (wl.topicUrl.startsWith("/") ? "" : "/") + wl.topicUrl : null
              });
            }
          }
        }
        if (results.length > 0) {
          if (domain !== MAIN_URL) {
            MAIN_URL = domain;
            HEADERS.Referer = `${MAIN_URL}/`;
          }
          return results;
        }
      } catch (e) {
        console.log(`[TamilMV] Domain ${domain} failed: ${e.message}`);
      }
    }
    return results;
  });
}
function getStreams(tmdbId, mediaType = "movie", season = null, episode = null) {
  return __async(this, null, function* () {
    console.log(`[TamilMV] Processing ${mediaType} ${tmdbId}`);
    try {
      let mediaInfo;
      const imdbMatch = tmdbId.match(/^[Tt][Tt]?(\d+)$/);
      if (imdbMatch) {
        mediaInfo = yield resolveImdbId(imdbMatch[0]);
        if (!mediaInfo) {
          console.log(`[TamilMV] IMDb resolve failed for "${tmdbId}", using as-is`);
          mediaInfo = { title: tmdbId, year: null };
        }
      } else {
        const numericId = tmdbId.replace(/^[^\d]+/, "");
        const isNumericId = /^\d+$/.test(numericId);
        if (isNumericId) {
          try {
            mediaInfo = yield getTMDBDetails(numericId, mediaType);
          } catch (error) {
            mediaInfo = { title: tmdbId, year: null };
          }
        } else {
          mediaInfo = { title: tmdbId, year: null };
          const yearMatch = tmdbId.match(/\b(19|20)\d{2}\b/);
          if (yearMatch) {
            mediaInfo.year = yearMatch[0];
            mediaInfo.title = tmdbId.replace(yearMatch[0], "").trim();
          }
        }
      }
      const workingDomain = yield getReadyDomain();
      if (workingDomain !== MAIN_URL) {
        console.log(`[TamilMV] Switching MAIN_URL: ${MAIN_URL} -> ${workingDomain}`);
        MAIN_URL = workingDomain;
        HEADERS.Referer = `${MAIN_URL}/`;
      }
      console.log(`[TamilMV] Searching for: ${mediaInfo.title} (${mediaInfo.year})`);
      const searchResults = yield searchTamilMV(mediaInfo.title, mediaInfo.year);
      if (!searchResults || searchResults.length === 0) {
        console.warn("[TamilMV] No search results found");
        return [];
      }
      const finalStreams = [];
      const bestMatch = findBestTitleMatch(mediaInfo, searchResults);
      if (!bestMatch) {
        console.warn("[TamilMV] No best match found, trying first 2 results");
        const topResults = searchResults.slice(0, 2);
        for (const match of topResults) {
          const magnets = match.topicUrl ? yield extractMagnetLinks(match.topicUrl) : [];
          for (const magnet of magnets) {
            if (finalStreams.some((s) => s.url === magnet.url))
              continue;
            const obj = { quality: magnet.quality, size: magnet.size, language: "Tamil", type: mediaType === "movie" ? "Movie" : "TV Show", streamType: "torrent" };
            finalStreams.push({ name: "Tamilmv", title: formatStreamTitle(mediaInfo, obj), url: magnet.url, quality: magnet.quality, headers: { "Referer": MAIN_URL, "User-Agent": HEADERS["User-Agent"] }, provider: "Tamilmv", type: "torrent" });
          }
        }
        console.log(`[Tamilmv] Returning ${finalStreams.length} streams`);
        return finalStreams;
      }
      console.log(`[TamilMV] Best match: "${bestMatch.title}"`);
      try {
        const visited = /* @__PURE__ */ new Set();
        const watchUrl = bestMatch.url;
        const isTopicUrl = /\/forums\/topic\//i.test(watchUrl) || /1tamilmv\.(report|durban|cymru|immo|pm|org|lat|vin|st)\/index/i.test(watchUrl);
        if (watchUrl && !isTopicUrl) {
          console.log(`[TamilMV] Extracting from: ${watchUrl.substring(0, 80)}`);
          const extracted = yield smartExtract(watchUrl, 0, 2, visited);
          for (const result of extracted) {
            if (result.url && !finalStreams.some((s) => s.url === result.url)) {
              const quality = bestMatch.title.includes("2160p") || bestMatch.title.includes("4K") ? "4K" : bestMatch.title.includes("1080p") ? "1080p" : bestMatch.title.includes("720p") ? "720p" : result.quality || "HD";
              let size = "Unknown";
              const sizeMatch = bestMatch.title.match(/(\d+(?:\.\d+)?\s*(?:GB|MB))/i);
              if (sizeMatch)
                size = sizeMatch[1];
              const streamObj = { quality, size, language: "Tamil", type: mediaType === "movie" ? "Movie" : "TV Show" };
              finalStreams.push({ name: "Tamilmv", title: formatStreamTitle(mediaInfo, streamObj), url: result.url, quality, headers: { "Referer": MAIN_URL, "User-Agent": HEADERS["User-Agent"] }, provider: "Tamilmv" });
            }
          }
        }
        if (bestMatch.topicUrl) {
          console.log(`[TamilMV] Scanning topic for magnets and direct links: ${bestMatch.topicUrl.substring(0, 80)}`);
          const magnets = yield extractMagnetLinks(bestMatch.topicUrl);
          for (const magnet of magnets) {
            if (finalStreams.some((s) => s.url === magnet.url))
              continue;
            const magnetObj = { quality: magnet.quality, size: magnet.size, language: "Tamil", type: "Movie", streamType: "torrent" };
            finalStreams.push({ name: "Tamilmv", title: formatStreamTitle(mediaInfo, magnetObj), url: magnet.url, quality: magnet.quality, headers: { "Referer": MAIN_URL, "User-Agent": HEADERS["User-Agent"] }, provider: "Tamilmv", type: "torrent" });
          }
          const directStreams = yield extractTopicDirectLinks(bestMatch.topicUrl);
          for (const ds of directStreams) {
            if (!finalStreams.some((s) => s.url === ds.url)) {
              const streamObj = { quality: ds.quality || "HD", size: "Unknown", language: "Tamil", type: "Movie" };
              finalStreams.push({ name: "Tamilmv", title: formatStreamTitle(mediaInfo, streamObj), url: ds.url, quality: ds.quality || "HD", headers: { "Referer": MAIN_URL, "User-Agent": HEADERS["User-Agent"] }, provider: "Tamilmv" });
            }
          }
        }
      } catch (e) {
        console.error(`[Tamilmv] Failed to process match ${bestMatch.title}:`, e.message);
      }
      console.log(`[Tamilmv] Returning ${finalStreams.length} streams`);
      return finalStreams;
    } catch (error) {
      console.error("[TamilMV] getStreams failed:", error.message);
      return [];
    }
  });
}
if (typeof module !== "undefined" && module.exports) {
  module.exports = { getStreams };
} else {
  global.getStreams = { getStreams };
}
