import type { Database } from "@/types/supabase";
import { createClient } from "@/lib/supabase/server";

export type Product = Database["public"]["Tables"]["products"]["Row"];
export type Category = Database["public"]["Tables"]["categories"]["Row"];
export type ProductWithCategory = Product & {
  categories: Pick<Category, "name" | "slug"> | null;
};

export const getProducts = async (categorySlug?: string) => {
  const supabase = createClient();
  let query = supabase
    .from("products")
    .select("*, categories(name, slug)")
    .order("created_at", { ascending: false });

  if (categorySlug) {
    query = query.eq("categories.slug", categorySlug);
  }

  const { data, error } = await query;

  if (error) {
    throw new Error(error.message);
  }

  return data as ProductWithCategory[];
};

export const getProductBySlug = async (slug: string) => {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("products")
    .select("*, categories(name, slug)")
    .eq("slug", slug)
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data as ProductWithCategory;
};

export const getCategories = async () => {
  const supabase = createClient();
  const { data, error } = await supabase.from("categories").select("*").order("name");

  if (error) {
    throw new Error(error.message);
  }

  return data as Category[];
};
