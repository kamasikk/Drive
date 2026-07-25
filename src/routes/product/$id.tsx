import { createFileRoute, Link } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { useCart } from "~/components/CartContext";
import { useState } from "react";

const getProduct = createServerFn({ method: "GET" })
  .handler(async (id: number) => {
    const { getProductById } = await import("~/db-sqlite");
    return getProductById(id);
  });

export const Route = createFileRoute("/product/$id")({
  loader: ({ params }) => getProduct(Number(params.id)),
  component: ProductDetailPage,
  notFoundComponent: () => (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-white mb-2">Товар не знайдено</h2>
        <Link to="/" className="text-red-400 hover:text-red-300 underline">Назад до каталогу</Link>
      </div>
    </div>
  ),
});

const CATEGORY_LABELS: Record<string, string> = {
  tires: "Шини",
  wheels: "Диски",
  "oils-fluids": "Оливи та рідини",
  "car-electronics": "Автоелектроніка",
  "car-accessories": "Аксесуари",
  "car-care": "Догляд за авто",
};

function ProductDetailPage() {
  const product = Route.useLoaderData();
  const { addItem, items, updateQuantity } = useCart();
  const [added, setAdded] = useState(false);

  if (!product) {
    return null;
  }

  const cartItem = items.find((i) => i.productId === product.id);
  const quantity = cartItem?.quantity ?? 0;

  const handleAdd = () => {
    addItem({ id: product.id, name: product.name, price: product.price, image_url: product.image_url });
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <nav className="mb-6 text-sm text-gray-500">
        <Link to="/" className="hover:text-red-400 transition-colors">Каталог</Link>
        <span className="mx-2">/</span>
        <span className="text-gray-400">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
        <div className="relative aspect-square rounded-2xl overflow-hidden bg-gray-900 border border-gray-800">
          <img
            src={product.image_url}
            alt={product.name}
            className="w-full h-full object-cover"
          />
          {!product.in_stock && (
            <div className="absolute top-4 right-4 bg-red-600 text-white text-sm font-bold px-3 py-1.5 rounded-lg">
              Немає в наявності
            </div>
          )}
        </div>

        <div className="flex flex-col">
          <span className="inline-block bg-red-600/20 text-red-400 text-xs font-semibold px-3 py-1 rounded-full mb-3 w-fit">
            {CATEGORY_LABELS[product.category] ?? product.category}
          </span>

          <h1 className="text-2xl sm:text-3xl font-bold text-white mb-4">{product.name}</h1>

          <p className="text-4xl font-extrabold text-red-400 mb-6">
            {product.price.toLocaleString("uk-UA")} ₴
          </p>

          <div className="bg-gray-900 rounded-xl p-5 border border-gray-800 mb-6">
            <p className="text-gray-400 leading-relaxed">{product.description}</p>
          </div>

          <div className="flex items-center gap-3 text-sm mb-6">
            <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium ${
              product.in_stock ? "bg-green-900/40 text-green-400" : "bg-red-900/40 text-red-400"
            }`}>
              <span className={`w-2 h-2 rounded-full ${product.in_stock ? "bg-green-400" : "bg-red-400"}`} />
              {product.in_stock ? "В наявності" : "Немає в наявності"}
            </span>
          </div>

          <div className="flex items-center gap-3 mt-auto">
            {quantity > 0 ? (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => updateQuantity(product.id, quantity - 1)}
                  className="w-10 h-10 bg-gray-800 hover:bg-gray-700 text-white rounded-lg flex items-center justify-center text-lg font-bold transition-colors cursor-pointer border border-gray-700"
                >
                  −
                </button>
                <span className="w-12 text-center text-white font-bold text-lg">{quantity}</span>
                <button
                  onClick={() => updateQuantity(product.id, quantity + 1)}
                  className="w-10 h-10 bg-gray-800 hover:bg-gray-700 text-white rounded-lg flex items-center justify-center text-lg font-bold transition-colors cursor-pointer border border-gray-700"
                >
                  +
                </button>
              </div>
            ) : (
              <button
                onClick={handleAdd}
                disabled={!product.in_stock}
                className={`px-8 py-3 rounded-xl font-bold text-base transition-all cursor-pointer ${
                  added
                    ? "bg-green-600 text-white"
                    : "bg-red-600 hover:bg-red-500 text-white disabled:bg-gray-700 disabled:text-gray-500 disabled:cursor-not-allowed"
                }`}
              >
                {added ? "✓ Додано!" : "Додати в кошик"}
              </button>
            )}
            <Link to="/cart" className="px-6 py-3 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-xl font-medium text-sm transition-colors border border-gray-700">
              В кошик →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
