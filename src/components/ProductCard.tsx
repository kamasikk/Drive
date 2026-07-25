import { Link } from "@tanstack/react-router";
import { useCart } from "~/components/CartContext";

interface ProductCardProps {
  product: {
    id: number;
    name: string;
    category: string;
    price: number;
    image_url: string;
    in_stock: number;
    description?: string;
  };
}

const CATEGORY_LABELS: Record<string, string> = {
  tires: "Шини",
  wheels: "Диски",
  "oils-fluids": "Оливи та рідини",
  "car-electronics": "Автоелектроніка",
  "car-accessories": "Аксесуари",
  "car-care": "Догляд за авто",
};

const CATEGORY_COLORS: Record<string, string> = {
  tires: "bg-blue-900/50 text-blue-300 border-blue-700",
  wheels: "bg-purple-900/50 text-purple-300 border-purple-700",
  "oils-fluids": "bg-amber-900/50 text-amber-300 border-amber-700",
  "car-electronics": "bg-cyan-900/50 text-cyan-300 border-cyan-700",
  "car-accessories": "bg-green-900/50 text-green-300 border-green-700",
  "car-care": "bg-pink-900/50 text-pink-300 border-pink-700",
};

export function ProductCard({ product }: ProductCardProps) {
  const { addItem } = useCart();

  return (
    <div className="group bg-gray-900 rounded-xl border border-gray-800 overflow-hidden hover:border-red-500/50 transition-all duration-300 hover:shadow-lg hover:shadow-red-500/5 flex flex-col">
      <Link to="/product/$id" params={{ id: String(product.id) }} className="block relative overflow-hidden aspect-square">
        <img
          src={product.image_url}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        {!product.in_stock && (
          <div className="absolute top-3 right-3 bg-red-600 text-white text-xs font-bold px-2 py-1 rounded">
            Немає в наявності
          </div>
        )}
        <span
          className={`absolute top-3 left-3 text-xs font-semibold px-2 py-1 rounded border ${CATEGORY_COLORS[product.category] ?? "bg-gray-800 text-gray-300 border-gray-700"}`}
        >
          {CATEGORY_LABELS[product.category] ?? product.category}
        </span>
      </Link>

      <div className="p-4 flex flex-col flex-1">
        <Link to="/product/$id" params={{ id: String(product.id) }} className="text-white font-medium text-sm line-clamp-2 hover:text-red-400 transition-colors mb-2 flex-1">
          {product.name}
        </Link>

        <div className="flex items-center justify-between mt-2">
          <span className="text-xl font-bold text-white">
            {product.price.toLocaleString("uk-UA")} ₴
          </span>
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              if (product.in_stock) {
                addItem({ id: product.id, name: product.name, price: product.price, image_url: product.image_url });
              }
            }}
            disabled={!product.in_stock}
            className="px-3 py-1.5 bg-red-600 hover:bg-red-500 disabled:bg-gray-700 disabled:text-gray-500 text-white text-sm font-medium rounded-lg transition-colors cursor-pointer disabled:cursor-not-allowed"
          >
            У кошик
          </button>
        </div>
      </div>
    </div>
  );
}
