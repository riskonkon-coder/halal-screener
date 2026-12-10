// Mapping of major Thai SET equities with Thai aliases for local-language search
export interface ThaiStockAlias {
  symbol: string;
  nameEn: string;
  nameTh: string;
  aliases: string[];
}

export const THAI_STOCK_ALIASES: ThaiStockAlias[] = [
  // Energy & Petrochemicals
  {
    symbol: "PTT.BK",
    nameEn: "PTT Public Company Limited",
    nameTh: "ปตท.",
    aliases: ["ปตท", "ปตท.", "พีทีที", "น้ำมันปตท"],
  },
  {
    symbol: "PTTEP.BK",
    nameEn: "PTT Exploration and Production",
    nameTh: "ปตท. สำรวจและผลิตปิโตรเลียม",
    aliases: ["ปตท.สผ.", "ปตทสผ", "สผ", "พีทีทีอีพี"],
  },
  {
    symbol: "PTTGC.BK",
    nameEn: "PTT Global Chemical",
    nameTh: "พีทีที โกลบอล เคมิคอล",
    aliases: ["จีซี", "ปตทจีซี", "พีทีทีจีซี"],
  },
  {
    symbol: "OR.BK",
    nameEn: "PTT Oil and Retail Business",
    nameTh: "ปตท. น้ำมันและการค้าปลีก",
    aliases: ["โออาร์", "ปั๊มปตท", "คาเฟ่อเมซอน", "อเมซอน"],
  },
  {
    symbol: "BCP.BK",
    nameEn: "Bangchak Corporation",
    nameTh: "บางจาก คอร์ปอเรชั่น",
    aliases: ["บางจาก", "บีซีพี"],
  },
  {
    symbol: "TOP.BK",
    nameEn: "Thai Oil Public Company Limited",
    nameTh: "ไทยออยล์",
    aliases: ["ไทยออยล์", "ไทยออย", "ท็อป"],
  },
  {
    symbol: "IVL.BK",
    nameEn: "Indorama Ventures",
    nameTh: "อินโดรามา เวนเจอร์ส",
    aliases: ["อินโดรามา", "ไอวีแอล"],
  },

  // Telecom & Tech
  {
    symbol: "ADVANC.BK",
    nameEn: "Advanced Info Service (AIS)",
    nameTh: "แอดวานซ์ อินโฟร์ เซอร์วิส (เอไอเอส)",
    aliases: ["เอไอเอส", "แอดวานซ์", "ais"],
  },
  {
    symbol: "TRUE.BK",
    nameEn: "True Corporation",
    nameTh: "ทรู คอร์ปอเรชั่น",
    aliases: ["ทรู", "ทรูมูฟ", "ดีแทค"],
  },
  {
    symbol: "DELTA.BK",
    nameEn: "Delta Electronics (Thailand)",
    nameTh: "เดลต้า อีเลคโทรนิคส์",
    aliases: ["เดลต้า", "เดลตา"],
  },
  {
    symbol: "HANA.BK",
    nameEn: "Hana Microelectronics",
    nameTh: "ฮานา ไมโครอิเล็คโทรนิคส",
    aliases: ["ฮานา", "ฮาน่า"],
  },
  {
    symbol: "KCE.BK",
    nameEn: "KCE Electronics",
    nameTh: "เคซีอี อีเลคโทรนิคส์",
    aliases: ["เคซีอี"],
  },
  {
    symbol: "COM7.BK",
    nameEn: "Com7 Public Company Limited",
    nameTh: "คอมเซเว่น",
    aliases: ["คอมเซเว่น", "คอม7", "บานาน่าไอที"],
  },

  // Retail, Food & Beverages
  {
    symbol: "CPALL.BK",
    nameEn: "CP ALL Public Company Limited",
    nameTh: "ซีพี ออลล์ (เซเว่น)",
    aliases: ["ซีพีออลล์", "ซีพีออล", "เซเว่น", "7-11"],
  },
  {
    symbol: "CPAXT.BK",
    nameEn: "CP Axtra (Makro & Lotus's)",
    nameTh: "ซีพี แอ็กซ์ตร้า (แม็คโคร โลตัส)",
    aliases: ["ซีพีแอ็กซ์ตร้า", "แม็คโคร", "แมคโคร", "โลตัส"],
  },
  {
    symbol: "CPF.BK",
    nameEn: "Charoen Pokphand Foods",
    nameTh: "เจริญโภคภัณฑ์อาหาร (ซีพีเอฟ)",
    aliases: ["ซีพีเอฟ", "เจริญโภคภัณฑ์อาหาร", "ซีพี"],
  },
  {
    symbol: "HMPRO.BK",
    nameEn: "Home Product Center (HomePro)",
    nameTh: "โฮม โปรดักส์ เซ็นเตอร์ (โฮมโปร)",
    aliases: ["โฮมโปร", "โฮมโปรดักส์"],
  },
  {
    symbol: "CRC.BK",
    nameEn: "Central Retail Corporation",
    nameTh: "เซ็นทรัล รีเทล",
    aliases: ["เซ็นทรัลรีเทล", "เซ็นทรัล", "ซีอาร์ซี"],
  },
  {
    symbol: "TU.BK",
    nameEn: "Thai Union Group",
    nameTh: "ไทยยูเนี่ยน กรุ๊ป",
    aliases: ["ไทยยูเนี่ยน", "ไทยยูเนียน", "ทียู"],
  },
  {
    symbol: "CBG.BK",
    nameEn: "Carabao Group",
    nameTh: "คาราบาวกรุ๊ป",
    aliases: ["คาราบาว", "คาราบาวแดง", "ซีบีจี"],
  },
  {
    symbol: "OSP.BK",
    nameEn: "Osotspa Public Company Limited",
    nameTh: "โอสถสภา",
    aliases: ["โอสถสภา", "เอ็มร้อย", "โอเอสพี"],
  },
  {
    symbol: "ICHI.BK",
    nameEn: "Ichitan Group",
    nameTh: "อิชิตัน กรุ๊ป",
    aliases: ["อิชิตัน", "อิชิ"],
  },

  // Healthcare
  {
    symbol: "BDMS.BK",
    nameEn: "Bangkok Dusit Medical Services",
    nameTh: "กรุงเทพดุสิตเวชการ (รพ.กรุงเทพ)",
    aliases: ["รพ.กรุงเทพ", "โรงพยาบาลกรุงเทพ", "กรุงเทพดุสิต", "บีดีเอ็มเอส"],
  },
  {
    symbol: "BH.BK",
    nameEn: "Bumrungrad Hospital",
    nameTh: "โรงพยาบาลบำรุงราษฎร์",
    aliases: ["บำรุงราษฎร์", "รพ.บำรุงราษฎร์", "บีเอช"],
  },
  {
    symbol: "BCH.BK",
    nameEn: "Bangkok Chain Hospital",
    nameTh: "บางกอก เชน ฮอสปิทอล (เกษมราษฎร์)",
    aliases: ["บางกอกเชน", "เกษมราษฎร์", "รพ.เกษมราษฎร์", "บีซีเอช"],
  },

  // Power & Utilities
  {
    symbol: "GULF.BK",
    nameEn: "Gulf Energy Development",
    nameTh: "กัลฟ์ เอ็นเนอร์จี ดีเวลลอปเมนท์",
    aliases: ["กัลฟ์", "กัล์ฟ"],
  },
  {
    symbol: "GPSC.BK",
    nameEn: "Global Power Synergy",
    nameTh: "โกลบอล เพาเวอร์ ซินเนอร์ยี่",
    aliases: ["จีพีเอสซี", "โกลบอลเพาเวอร์"],
  },
  {
    symbol: "BGRIM.BK",
    nameEn: "B.Grimm Power",
    nameTh: "บี.กริม เพาเวอร์",
    aliases: ["บีกริม", "บี.กริม"],
  },
  {
    symbol: "EA.BK",
    nameEn: "Energy Absolute",
    nameTh: "พลังงานบริสุทธิ์",
    aliases: ["พลังงานบริสุทธิ์", "อีเอ"],
  },

  // Materials, Industrial & Transport
  {
    symbol: "SCC.BK",
    nameEn: "The Siam Cement (SCG)",
    nameTh: "ปูนซิเมนต์ไทย (เอสซีจี)",
    aliases: ["ปูนใหญ่", "ปูนซิเมนต์ไทย", "เอสซีจี", "scg"],
  },
  {
    symbol: "SCGP.BK",
    nameEn: "SCG Packaging",
    nameTh: "เอสซีจี แพคเกจจิ้ง",
    aliases: ["เอสซีจีพี", "แพคเกจจิ้ง"],
  },
  {
    symbol: "AOT.BK",
    nameEn: "Airports of Thailand",
    nameTh: "ท่าอากาศยานไทย (ทอท.)",
    aliases: ["ทอท", "ทอท.", "ท่าอากาศยานไทย", "การท่า", "สนามบิน", "เอโอที"],
  },
  {
    symbol: "BEM.BK",
    nameEn: "Bangkok Expressway and Metro",
    nameTh: "ทางด่วนและรถไฟฟ้ากรุงเทพ (บีอีเอ็ม)",
    aliases: ["บีอีเอ็ม", "ทางด่วน", "รถไฟฟ้าใต้ดิน", "mrt"],
  },
  {
    symbol: "BTS.BK",
    nameEn: "BTS Group Holdings",
    nameTh: "บีทีเอส กรุ๊ป โฮลดิ้งส์",
    aliases: ["บีทีเอส", "รถไฟฟ้าบีทีเอส"],
  },
  {
    symbol: "WHA.BK",
    nameEn: "WHA Corporation",
    nameTh: "ดับบลิวเอชเอ คอร์ปอเรชั่น",
    aliases: ["ดับบลิวเอชเอ", "นิคมดับบลิวเอชเอ"],
  },
  {
    symbol: "AMATA.BK",
    nameEn: "Amata Corporation",
    nameTh: "อมตะ คอร์ปอเรชัน",
    aliases: ["อมตะ", "นิคมอมตะ"],
  },

  // Hospitality & Tourism
  {
    symbol: "MINT.BK",
    nameEn: "Minor International",
    nameTh: "ไมเนอร์ อินเตอร์เนชั่นแนล",
    aliases: ["ไมเนอร์", "มิ้นท์", "มินท์"],
  },
  {
    symbol: "CENTEL.BK",
    nameEn: "Central Plaza Hotel",
    nameTh: "โรงแรมเซ็นทรัลพลาซา (เซ็นเทล)",
    aliases: ["เซ็นเทล", "โรงแรมเซ็นทรัล"],
  },
  {
    symbol: "ERW.BK",
    nameEn: "The Erawan Group",
    nameTh: "ดิ เอราวัณ กรุ๊ป",
    aliases: ["เอราวัณ", "อีอาร์ดับบลิว"],
  },

  // Property & Real Estate
  {
    symbol: "SIRI.BK",
    nameEn: "Sansiri Public Company Limited",
    nameTh: "แสนสิริ",
    aliases: ["แสนสิริ", "สิริ"],
  },
  {
    symbol: "AP.BK",
    nameEn: "AP (Thailand)",
    nameTh: "เอพี (ไทยแลนด์)",
    aliases: ["เอพี", "เอพีไทยแลนด์"],
  },
  {
    symbol: "LH.BK",
    nameEn: "Land and Houses",
    nameTh: "แลนด์ แอนด์ เฮ้าส์",
    aliases: ["แลนด์แอนด์เฮ้าส์", "แลนด์แอนด์เฮาส์", "แอลเอช"],
  },
  {
    symbol: "SPALI.BK",
    nameEn: "Supalai Public Company Limited",
    nameTh: "ศุภาลัย",
    aliases: ["ศุภาลัย", "สุภาลัย"],
  },

  // Banking (Conventional — included so Thai investors can verify Non-Halal status)
  {
    symbol: "KBANK.BK",
    nameEn: "Kasikornbank",
    nameTh: "ธนาคารกสิกรไทย",
    aliases: ["กสิกร", "กสิกรไทย", "ธนาคารกสิกร", "เคแบงก์"],
  },
  {
    symbol: "SCB.BK",
    nameEn: "SCB X Public Company Limited",
    nameTh: "เอสซีบี เอกซ์ (ไทยพาณิชย์)",
    aliases: ["ไทยพาณิชย์", "ธนาคารไทยพาณิชย์", "เอสซีบี"],
  },
  {
    symbol: "BBL.BK",
    nameEn: "Bangkok Bank",
    nameTh: "ธนาคารกรุงเทพ",
    aliases: ["ธนาคารกรุงเทพ", "แบงก์กรุงเทพ", "บีบีแอล"],
  },
  {
    symbol: "KTB.BK",
    nameEn: "Krung Thai Bank",
    nameTh: "ธนาคารกรุงไทย",
    aliases: ["กรุงไทย", "ธนาคารกรุงไทย", "เคทีบี"],
  },
  {
    symbol: "TTB.BK",
    nameEn: "TMBThanachart Bank",
    nameTh: "ธนาคารทหารไทยธนชาต (ทีทีบี)",
    aliases: ["ทีทีบี", "ทหารไทย", "ธนชาต", "ทหารไทยธนชาต"],
  },
  {
    symbol: "TISCO.BK",
    nameEn: "TISCO Financial Group",
    nameTh: "ทิสโก้ไฟแนนเชียลกรุ๊ป",
    aliases: ["ทิสโก้", "ธนาคารทิสโก้"],
  },
];

