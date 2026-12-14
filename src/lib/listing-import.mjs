// User-owned, minimal public listing import. No network or authentication.
export const IMPORT_KEY='guild-import-draft-v1';
export const IMPORT_TTL=30*60*1000;
export const SOURCES=['104','chickpt','tasker','pro360','other'];
export const KINDS=['jobs','hiring','cooperation','support','resources'];
export const CITIES=['台北市','新北市','桃園市','台中市','台南市','高雄市','基隆市','新竹市','嘉義市','新竹縣','苗栗縣','彰化縣','南投縣','雲林縣','嘉義縣','屏東縣','宜蘭縣','花蓮縣','台東縣','澎湖縣','金門縣','連江縣','線上服務'];
const fields=['schema','source','kind','title','description','city'];
// A heuristic safety check, not proof that text is free of personal information.
const sensitive=/(?:[\w.+%-]+@[\w.-]+\.[a-z]{2,}|https?:\/\/|www\.|(?:\+?886[-\s]?9|09)(?:[-\s]?\d){8}(?!\d)|\b[A-Z][12]\d{8}\b|(?:密碼|password|cookie|token|身分證|私人住址|LINE\s*ID)\s*[:：])/i;
export function parseImport(raw){
 if(typeof raw!=='string'||raw.length>16000)throw Error('請使用 16 KB 以內的 JSON 草稿。');
 let d;try{d=JSON.parse(raw)}catch{throw Error('JSON 格式不正確，請貼上 Agent 產生的完整 JSON。')}
 if(!d||Array.isArray(d)||typeof d!=='object'||Object.keys(d).length!==fields.length||!fields.every(k=>Object.hasOwn(d,k)&&typeof d[k]==='string'))throw Error('只接受規定的六個文字欄位，不可附帶聯絡資訊或帳號資料。');
 if(d.schema!=='guild.listing-import/1'||!SOURCES.includes(d.source)||!KINDS.includes(d.kind)||!CITIES.includes(d.city))throw Error('來源、類型、地區或版本不符合公會格式。');
 const title=d.title.trim(),description=d.description.trim();
 if(title.length<3||title.length>140||description.length<6||description.length>1500)throw Error('標題須為 3–140 字；內容須為 6–1500 字。');
 if(sensitive.test((title+'\n'+description).normalize('NFKC')))throw Error('請移除網址、個人聯絡資料或疑似憑證，再重新檢查。');
 return {schema:d.schema,source:d.source,kind:d.kind,title,description,city:d.city};
}
export function readImport(storage,now=Date.now()){
 try{const raw=storage.getItem(IMPORT_KEY);if(!raw)return null;const entry=JSON.parse(raw);
 if(!Number.isFinite(entry.expiresAt)||entry.expiresAt<=now||entry.expiresAt>now+IMPORT_TTL){storage.removeItem(IMPORT_KEY);return null}
 return parseImport(JSON.stringify(entry.draft));
 }catch{try{storage.removeItem(IMPORT_KEY)}catch{}return null;}
}
export function saveImport(storage,draft,now=Date.now()){
 const checked=parseImport(JSON.stringify(draft));storage.setItem(IMPORT_KEY,JSON.stringify({expiresAt:now+IMPORT_TTL,draft:checked}));return checked;
}
