import { Link } from "@tanstack/react-router";
import { useCart } from "~/components/CartContext";
import { useState } from "react";

export function Navbar() {
  const { totalItems } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-50 bg-gray-950 border-b border-red-600/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2 text-white hover:text-red-400 transition-colors">
            <svg className="w-8 h-8 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
            <span className="text-xl font-bold tracking-tight">
              <span className="text-white">Drive</span>
              <span className="text-red-500">Market</span>
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-6">
            <Link to="/" className="text-gray-300 hover:text-white transition-colors text-sm font-medium" activeProps={{ className: "text-red-400" }}>
              Каталог
            </Link>
            <Link to="/admin" className="text-gray-300 hover:text-white transition-colors text-sm font-medium" activeProps={{ className: "text-red-400" }}>
              Адмін
            </Link>
            <Link to="/cart" className="relative text-gray-300 hover:text-white transition-colors">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 0 0 3 3h4.5a3 3 0 0 0 3-3H7.5ZM8.625 17.25a1.125 1.125 0 1 0 0 2.25 1.125 1.125 0 0 0 0-2.25ZM17.625 17.25a1.125 1.125 0 1 0 0 2.25 1.125 1.125 0 0 0 0-2.25Z" />
              </svg>
              {totalItems > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                  {totalItems}
                </span>
              )}
            </Link>
          </div>

          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden text-gray-300 hover:text-white"
            aria-label="Toggle menu"
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              {mobileOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden bg-gray-900 border-t border-gray-800">
          <div className="px-4 py-3 space-y-2">
            <Link to="/" className="block text-gray-300 hover:text-white py-2" onClick={() => setMobileOpen(false)}>
              Каталог
            </Link>
            <Link to="/cart" className="block text-gray-300 hover:text-white py-2" onClick={() => setMobileOpen(false)}>
              Кошик {totalItems > 0 && `(${totalItems})`}
            </Link>
            <Link to="/admin" className="block text-gray-300 hover:text-white py-2" onClick={() => setMobileOpen(false)}>
              Адмін-панель
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
}
