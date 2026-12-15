import { supabase } from "@/lib/supabase"
import { ShopLayout } from "@/components/ShopLayout"
import { Product } from "@/types"

export const dynamic = "force-dynamic"

async function getProducts(): Promise<Product[]> {
  const { data, error } = await supabase
    .from("products")
    .select("*, variants(*)")
    .order("created_at", { ascending: false })

  if (error) {
    console.error("Error loading products:", JSON.stringify(error, null, 2))
    return []
  }

  return data as Product[]
}

export default async function Home() {
  const products = await getProducts()
  return <ShopLayout products={products} />
}