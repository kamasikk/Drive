import { Database } from "bun:sqlite";
import { join } from "node:path";

const DB_PATH = join(import.meta.dirname, "..", "data.db");

let db: Database | null = null;

export function getDb(): Database {
  if (!db) {
    db = new Database(DB_PATH);
    db.run("PRAGMA journal_mode = WAL");
    db.run("PRAGMA foreign_keys = ON");
    initSchema(db);
    seedIfEmpty(db);
  }
  return db;
}

function initSchema(db: Database) {
  db.run(`
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      price REAL NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      image_url TEXT NOT NULL DEFAULT '',
      in_stock INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    )
  `);
}

function seedIfEmpty(db: Database) {
  const count = db.prepare("SELECT COUNT(*) as c FROM products").get() as { c: number };
  if (count.c > 0) return;

  const products = [
    {
      name: "Зимова шина Continental WinterContact TS 870 205/55 R16",
      category: "tires",
      price: 3950,
      description: "Преміальна зимова шина для легкових автомобілів. Відмінне зчеплення на снігу та льоду, низький рівень шуму. Технологія Cool Chili забезпечує коротший гальмівний шлях на мокрій дорозі.",
      image_url: "https://images.unsplash.com/photo-1580273916550-e323be2ae537?w=400&h=400&fit=crop",
      in_stock: 1,
    },
    {
      name: "Літня шина Michelin Primacy 4+ 225/45 R17",
      category: "tires",
      price: 4850,
      description: "Літня шина преміум-класу з чудовою керованістю. Інноваційний склад гумової суміші забезпечує відмінне зчеплення на мокрій дорозі протягом усього терміну служби.",
      image_url: "https://images.unsplash.com/photo-1580274455191-1c62238fa333?w=400&h=400&fit=crop",
      in_stock: 1,
    },
    {
      name: "Всесезонна шина Goodyear Vector 4Seasons Gen-3 195/65 R15",
      category: "tires",
      price: 3450,
      description: "Універсальна всесезонна шина для європейських кліматичних умов. Сертифікована для використання взимку (символ 3PMSF). Оптимальний вибір для водіїв, які не хочуть міняти шини двічі на рік.",
      image_url: "https://images.unsplash.com/photo-1544624959-8762b3f1cea9?w=400&h=400&fit=crop",
      in_stock: 1,
    },
    {
      name: "Легкосплавний диск RIAL Milano 7x17 ET45 5x112",
      category: "wheels",
      price: 7200,
      description: "Стильний легкосплавний диск німецького виробництва. Сучасний дизайн Milano з алмазним шліфуванням. Підходить для Volkswagen, Audi, Skoda, Seat. Висока якість лакофарбового покриття.",
      image_url: "https://images.unsplash.com/photo-1559020156-185da6171ada?w=400&h=400&fit=crop",
      in_stock: 1,
    },
    {
      name: "Кований диск OZ Racing Superturismo LM 8x18 ET35 5x114.3",
      category: "wheels",
      price: 16200,
      description: "Легендарний італійський кований диск для спортивних автомобілів. Надзвичайно легкий та міцний. Багатоспицевий дизайн — візитівка OZ Racing. Ідеально для тюнінгу та трек-днів.",
      image_url: "https://images.unsplash.com/photo-1600712242805-5f78671b24da?w=400&h=400&fit=crop",
      in_stock: 1,
    },
    {
      name: "Моторна олива Castrol Edge 5W-30 LL 5л",
      category: "oils-fluids",
      price: 2150,
      description: "Повністю синтетична моторна олива з технологією Titanium Fluid Strength. Забезпечує максимальний захист двигуна в екстремальних умовах. Схвалено для BMW Longlife-04, MB 229.51, VW 504.00/507.00.",
      image_url: "https://images.unsplash.com/photo-1621932832978-505b3e2b8c4b?w=400&h=400&fit=crop",
      in_stock: 1,
    },
    {
      name: "Моторна олива Mobil 1 FS X2 5W-50 4л",
      category: "oils-fluids",
      price: 1850,
      description: "Високопродуктивна синтетична олива для спортивних та потужних двигунів. Стабільна в'язкість при високих температурах. Рекомендовано для Porsche, AMG, M-серії BMW.",
      image_url: "https://images.unsplash.com/photo-1631531985750-62590e33df92?w=400&h=400&fit=crop",
      in_stock: 0,
    },
    {
      name: "Відеореєстратор DDPAI Mola N3 Pro GPS",
      category: "car-electronics",
      price: 4200,
      description: "Компактний відеореєстратор з роздільною здатністю 2K QHD. Вбудований GPS, Wi-Fi, суперконденсатор замість акумулятора. Нічний режим зйомки Sony STARVIS. Датчик удару та паркувальний режим.",
      image_url: "https://images.unsplash.com/photo-1605743715261-e08e9a2d2d66?w=400&h=400&fit=crop",
      in_stock: 1,
    },
    {
      name: "Автомагнітола Pioneer MVH-S420BT",
      category: "car-electronics",
      price: 3900,
      description: "1-DIN автомагнітола з Bluetooth, USB, AUX. Підтримка Spotify, Pandora. Вбудований 4-канальний підсилювач MOSFET 50Wx4. RGB-підсвітка кнопок. Android-сумісність через Pioneer Smart Sync.",
      image_url: "https://images.unsplash.com/photo-1545438633-d85b73f1e38a?w=400&h=400&fit=crop",
      in_stock: 1,
    },
    {
      name: "Накладки на педалі Sparco Racing (алюміній)",
      category: "car-accessories",
      price: 850,
      description: "Спортивні накладки на педалі з алюмінію з гумовими вставками. Сумісні з більшістю автомобілів. Протиковзне покриття. Стильний дизайн Sparco. У комплекті 3 накладки (газ, гальмо, зчеплення).",
      image_url: "https://images.unsplash.com/photo-1594500234537-98dcf07c1d1f?w=400&h=400&fit=crop",
      in_stock: 1,
    },
    {
      name: "Килимки салону 3D Kagu (комплект) для Toyota Camry 2024",
      category: "car-accessories",
      price: 2400,
      description: "Тривимірні килимки з термопластичного еластомеру. Ідеально повторюють геометрію підлоги. Високий бортик захищає від пролитої рідини. Легко миються, не мають запаху. В комплекті 4 шт.",
      image_url: "https://images.unsplash.com/photo-1617850687711-529b0fdcece7?w=400&h=400&fit=crop",
      in_stock: 1,
    },
    {
      name: "Автошампунь Koch Chemie Gentle Snow Foam 1л",
      category: "car-care",
      price: 680,
      description: "Професійний pH-нейтральний автошампунь для пінного розпилення. Безпечний для воскових та керамічних покриттів. Створює густу стійку піну. Німецька якість Koch Chemie.",
      image_url: "https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=400&h=400&fit=crop",
      in_stock: 1,
    },
    {
      name: "Поліроль кузова Sonax Profiline Perfect Finish 250мл",
      category: "car-care",
      price: 520,
      description: "Фінішна поліроль для видалення голограм та дрібних подряпин. Професійна серія Sonax Profiline. Працює з ротаційними та ексцентриковими полірувальними машинками. Без силікону.",
      image_url: "https://images.unsplash.com/photo-1599452484577-1c7c3a5a536c?w=400&h=400&fit=crop",
      in_stock: 1,
    },
    {
      name: "Компресор автомобільний Xiaomi 70mai Midrive TP01",
      category: "car-accessories",
      price: 1100,
      description: "Портативний автомобільний компресор з цифровим дисплеєм. Живлення від прикурювача 12V. Автоматичне відключення при досягненні заданого тиску. Вбудований ліхтарик. Тиск до 7 бар.",
      image_url: "https://images.unsplash.com/photo-1631563013297-df7d4e53db44?w=400&h=400&fit=crop",
      in_stock: 1,
    },
    {
      name: "Омивач скла зимовий Sonax Anti-Frost -20°C 5л",
      category: "car-care",
      price: 320,
      description: "Зимовий концентрат омивача скла. Ефективно видаляє лід, іній та дорожню сіль. Захищає від повторного обмерзання до -20°C. Сумісний із системами фар. Приємний цитрусовий аромат.",
      image_url: "https://images.unsplash.com/photo-1610045033297-571c86a03a4f?w=400&h=400&fit=crop",
      in_stock: 1,
    },
  ];

  const stmt = db.prepare(
    "INSERT INTO products (name, category, price, description, image_url, in_stock) VALUES ($name, $category, $price, $description, $image_url, $in_stock)"
  );

  const insertMany = db.transaction(() => {
    for (const p of products) {
      stmt.run({
        $name: p.name,
        $category: p.category,
        $price: p.price,
        $description: p.description,
        $image_url: p.image_url,
        $in_stock: p.in_stock,
      });
    }
  });

  insertMany();
}

