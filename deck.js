// ── 靜態資源（不需要從 Sheets 載入） ──────────────────────────────

const CARD_ART = {
  '核心價值與人生觀': 'assets/art/13-worldview.svg',
  '情感連結與脆弱時刻': 'assets/art/05-fear.svg',
  '自我覺察與內在對話': 'assets/art/03-identity.svg',
  '關係互動與相處模式': 'assets/art/04-relationship.svg'
};

const ICONS = {
  '核心價值與人生觀': '#icon-belief',
  '情感連結與脆弱時刻': '#icon-fear',
  '自我覺察與內在對話': '#icon-identity',
  '關係互動與相處模式': '#icon-relationship',
  '正向回憶與感恩': '#icon-memory',
  '成長與挑戰': '#icon-growth',
  '家庭與原生家庭': '#icon-family',
  '原諒與和解': '#icon-forgiveness',
  '後悔與遺憾': '#icon-regret',
  '金錢觀': '#icon-money',
  '自我照顧與內在需求': '#icon-care',
  '世界觀與信念': '#icon-belief',
  '生死與人生意義': '#icon-meaning'
};

const BACK_ART_PATHS = [
  'M60 18a27 27 0 1 0 .1 0',
  'M60 24a21 21 0 1 0 .1 0',
  'M51 38a3.2 3.2 0 1 0 .1 0',
  'M69 48a2.4 2.4 0 1 0 .1 0',
  'M57 54a1.8 1.8 0 1 0 .1 0',
  'M12 66c4-5 10-5 13 1 3-4 8-3 10 3',
  'M85 58c4-5 10-5 13 1 3-4 8-3 10 3',
  'M4 98c13-11 25-11 37-1 12 10 25 10 38-2 13-12 26-9 37 1',
  'M4 110h112',
  'M60 86a5 5 0 1 0 .1 0',
  'M60 91v11',
  'M54 96l6-3 6 3',
  'M60 102l-4 8M60 102l4 8',
  'M22 26v7M18.5 29.5h7',
  'M98 36v6M95 39h6',
  'M104 16v5M101.5 18.5h5',
  'M16 46v5M13.5 48.5h5',
  'M36 20v4M34 22h4',
  'M14 12c5 1 8 4 9 9M106 108c-5-1-8-4-9-9M14 108c5-1 8-4 9-9M106 12c-5 1-8 4-9 9'
];

// ── Google Sheets 來源 ──────────────────────────────────────────────
// 步驟：試算表 → 檔案 → 發布到網路 → 選「定位點分隔值（.tsv）」→ 發布 → 貼上網址
// [雷區] 必須選 TSV（定位點分隔），不要選 CSV，因為題目文字本身含有逗號
const SHEET_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vSr_w6VAFTNW0af8vJN4LIfVxMphxIvsolT9tv2HWcuScF86Gbvo2kHmwN3rhT7w76M8gS56YrjB33V/pub?output=tsv';

// ── 動態資料（loadDeck 執行後才有內容） ──────────────────────────────
const DECK = [];
const CARDS = [];

async function loadDeck() {
  if (!SHEET_URL || SHEET_URL === 'YOUR_GOOGLE_SHEETS_TSV_URL_HERE') {
    console.warn('[deck] SHEET_URL 尚未設定，使用空牌組。');
    return;
  }

  const res = await fetch(SHEET_URL);
  if (!res.ok) throw new Error('無法讀取試算表：' + res.status);

  const text = await res.text();
  const lines = text.trim().split('\n').slice(1); // 跳過第一列標題

  const map = new Map(); // 用 Map 保留分類出現順序

  lines.forEach(function (line) {
    const tab = line.indexOf('\t');
    if (tab === -1) return;
    const cat = line.slice(0, tab).trim();
    const q   = line.slice(tab + 1).trim();
    if (!cat || !q) return;
    if (!map.has(cat)) map.set(cat, []);
    map.get(cat).push(q);
  });

  map.forEach(function (questions, cat) {
    DECK.push([cat, questions]);
    questions.forEach(function (q) { CARDS.push({ cat: cat, q: q }); });
  });
}
