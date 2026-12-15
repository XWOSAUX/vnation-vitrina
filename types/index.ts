export type Variant = {
  id: string
  name: string
  price: number
  in_stock: boolean
}

export type Product = {
  id: string
  name: string
  type: string
  brand: string
  image_url: string
  description: string
  variants: Variant[]
}

// НОВОЕ
export type CartItem = {
  productId: string
  productName: string
  productType: string
  variantId: string
  variantName: string
  price: number
  quantity: number
}