export interface Product {
  id: number;
  name: string;
  category: string;
  price: number;
  description: string;
  image_url: string;
  in_stock: number;
  created_at: string;
}

export function getAllProducts(opts?: {
  search?: string;
  category?: string;
  sort?: string;
}): Product[] {
  const database = getDb();
  let query = "SELECT * FROM products WHERE 1=1";
  const params: Record<string, string> = {};

  if (opts?.search) {
    query += " AND name LIKE $search";
    params.$search = `%${opts.search}%`;
  }
  if (opts?.category) {
    query += " AND category = $category";
    params.$category = opts.category;
  }

  if (opts?.sort === "price-asc") {
    query += " ORDER BY price ASC";
  } else if (opts?.sort === "price-desc") {
    query += " ORDER BY price DESC";
  } else if (opts?.sort === "name") {
    query += " ORDER BY name ASC";
  } else {
    query += " ORDER BY created_at DESC";
  }

  return database.prepare(query).all(params) as Product[];
}

export function getProductById(id: number): Product | null {
  const database = getDb();
  return (database.prepare("SELECT * FROM products WHERE id = $id").get({ $id: id }) as Product) ?? null;
}

export function createProduct(product: Omit<Product, "id" | "created_at">): Product {
  const database = getDb();
  const stmt = database.prepare(
    "INSERT INTO products (name, category, price, description, image_url, in_stock) VALUES ($name, $category, $price, $description, $image_url, $in_stock)"
  );
  stmt.run({
    $name: product.name,
    $category: product.category,
    $price: product.price,
    $description: product.description,
    $image_url: product.image_url,
    $in_stock: product.in_stock,
  });
  const id = database.prepare("SELECT last_insert_rowid() as id").get() as { id: number };
  return getProductById(id.id)!;
}

export function updateProduct(id: number, product: Partial<Omit<Product, "id" | "created_at">>): Product | null {
  const database = getDb();
  const existing = getProductById(id);
  if (!existing) return null;

  const fields: string[] = [];
  const params: Record<string, string | number> = { $id: id };

  if (product.name !== undefined) { fields.push("name = $name"); params.$name = product.name; }
  if (product.category !== undefined) { fields.push("category = $category"); params.$category = product.category; }
  if (product.price !== undefined) { fields.push("price = $price"); params.$price = product.price; }
  if (product.description !== undefined) { fields.push("description = $description"); params.$description = product.description; }
  if (product.image_url !== undefined) { fields.push("image_url = $image_url"); params.$image_url = product.image_url; }
  if (product.in_stock !== undefined) { fields.push("in_stock = $in_stock"); params.$in_stock = product.in_stock; }

  if (fields.length > 0) {
    database.prepare(`UPDATE products SET ${fields.join(", ")} WHERE id = $id`).run(params);
  }

  return getProductById(id);
}

export function deleteProduct(id: number): boolean {
  const database = getDb();
  const result = database.prepare("DELETE FROM products WHERE id = $id").run({ $id: id });
  return result.changes > 0;
}
