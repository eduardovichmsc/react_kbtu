// Scrapes pixelrental.kz catalog: categories -> cards -> detail pages.
import { writeFileSync } from "node:fs";

const BASE = "https://pixelrental.kz";
const CATS = ["cameras", "lenses", "light", "sound", "drones", "stabilizers", "stands", "softboxes", "displays", "filters", "cages", "batteries", "data_cards", "kits", "miscellaneous"];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const get = async (url) => (await fetch(url, { headers: { "User-Agent": "Mozilla/5.0" } })).text();
const unesc = (s) => s.replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/&#039;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/\s+/g, " ").trim();

const items = new Map();
for (const cat of CATS) {
  const h = await get(`${BASE}/category/${cat}`);
  const re = /<a href="\/(\d+)" style="text-decoration: none">\s*<div class="good-card">(.*?)class="good-card-image"/gs;
  let m, n = 0;
  while ((m = re.exec(h))) {
    const [, id, c] = m;
    if (items.has(id)) continue;
    const title = unesc(c.match(/good-title">\s*(.*?)\s*<\/p>/s)?.[1] ?? "");
    const price = Number((c.match(/good-price[^>]*>\s*(.*?)\s*<\/p>/s)?.[1] ?? "0").replace(/[^\d]/g, ""));
    const stock = c.match(/good-stock-(\w+)">/)?.[1] ?? "ok";
    const img = c.match(/src="([^"]+)"/)?.[1] ?? "";
    items.set(id, { sourceId: Number(id), title, price, stock, image: img, category: cat });
    n++;
  }
  console.log(cat, n);
  await sleep(300);
}

let i = 0;
for (const it of items.values()) {
  try {
    const h = await get(`${BASE}/${it.sourceId}`);
    it.included = [...h.matchAll(/<li class="white-s-text g-v-desc">(.*?)<\/li>/gs)].map((x) => unesc(x[1]).replace(/,$/, "")).filter(Boolean);
  } catch (e) {
    it.included = [];
  }
  if (++i % 25 === 0) console.log("details", i);
  await sleep(150);
}

writeFileSync(process.argv[2] ?? "pixel.json", JSON.stringify([...items.values()], null, 2));
console.log("total", items.size);
