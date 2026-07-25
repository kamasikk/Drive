import { createFileRoute } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";

const getProduct = createServerFn({ method: "GET" }).handler(async (id: number) => {
  const { getProductById } = await import("~/db-sqlite");
  return getProductById(id);
});
const editProduct = createServerFn({ method: "POST" }).handler(async ({ id, data }: { id: number; data: Record<string, unknown> }) => {
  const { updateProduct } = await import("~/db-sqlite");
  return updateProduct(id, {
    name: data.name !== undefined ? String(data.name) : undefined,
    category: data.category !== undefined ? String(data.category) : undefined,
    price: data.price !== undefined ? Number(data.price) : undefined,
    description: data.description !== undefined ? String(data.description) : undefined,
    image_url: data.image_url !== undefined ? String(data.image_url) : undefined,
    in_stock: data.in_stock !== undefined ? Number(data.in_stock) : undefined,
  });
});
const removeProduct = createServerFn({ method: "POST" }).handler(async (id: number) => {
  const { deleteProduct } = await import("~/db-sqlite");
  return deleteProduct(id);
});

export const Route = createFileRoute("/api/products/$id")({
  GET: async ({ params }) => {
    const id = Number(params.id);
    if (isNaN(id)) return new Response(JSON.stringify({ error: "Invalid id" }), { status: 400, headers: { "Content-Type": "application/json" } });
    const product = await getProduct(id);
    if (!product) return new Response(JSON.stringify({ error: "Not found" }), { status: 404, headers: { "Content-Type": "application/json" } });
    return new Response(JSON.stringify(product), { headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" } });
  },
  PUT: async ({ request, params }) => {
    const id = Number(params.id);
    if (isNaN(id)) return new Response(JSON.stringify({ error: "Invalid id" }), { status: 400, headers: { "Content-Type": "application/json" } });
    const body = await request.json() as Record<string, unknown>;
    const updated = await editProduct({ id, data: body });
    if (!updated) return new Response(JSON.stringify({ error: "Not found" }), { status: 404, headers: { "Content-Type": "application/json" } });
    return new Response(JSON.stringify(updated), { headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" } });
  },
  DELETE: async ({ params }) => {
    const id = Number(params.id);
    if (isNaN(id)) return new Response(JSON.stringify({ error: "Invalid id" }), { status: 400, headers: { "Content-Type": "application/json" } });
    const deleted = await removeProduct(id);
    if (!deleted) return new Response(JSON.stringify({ error: "Not found" }), { status: 404, headers: { "Content-Type": "application/json" } });
    return new Response(JSON.stringify({ success: true }), { headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" } });
  },
});