// Detects whether a query contains any Thai script characters (U+0E00–U+0E7F)
export function hasThaiCharacters(input: string): boolean {
  return /[\u0E00-\u0E7F]/.test(input);
}

// Normalizes user input for flexible matching (lowercase, trimmed, spaces removed)
function normalize(text: string): string {
  return text.trim().toLowerCase().replace(/\s+/g, "");
}

// Finds matching Thai SET stocks for a Thai or English alias query
export function findThaiStockAliases(query: string): ThaiStockAlias[] {
  const normQuery = normalize(query);
  if (normQuery.length < 2) return [];

  const scored: { item: ThaiStockAlias; score: number }[] = [];

  for (const item of THAI_STOCK_ALIASES) {
    const baseTicker = item.symbol.replace(".BK", "").toLowerCase();
    const normAliases = item.aliases.map(normalize);
    const normTh = normalize(item.nameTh);
    const normEn = normalize(item.nameEn);

    // Highest priority: exact alias or exact ticker match
    if (normAliases.includes(normQuery) || baseTicker === normQuery) {
      scored.push({ item, score: 3 });
      continue;
    }

    // Medium priority: alias or Thai name starts with query
    if (
      normAliases.some((a) => a.startsWith(normQuery)) ||
      normTh.startsWith(normQuery)
    ) {
      scored.push({ item, score: 2 });
      continue;
    }

    // Lower priority: substring match in alias, Thai name, or English name
    if (
      normAliases.some((a) => a.includes(normQuery)) ||
      normTh.includes(normQuery) ||
      normEn.includes(normQuery)
    ) {
      scored.push({ item, score: 1 });
    }
  }

  return scored
    .sort((a, b) => b.score - a.score)
    .map((entry) => entry.item);
}

// Resolves a Thai query (or exact Thai alias) directly to its .BK symbol for fast-Enter lookup
export function resolveThaiAliasToSymbol(query: string): string | null {
  const trimmed = query.trim();
  if (!trimmed) return null;

  const matches = findThaiStockAliases(trimmed);
  if (matches.length === 0) return null;

  // Always resolve if the user typed Thai characters, or if it's an exact alias match
  const normQuery = normalize(trimmed);
  const isExactAlias = matches[0].aliases.some(
    (alias) => normalize(alias) === normQuery
  );

  if (hasThaiCharacters(trimmed) || isExactAlias) {
    return matches[0].symbol;
  }

  return null;
}
