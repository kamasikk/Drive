import { createFileRoute, Link } from "@tanstack/react-router";
import { useCart } from "~/components/CartContext";

export const Route = createFileRoute("/cart")({
  component: CartPage,
});

function CartPage() {
  const { items, removeItem, updateQuantity, totalPrice, totalItems } = useCart();

  if (items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center">
          <svg className="w-20 h-20 text-gray-700 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 0 0 3 3h4.5a3 3 0 0 0 3-3H7.5ZM8.625 17.25a1.125 1.125 0 1 0 0 2.25 1.125 1.125 0 0 0 0-2.25ZM17.625 17.25a1.125 1.125 0 1 0 0 2.25 1.125 1.125 0 0 0 0-2.25Z" />
          </svg>
          <h2 className="text-2xl font-bold text-white mb-2">Кошик порожній</h2>
          <p className="text-gray-400 mb-6">Додайте товари з каталогу</p>
          <Link to="/" className="inline-block px-6 py-3 bg-red-600 hover:bg-red-500 text-white font-medium rounded-xl transition-colors">
            До каталогу
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl sm:text-3xl font-bold text-white mb-8">Кошик</h1>

      <div className="space-y-4">
        {items.map((item) => (
          <div key={item.productId} className="flex items-center gap-4 bg-gray-900 rounded-xl p-4 border border-gray-800">
            <Link to="/product/$id" params={{ id: String(item.productId) }} className="flex-shrink-0">
              <img
                src={item.image_url}
                alt={item.name}
                className="w-20 h-20 sm:w-24 sm:h-24 rounded-lg object-cover"
              />
            </Link>

            <div className="flex-1 min-w-0">
              <Link
                to="/product/$id"
                params={{ id: String(item.productId) }}
                className="text-white font-medium text-sm sm:text-base hover:text-red-400 transition-colors line-clamp-2"
              >
                {item.name}
              </Link>
              <p className="text-red-400 font-bold mt-1">{item.price.toLocaleString("uk-UA")} ₴</p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                className="w-8 h-8 bg-gray-800 hover:bg-gray-700 text-white rounded-lg flex items-center justify-center font-bold transition-colors cursor-pointer border border-gray-700"
              >
                −
              </button>
              <span className="w-8 text-center text-white font-bold">{item.quantity}</span>
              <button
                onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                className="w-8 h-8 bg-gray-800 hover:bg-gray-700 text-white rounded-lg flex items-center justify-center font-bold transition-colors cursor-pointer border border-gray-700"
              >
                +
              </button>
            </div>

            <div className="text-right flex-shrink-0">
              <p className="text-white font-bold text-sm sm:text-base">
                {(item.price * item.quantity).toLocaleString("uk-UA")} ₴
              </p>
              <button
                onClick={() => removeItem(item.productId)}
                className="text-gray-500 hover:text-red-400 text-xs mt-1 transition-colors cursor-pointer"
              >
                Видалити
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Total */}
      <div className="mt-8 bg-gray-900 rounded-xl p-6 border border-gray-800">
        <div className="flex items-center justify-between mb-4">
          <span className="text-gray-400">Товарів: {totalItems} шт.</span>
          <span className="text-2xl font-extrabold text-white">{totalPrice.toLocaleString("uk-UA")} ₴</span>
        </div>
        <button className="w-full py-3 bg-red-600 hover:bg-red-500 text-white font-bold rounded-xl transition-colors cursor-pointer">
          Оформити замовлення
        </button>
      </div>
    </div>
  );
}
