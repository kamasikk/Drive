import { createFileRoute, Link } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { ProductCard } from "~/components/ProductCard";
import { useState, useMemo, useCallback, useEffect, useRef } from "react";

const getProducts = createServerFn({ method: "GET" }).handler(async () => {
  const { getAllProducts } = await import("~/db-sqlite");
  return getAllProducts();
});

export const Route = createFileRoute("/")({
  loader: () => getProducts(),
  component: CatalogPage,
});

const CATEGORIES: { value: string; label: string }[] = [
  { value: "", label: "Всі" },
  { value: "tires", label: "Шини" },
  { value: "wheels", label: "Диски" },
  { value: "oils-fluids", label: "Оливи" },
  { value: "car-electronics", label: "Електроніка" },
  { value: "car-accessories", label: "Аксесуари" },
  { value: "car-care", label: "Догляд" },
];

const SORT_OPTIONS = [
  { value: "default", label: "За замовчуванням" },
  { value: "price-asc", label: "Ціна: низька → висока" },
  { value: "price-desc", label: "Ціна: висока → низька" },
  { value: "name", label: "За назвою" },
];

function fuzzyMatch(text: string, query: string): boolean {
  const t = text.toLowerCase();
  const q = query.toLowerCase();
  if (t.includes(q)) return true;
  let qi = 0;
  for (let i = 0; i < t.length && qi < q.length; i++) {
    if (t[i] === q[qi]) qi++;
  }
  return qi === q.length;
}

function CatalogPage() {
  const products = Route.useLoaderData();
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [sort, setSort] = useState("default");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [highlightIndex, setHighlightIndex] = useState(-1);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);

  const filtered = useMemo(() => {
    let result = [...products];
    if (selectedCategory) {
      result = result.filter((p) => p.category === selectedCategory);
    }
    if (search.trim()) {
      result = result.filter((p) => fuzzyMatch(p.name, search.trim()));
    }
    if (sort === "price-asc") {
      result.sort((a, b) => a.price - b.price);
    } else if (sort === "price-desc") {
      result.sort((a, b) => b.price - a.price);
    } else if (sort === "name") {
      result.sort((a, b) => a.name.localeCompare(b.name, "uk"));
    }
    return result;
  }, [products, selectedCategory, search, sort]);

  const suggestions = useMemo(() => {
    if (search.trim().length < 3) return [];
    return products
      .filter((p) => fuzzyMatch(p.name, search.trim()))
      .slice(0, 6);
  }, [products, search]);

  const handleSearchSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    setShowSuggestions(false);
  }, []);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        suggestionsRef.current &&
        !suggestionsRef.current.contains(e.target as Node) &&
        searchInputRef.current &&
        !searchInputRef.current.contains(e.target as Node)
      ) {
        setShowSuggestions(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!showSuggestions || suggestions.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlightIndex((prev) => (prev < suggestions.length - 1 ? prev + 1 : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlightIndex((prev) => (prev > 0 ? prev - 1 : suggestions.length - 1));
    } else if (e.key === "Enter" && highlightIndex >= 0) {
      e.preventDefault();
      const p = suggestions[highlightIndex];
      window.location.href = `/product/${p.id}`;
    } else if (e.key === "Escape") {
      setShowSuggestions(false);
    }
  };

  return (
    <div className="min-h-dvh">
      {/* Hero */}
      <div className="relative bg-gradient-to-b from-gray-900 to-gray-950 border-b border-gray-800">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=1600&q=80')] bg-cover bg-center opacity-10" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white mb-4">
            <span className="text-red-500">Drive</span>Market
          </h1>
          <p className="text-lg sm:text-xl text-gray-400 max-w-xl mb-8">
            Все для вашого автомобіля — шини, диски, оливи, автохімія, електроніка та аксесуари з доставкою по Україні
          </p>

          {/* Search */}
          <form onSubmit={handleSearchSubmit} className="relative max-w-lg">
            <div className="relative">
              <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
              </svg>
              <input
                ref={searchInputRef}
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setShowSuggestions(e.target.value.trim().length >= 3);
                  setHighlightIndex(-1);
                }}
                onFocus={() => {
                  if (search.trim().length >= 3) setShowSuggestions(true);
                }}
                onKeyDown={handleKeyDown}
                placeholder="Пошук товарів... (наприклад: шина Continental)"
                className="w-full pl-12 pr-4 py-3.5 bg-gray-800 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 transition-colors"
              />
            </div>

            {/* Autocomplete dropdown */}
            {showSuggestions && suggestions.length > 0 && (
              <div
                ref={suggestionsRef}
                className="absolute z-40 mt-2 w-full bg-gray-800 border border-gray-700 rounded-xl shadow-2xl overflow-hidden"
              >
                {suggestions.map((p, i) => (
                  <Link
                    key={p.id}
                    to="/product/$id"
                    params={{ id: String(p.id) }}
                    onClick={() => { setShowSuggestions(false); setSearch(""); }}
                    className={`flex items-center gap-3 px-4 py-3 hover:bg-gray-700 transition-colors cursor-pointer ${
                      i === highlightIndex ? "bg-gray-700" : ""
                    }`}
                  >
                    <img src={p.image_url} alt="" className="w-10 h-10 rounded-lg object-cover flex-shrink-0" />
                    <div className="min-w-0">
                      <p className="text-sm text-white truncate">{p.name}</p>
                      <p className="text-xs text-red-400 font-medium">{p.price.toLocaleString("uk-UA")} ₴</p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </form>
        </div>
      </div>

      {/* Filters + Catalog */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Category chips */}
        <div className="flex flex-wrap gap-2 mb-6">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.value}
              onClick={() => setSelectedCategory(cat.value)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all cursor-pointer ${
                selectedCategory === cat.value
                  ? "bg-red-600 text-white"
                  : "bg-gray-800 text-gray-300 hover:bg-gray-700 border border-gray-700"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Sort + count */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
          <p className="text-gray-400 text-sm">
            Знайдено <span className="text-white font-semibold">{filtered.length}</span> товарів
          </p>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-sm text-gray-300 focus:outline-none focus:border-red-500 cursor-pointer"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>

        {/* Product grid */}
        {filtered.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filtered.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <svg className="w-16 h-16 text-gray-700 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
            </svg>
            <p className="text-gray-500 text-lg">Нічого не знайдено</p>
            <p className="text-gray-600 text-sm mt-1">Спробуйте змінити запит або фільтри</p>
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="border-t border-gray-800 py-8 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-gray-600 text-sm">
          &copy; {new Date().getFullYear()} DriveMarket — автотовари з доставкою по Україні
        </div>
      </footer>
    </div>
  );
}
