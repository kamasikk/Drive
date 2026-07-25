import { createFileRoute } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";

const getProductsList = createServerFn({ method: "GET" }).handler(async (opts?: { search?: string; category?: string; sort?: string }) => {
  const { getAllProducts } = await import("~/db-sqlite");
  return getAllProducts(opts);
});

const addProduct = createServerFn({ method: "POST" }).handler(async (data: { name: string; category: string; price: number; description: string; image_url: string; in_stock: number }) => {
  const { createProduct } = await import("~/db-sqlite");
  return createProduct(data);
});

export const Route = createFileRoute("/api/products/")({
  GET: async ({ request }) => {
    const url = new URL(request.url);
    const search = url.searchParams.get("search") ?? undefined;
    const category = url.searchParams.get("category") ?? undefined;
    const sort = url.searchParams.get("sort") ?? undefined;
    const products = await getProductsList({ search, category, sort });
    return new Response(JSON.stringify(products), {
      headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" },
    });
  },
  POST: async ({ request }) => {
    const body = await request.json() as { name: string; category: string; price: number; description: string; image_url: string; in_stock: number };
    const product = await addProduct(body);
    return new Response(JSON.stringify(product), {
      status: 201,
      headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" },
    });
  },
});
