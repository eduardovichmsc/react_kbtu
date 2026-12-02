// Seeds the Equipment table from data scraped from pixelrental.kz (prisma/data/equipment.raw.json).
// Fields the source doesn't publish (brand, mount, city, condition, rating, weight)
// are derived from the title or generated deterministically from the item id.
import { readFileSync } from 'node:fs';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { DAY_MS, parseDay, quote } from '../src/rentals/pricing.js';

type Raw = {
  sourceId: number;
  title: string;
  price: number;
  stock: 'low' | 'ok' | 'busy';
  image: string;
  category: string;
  included?: string[];
};

const prisma = new PrismaClient();
const raw: Raw[] = JSON.parse(
  readFileSync(new URL('./data/equipment.raw.json', import.meta.url), 'utf8'),
);

// Approximate market price of each item in KZT, keyed by sourceId. Used as the deposit.
const marketPrices: Record<string, number> = JSON.parse(
  readFileSync(new URL('./data/market-prices.json', import.meta.url), 'utf8'),
);

const CATEGORY_MAP: Record<string, string> = { kits: 'cables', miscellaneous: 'misc' };

const BRANDS = [
  'Sony', 'Canon', 'Nikon', 'Fujifilm', 'Panasonic', 'Blackmagic', 'DJI', 'GoPro', 'Insta360',
  'Sigma', 'Tamron', 'Samyang', 'Viltrox', 'Sirui', 'Laowa', 'Zeiss', 'Aputure', 'Godox',
  'Nanlite', 'Zhiyun', 'SmallRig', 'Tilta', 'Manfrotto', 'Rode', 'Sennheiser', 'Hollyland',
  'Saramonic', 'Zoom', 'Deity', 'Boya', 'Atomos', 'Feelworld', 'Vaxis', 'K&F', 'NiSi', 'Lexar',
  'SanDisk', 'Samsung', 'Kingston', 'SWIT', 'Kupo', 'Ray-Ban', 'Ulanzi', 'Benro', 'Accsoon',
];
const BRAND_ALIASES: [RegExp, string][] = [
  [/fujfilm|fuji/i, 'Fujifilm'],
  [/osmo|ronin|\brs ?\d/i, 'DJI'],
  [/go ?pro/i, 'GoPro'],
  [/amaran/i, 'Aputure'],
  [/meking/i, 'Meking'],
  [/eneloop/i, 'Panasonic'],
];

function detectBrand(title: string): string {
  // The brand mentioned first wins: "Sigma 65mm для Sony E" is a Sigma lens.
  let best: { brand: string; index: number } | null = null;
  for (const b of BRANDS) {
    const m = new RegExp(`(^|[^a-z])${b.replace(/[&-]/g, '\\$&')}([^a-z]|$)`, 'i').exec(title);
    if (m && (!best || m.index < best.index)) best = { brand: b, index: m.index };
  }
  if (best) return best.brand;
  return BRAND_ALIASES.find(([re]) => re.test(title))?.[1] ?? 'Other';
}

function detectMount(title: string, category: string, brand: string): string | null {
  if (!['cameras', 'lenses'].includes(category)) return null;
  const t = title.toLowerCase();
  if (/\brf\b|canon r\d/.test(t)) return 'Canon RF';
  if (/\bef\b|canon/.test(t) && !/g7x/.test(t)) return 'Canon EF';
  if (/\bxf\b|fuji|x-m5|x-t|\bt\d\b/.test(t)) return 'Fujifilm X';
  if (/nikon|\bz\b/.test(t)) return 'Nikon Z';
  if (/sony|\bfe\b|e-mount|\bgm\b|fx\d|zv-e|a6\d{3}|a7/.test(t)) return 'Sony E';
  if (brand === 'Blackmagic' || /mft|m4\/3/.test(t)) return 'MFT';
  return category === 'lenses' ? 'Sony E' : 'Fixed lens';
}

