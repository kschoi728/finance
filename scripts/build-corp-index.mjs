import { readFileSync, writeFileSync, mkdirSync, existsSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import { XMLParser } from "fast-xml-parser";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const xmlPath = join(root, "data", "corp.xml");
const publicDir = join(root, "public");
const outPath = join(publicDir, "corp-index.json");

if (!existsSync(xmlPath)) {
  console.error("Missing data/corp.xml. Copy Open DART CORP_CODE XML to data/corp.xml");
  process.exit(1);
}

if (!existsSync(publicDir)) {
  mkdirSync(publicDir, { recursive: true });
}

const xml = readFileSync(xmlPath, "utf8");
const parser = new XMLParser({
  ignoreAttributes: false,
  trimValues: true,
  isArray: (name, jPath) => jPath === "result.list",
});

const data = parser.parse(xml);
let lists = data.result?.list;
if (lists == null) {
  console.error("Invalid corp.xml: missing result.list");
  process.exit(1);
}
if (!Array.isArray(lists)) {
  lists = [lists];
}

/** fast-xml-parser가 corp_code를 숫자로 읽으면 앞자리 0이 사라지므로 8자리로 맞춤 */
function normalizeDartCorpCode(raw) {
  const digits = String(raw ?? "").replace(/\D/g, "");
  if (!digits) return "";
  if (digits.length > 8) return digits.slice(-8);
  return digits.padStart(8, "0");
}

/** 상장 종목코드 6자리 */
function normalizeStockCode(raw) {
  const digits = String(raw ?? "").replace(/\D/g, "");
  if (!digits) return "";
  if (digits.length > 6) return digits.slice(-6);
  return digits.padStart(6, "0");
}

const index = lists
  .map((item) => ({
    corp_code: normalizeDartCorpCode(item.corp_code),
    corp_name: String(item.corp_name ?? "").trim(),
    corp_eng_name: String(item.corp_eng_name ?? "").trim(),
    stock_code: normalizeStockCode(item.stock_code),
    modify_date: String(item.modify_date ?? "").trim(),
  }))
  .filter((row) => row.corp_code.length === 8);

writeFileSync(outPath, JSON.stringify(index), "utf8");
console.log(`Wrote ${index.length} companies to public/corp-index.json`);
