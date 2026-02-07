import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const POST = async (request: Request) => {
  const formData = await request.formData();
  const action = formData.get("action");
  const supabase = createClient();

  if (action === "delete") {
    const id = String(formData.get("id"));
    const { error } = await supabase.from("products").delete().eq("id", id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.redirect(new URL("/admin/products", request.url));
  }

  const name = String(formData.get("name"));
  const slug = String(formData.get("slug"));
  const description = String(formData.get("description"));
  const price = Number(formData.get("price"));
  const stock = Number(formData.get("stock"));
  const imageUrl = String(formData.get("imageUrl") || "");
  const categoryId = String(formData.get("categoryId"));

  const { error } = await supabase.from("products").insert({
    name,
    slug,
    description,
    price,
    stock,
    image_url: imageUrl || null,
    category_id: categoryId
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.redirect(new URL("/admin/products", request.url));
};