// Small deterministic PRNG so every reseed produces the same data.
function rand(seed: number) {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

const WEIGHT_RANGE: Record<string, [number, number]> = {
  cameras: [0.4, 2.5], lenses: [0.3, 2.8], light: [0.5, 9], sound: [0.1, 1.5], drones: [0.25, 1],
  stabilizers: [0.8, 3], stands: [2, 9], softboxes: [0.8, 3], displays: [0.3, 1.2],
  filters: [0.05, 0.2], cages: [0.1, 1.5], batteries: [0.1, 0.9], data_cards: [0.01, 0.1],
  cables: [0.05, 0.6], misc: [0.3, 8],
};
const CATEGORY_TEXT: Record<string, string> = {
  cameras: 'камера', lenses: 'объектив', light: 'свет', sound: 'звук', drones: 'дрон',
  stabilizers: 'стабилизатор', stands: 'стойка штатив', softboxes: 'софтбокс', displays: 'монитор',
  filters: 'фильтр', cages: 'клетка крепление', batteries: 'аккумулятор питание',
  data_cards: 'карта памяти', cables: 'кабель', misc: 'разное',
};

function describe(title: string, category: string, included: string[]): string {
  const base: Record<string, string> = {
    cameras: 'Проверенная камера для фото- и видеосъёмки. Перед выдачей проходит чистку матрицы и проверку прошивки.',
    lenses: 'Объектив проверяется на люфт, чистоту оптики и работу автофокуса перед каждой выдачей.',
    light: 'Осветительный прибор для студийной и выездной съёмки. Выдаётся с проверенными кабелями питания.',
    sound: 'Оборудование для записи чистого звука на интервью, репортажах и съёмочной площадке.',
    drones: 'Дрон для аэросъёмки. Перед арендой проверяются пропеллеры, калибровка и аккумуляторы.',
    stabilizers: 'Стабилизатор для плавных кадров в движении. Выдаётся откалиброванным.',
  };
  const text = base[category] ?? 'Аксессуар для съёмочной площадки, выдаётся в рабочем состоянии.';
  return included.length ? `${title}. ${text} В комплекте: ${included.join(', ')}.` : `${title}. ${text}`;
}

async function main() {
  await prisma.rentalItem.deleteMany();
  await prisma.rental.deleteMany();
  await prisma.kitItem.deleteMany();
  await prisma.kit.deleteMany();
  await prisma.favorite.deleteMany();
  await prisma.equipment.deleteMany();

  const rows = raw.map((r) => {
    const category = CATEGORY_MAP[r.category] ?? r.category;
    const brand = detectBrand(r.title);
    const included = r.included ?? [];
    const s = r.sourceId;
    const [wMin, wMax] = WEIGHT_RANGE[category] ?? [0.2, 2];
    const conditionRoll = rand(s + 3);
    return {
      title: r.title,
      searchText: `${r.title} ${brand} ${CATEGORY_TEXT[category] ?? ''}`.toLowerCase(),
      category,
      brand,
      mount: detectMount(r.title, category, brand),
      city: rand(s + 1) < 0.62 ? 'almaty' : 'astana',
      pricePerDay: r.price,
      deposit: marketPrices[s],
      stock: r.stock === 'ok' ? 2 + Math.floor(rand(s + 2) * 3) : 1,
      condition: conditionRoll < 0.25 ? 'new' : conditionRoll < 0.75 ? 'excellent' : 'good',
      rating: Math.round((3.8 + rand(s + 4) * 1.2) * 10) / 10,
      rentCount: Math.floor(rand(s + 5) * 140),
      weightKg: Math.round((wMin + rand(s + 6) * (wMax - wMin)) * 100) / 100,
      included: JSON.stringify(included),
      description: describe(r.title, category, included),
      image: r.image,
      sourceUrl: `https://pixelrental.kz/${r.sourceId}`,
      createdAt: new Date(Date.UTC(2025, 6, 1) + s * 86_400_000),
    };
  });

  await prisma.equipment.createMany({ data: rows.map((row, i) => ({ id: i + 1, ...row })) });
  console.log(`Seeded ${rows.length} equipment items`);

  await seedDemoUser();
}

// Demo account for the project defense (kits, rentals in every status, favorites).
export const DEMO_EMAIL = 'demo@framerent.kz';
export const DEMO_PASSWORD = 'Demo1234!';

async function seedDemoUser() {
  await prisma.user.deleteMany({ where: { email: DEMO_EMAIL } });
  const user = await prisma.user.create({
    data: { email: DEMO_EMAIL, name: 'Демо Пользователь', phone: '+7 700 000 00 00', passwordHash: await bcrypt.hash(DEMO_PASSWORD, 10) },
  });

  const find = async (title: string) => {
    const item = await prisma.equipment.findFirst({ where: { title: { contains: title } } });
    if (!item) throw new Error(`Demo seed: "${title}" not found`);
    return item;
  };
  const [fx3, gm35, mic, light600, rs3, a7c, tamron] = await Promise.all(
    ['Sony Fx3', 'Sony 35mm GM', 'Dji Mic v2', 'Aputure 600x', 'DJI RS3', 'Sony A7C', 'Tamron 28-75mm F2.8 G2'].map(find),
  );

  const interview = await prisma.kit.create({
    data: {
      userId: user.id, name: 'Интервью на одну камеру', purpose: 'interview',
      description: 'Камера, светосильный объектив, петлички и основной свет.',
      items: { create: [fx3, gm35, mic, light600].map((e) => ({ equipmentId: e.id, quantity: 1 })) },
    },
  });
  await prisma.kit.create({
    data: {
      userId: user.id, name: 'Свадьба, репортаж', purpose: 'wedding',
      description: 'Лёгкий комплект для съёмки в движении.',
      items: { create: [a7c, tamron, rs3].map((e) => ({ equipmentId: e.id, quantity: 1 })) },
    },
  });

  const day = (offset: number) => parseDay(new Date(Date.now() + offset * DAY_MS));
  const book = async (status: string, startOffset: number, length: number, items: { id: number; pricePerDay: number; deposit: number }[], kitId?: number, damageFee = 0) => {
    const days = length;
    const q = quote(items.map((i) => ({ ...i, quantity: 1 })), days, !!kitId);
    await prisma.rental.create({
      data: {
        userId: user.id, kitId, status, days, damageFee,
        startDate: day(startOffset), endDate: day(startOffset + length - 1),
        subtotal: q.subtotal, discount: q.discount, total: q.total, deposit: q.deposit,
        items: { create: items.map((i) => ({ equipmentId: i.id, quantity: 1, pricePerDay: i.pricePerDay })) },
      },
    });
  };
  await book('returned', -60, 3, [fx3, gm35, mic, light600], interview.id);
  await book('returned', -32, 1, [a7c, tamron], undefined, 5000);
  await book('cancelled', -20, 2, [rs3]);
  await book('active', -1, 4, [fx3, gm35]);
  await book('booked', 5, 7, [fx3, gm35, mic, light600], interview.id);

  await prisma.favorite.createMany({ data: [fx3, light600, rs3].map((e) => ({ userId: user.id, equipmentId: e.id })) });
  console.log(`Demo user: ${DEMO_EMAIL} (password in prisma/seed.ts)`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
