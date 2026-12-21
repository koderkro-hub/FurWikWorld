const fs = require("node:fs");
const vm = require("node:vm");
const assert = require("node:assert/strict");

const dataSource = fs.readFileSync("data.js", "utf8");
const context = { window: {} };
vm.runInNewContext(dataSource, context, { timeout: 1000 });
const data = context.window.FW_DATA;
assert.ok(data && Array.isArray(data.categories) && Array.isArray(data.articles), "FW_DATA is missing");

const unique = (values) => new Set(values).size === values.length;
const categoryIds = data.categories.map((item) => item.id);
assert.ok(unique(categoryIds), "Duplicate category IDs");
assert.ok(unique(data.articles.map((item) => item.id)), "Duplicate article IDs");
assert.ok(unique(data.terms.map((item) => item[0].toLocaleLowerCase())), "Duplicate glossary terms");

for (const article of data.articles) {
  assert.match(article.id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Invalid article slug: " + article.id);
  assert.ok(categoryIds.includes(article.cat), "Unknown category for " + article.id);
  for (const language of ["ru", "en"]) {
    assert.ok(article.title?.[language]?.trim(), "Missing " + language + " title: " + article.id);
    assert.ok(article.summary?.[language]?.trim(), "Missing " + language + " summary: " + article.id);
    assert.ok(Array.isArray(article.body?.[language]) && article.body[language].length > 0, "Missing " + language + " body: " + article.id);
    for (const block of article.body[language]) {
      assert.ok(Array.isArray(block) && ["h2", "p", "ul"].includes(block[0]), "Invalid content block: " + article.id);
      if (block[0] === "ul") assert.ok(block.slice(1).every((item) => typeof item === "string" && item.trim()), "Invalid list item: " + article.id);
      else assert.ok(typeof block[1] === "string" && block[1].trim(), "Empty text block: " + article.id);
    }
  }
  for (const url of [article.image, article.imageSource, ...(article.sources || []).map((item) => item.url)].filter(Boolean)) {
    assert.equal(new URL(url).protocol, "https:", "Non-HTTPS article resource: " + article.id);
  }
}

for (const term of data.terms) {
  assert.ok(Array.isArray(term) && term.length === 4 && term.every((item) => typeof item === "string" && item.trim()), "Invalid glossary row");
}
for (const fact of data.facts) {
  assert.ok(fact.ru?.trim() && fact.en?.trim(), "Fact missing RU/EN text");
}

// Keep the live generator's index parser compatible with the static catalogue.
const generatorSource = fs.readFileSync("supabase/functions/fw-content-generator/index.ts", "utf8");
const patternMatch = generatorSource.match(/const pattern = (\/.*\/g);/);
assert.ok(patternMatch, "Generator article-index pattern is missing");
const pattern = vm.runInNewContext(patternMatch[1]);
const matches = [...dataSource.matchAll(pattern)];
assert.equal(matches.length, data.articles.length, "Generator cannot parse every static article");
assert.equal(matches.map((item) => item[1]).sort().join("|"), Array.from(data.articles, (item) => item.id).sort().join("|"), "Generator article index differs from FW_DATA");

function readBodyArray(field, from) {
  const key = new RegExp('(?:' + field + '|"'+field+'")\\s*:\\s*', "g");
  key.lastIndex = from;
  assert.ok(key.exec(dataSource), "Generator cannot locate " + field + " body");
  const start = dataSource.indexOf("[", key.lastIndex);
  let depth = 0, quoted = false, escaped = false;
  for (let i = start; i < dataSource.length; i++) {
    const char = dataSource[i];
    if (quoted) {
      if (escaped) escaped = false;
      else if (char === "\\") escaped = true;
      else if (char === '"') quoted = false;
      continue;
    }
    if (char === '"') quoted = true;
    else if (char === "[") depth++;
    else if (char === "]" && --depth === 0) return { value: JSON.parse(dataSource.slice(start, i + 1)), end: i + 1 };
  }
  throw new Error("Unclosed " + field + " body");
}
for (const match of matches) {
  const bodyA = dataSource.indexOf("body:", match.index);
  const bodyB = dataSource.indexOf('"body":', match.index);
  const bodyStart = Math.min(...[bodyA, bodyB].filter((value) => value >= 0));
  const ru = readBodyArray("ru", bodyStart);
  const en = readBodyArray("en", ru.end);
  assert.ok(ru.value.length && en.value.length, "Generator could not parse bilingual body: " + match[1]);
}

console.log("FurWikWorld validation passed:", {
  categories: data.categories.length,
  articles: data.articles.length,
  glossaryTerms: data.terms.length,
  facts: data.facts.length,
  generatorIndexMatches: matches.length
});
