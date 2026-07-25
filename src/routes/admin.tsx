import { createFileRoute, Link } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { useState } from "react";

interface Product {
  id: number;
  name: string;
  category: string;
  price: number;
  description: string;
  image_url: string;
  in_stock: number;
  created_at: string;
}

const getProducts = createServerFn({ method: "GET" }).handler(async () => {
  const { getAllProducts } = await import("~/db-sqlite");
  return getAllProducts();
});

const addProduct = createServerFn({ method: "POST" })
  .handler(async (data: Omit<Product, "id" | "created_at">) => {
    const { createProduct } = await import("~/db-sqlite");
    return createProduct(data);
  });

const editProduct = createServerFn({ method: "POST" })
  .handler(async ({ id, data }: { id: number; data: Partial<Omit<Product, "id" | "created_at">> }) => {
    const { updateProduct } = await import("~/db-sqlite");
    return updateProduct(id, data);
  });

const removeProduct = createServerFn({ method: "POST" })
  .handler(async (id: number) => {
    const { deleteProduct } = await import("~/db-sqlite");
    return deleteProduct(id);
  });

export const Route = createFileRoute("/admin")({
  loader: () => getProducts(),
  component: AdminPage,
});

const CATEGORIES = [
  { value: "tires", label: "Шини" },
  { value: "wheels", label: "Диски" },
  { value: "oils-fluids", label: "Оливи та рідини" },
  { value: "car-electronics", label: "Автоелектроніка" },
  { value: "car-accessories", label: "Аксесуари" },
  { value: "car-care", label: "Догляд за авто" },
];

const CATEGORY_LABELS: Record<string, string> = Object.fromEntries(
  CATEGORIES.map((c) => [c.value, c.label])
);

const emptyForm = {
  name: "",
  category: "tires",
  price: "",
  description: "",
  image_url: "",
  in_stock: "1",
};

function AdminPage() {
  const loaderData = Route.useLoaderData() as Product[];
  const [products, setProducts] = useState(loaderData);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [showAdd, setShowAdd] = useState(false);
  const [message, setMessage] = useState("");

  const showMsg = (msg: string) => {
    setMessage(msg);
    setTimeout(() => setMessage(""), 3000);
  };

  const refresh = async () => {
    const p = await getProducts();
    setProducts(p);
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowAdd(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const data = {
      name: form.name,
      category: form.category,
      price: Number(form.price),
      description: form.description,
      image_url: form.image_url,
      in_stock: Number(form.in_stock),
    };

    if (editingId) {
      await editProduct({ id: editingId, data });
      showMsg("Товар оновлено!");
    } else {
      await addProduct(data);
      showMsg("Товар додано!");
    }
    resetForm();
    await refresh();
  };

  const handleEdit = (p: Product) => {
    setEditingId(p.id);
    setForm({
      name: p.name,
      category: p.category,
      price: String(p.price),
      description: p.description,
      image_url: p.image_url,
      in_stock: String(p.in_stock),
    });
    setShowAdd(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Видалити цей товар?")) return;
    await removeProduct(id);
    showMsg("Товар видалено!");
    await refresh();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">Адмін-панель</h1>
          <p className="text-gray-400 text-sm mt-1">Керування товарами</p>
        </div>
        <div className="flex items-center gap-4">
          <Link to="/" className="text-gray-400 hover:text-white text-sm transition-colors">
            ← Каталог
          </Link>
          <button
            onClick={() => { resetForm(); setShowAdd(!showAdd); }}
            className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white font-medium rounded-lg transition-colors cursor-pointer text-sm"
          >
            {showAdd ? "Скасувати" : "+ Додати товар"}
          </button>
        </div>
      </div>

      {message && (
        <div className="mb-6 px-4 py-3 bg-green-900/50 border border-green-700 text-green-300 rounded-lg text-sm">
          {message}
        </div>
      )}

      {/* Add/Edit form */}
      {showAdd && (
        <form onSubmit={handleSubmit} className="bg-gray-900 rounded-xl p-6 border border-gray-800 mb-8">
          <h2 className="text-lg font-bold text-white mb-4">
            {editingId ? "Редагувати товар" : "Новий товар"}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-sm text-gray-400 mb-1">Назва</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-red-500"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Категорія</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-red-500 cursor-pointer"
              >
                {CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>{c.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Ціна (₴)</label>
              <input
                required
                type="number"
                min="0"
                step="0.01"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                className="w-full px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-red-500"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">URL зображення</label>
              <input
                value={form.image_url}
                onChange={(e) => setForm({ ...form, image_url: e.target.value })}
                className="w-full px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-red-500"
                placeholder="https://..."
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">В наявності</label>
              <select
                value={form.in_stock}
                onChange={(e) => setForm({ ...form, in_stock: e.target.value })}
                className="w-full px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-red-500 cursor-pointer"
              >
                <option value="1">Так</option>
                <option value="0">Ні</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm text-gray-400 mb-1">Опис</label>
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-red-500 resize-y"
              />
            </div>
          </div>
          <button
            type="submit"
            className="mt-4 px-6 py-2.5 bg-red-600 hover:bg-red-500 text-white font-medium rounded-lg transition-colors cursor-pointer"
          >
            {editingId ? "Зберегти зміни" : "Додати товар"}
          </button>
        </form>
      )}

      {/* Products table */}
      <div className="bg-gray-900 rounded-xl border border-gray-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-800">
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">ID</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Назва</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Категорія</th>
                <th className="text-right px-4 py-3 text-xs font-medium text-gray-500 uppercase">Ціна</th>
                <th className="text-center px-4 py-3 text-xs font-medium text-gray-500 uppercase">Наявність</th>
                <th className="text-right px-4 py-3 text-xs font-medium text-gray-500 uppercase">Дії</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id} className="border-b border-gray-800/50 hover:bg-gray-800/50 transition-colors">
                  <td className="px-4 py-3 text-sm text-gray-500">#{p.id}</td>
                  <td className="px-4 py-3 text-sm text-white max-w-xs truncate">{p.name}</td>
                  <td className="px-4 py-3 text-sm text-gray-400">
                    {CATEGORY_LABELS[p.category] ?? p.category}
                  </td>
                  <td className="px-4 py-3 text-sm text-white text-right font-medium">
                    {p.price.toLocaleString("uk-UA")} ₴
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className={`inline-block w-2 h-2 rounded-full ${p.in_stock ? "bg-green-400" : "bg-red-400"}`} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => handleEdit(p)}
                        className="px-3 py-1.5 bg-blue-600/20 text-blue-400 hover:bg-blue-600/40 rounded text-xs font-medium transition-colors cursor-pointer"
                      >
                        Ред.
                      </button>
                      <button
                        onClick={() => handleDelete(p.id)}
                        className="px-3 py-1.5 bg-red-600/20 text-red-400 hover:bg-red-600/40 rounded text-xs font-medium transition-colors cursor-pointer"
                      >
                        Вид.
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {products.length === 0 && (
          <p className="text-center text-gray-500 py-12">Немає товарів</p>
        )}
      </div>
    </div>
  );
}
