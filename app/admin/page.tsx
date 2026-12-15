"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { supabase } from "@/lib/supabase"
import { Product } from "@/types"
import { useToast } from "@/hooks/useToast"

export default function AdminPage() {
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState<any>(null)
  const [products, setProducts] = useState<Product[]>([])
  const [showAddForm, setShowAddForm] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [search, setSearch] = useState("")
  const [selectedType, setSelectedType] = useState<string | null>(null)
  const router = useRouter()

  const types = Array.from(new Set(products.map(p => p.type)))

  const filteredProducts = products.filter(p => {
    if (selectedType && p.type !== selectedType) return false
    if (search && !p.name.toLowerCase().includes(search.toLowerCase())) return false
    return true
  })

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) {
        router.push("/admin/login")
      } else {
        setUser(user)
        setLoading(false)
        loadProducts()
      }
    })
  }, [router])

  const loadProducts = async () => {
    const { data, error } = await supabase
      .from("products")
      .select("*, variants(*)")
      .order("created_at", { ascending: false })

    if (error) {
      console.error("Error loading products:", error)
      return
    }

    setProducts(data as Product[])
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push("/admin/login")
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0a0a0f]">
        <p className="text-gray-500">Загрузка...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white">
      <header className="border-b border-[#1f1f2e] p-4">
        <div className="container mx-auto flex flex-wrap justify-between items-center gap-2">
          <h1 className="text-2xl font-bold">Админка</h1>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-400 font-mono min-w-0 truncate max-w-[180px]">{user?.email}</span>
            <button
              onClick={handleLogout}
              className="px-4 py-2 border border-red-500/50 text-red-400 rounded hover:bg-red-500/10 transition-colors"
            >
              Выйти
            </button>
          </div>
        </div>
      </header>

      <div className="container mx-auto p-4">
        <div className="flex flex-wrap justify-between items-center gap-2 mb-8">
          <h2 className="text-xl font-bold">Товары ({products.length})</h2>
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="px-4 py-2 bg-[#00ff88] text-black font-bold rounded hover:bg-[#00ff88]/90 transition-colors"
          >
            {showAddForm ? "Отмена" : "+ Добавить товар"}
          </button>
        </div>
        <div className="mb-6 space-y-4">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Поиск по названию..."
            className="w-full bg-[#12121a] border border-[#1f1f2e] rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-[#00ff88]/50 font-mono"
          />
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setSelectedType(null)}
              className={`px-3 py-1 rounded border text-sm transition-colors ${
                !selectedType
                  ? "bg-[#00ff88]/10 border-[#00ff88]/50 text-[#00ff88]"
                  : "border-[#1f1f2e] text-gray-400 hover:border-[#00ff88]/30"
              }`}
            >
              Все ({products.length})
            </button>
            {types.map((t) => {
              const count = products.filter(p => p.type === t).length
              return (
                <button
                  key={t}
                  onClick={() => setSelectedType(t)}
                  className={`px-3 py-1 rounded border text-sm transition-colors ${
                    selectedType === t
                      ? "bg-[#00ff88]/10 border-[#00ff88]/50 text-[#00ff88]"
                      : "border-[#1f1f2e] text-gray-400 hover:border-[#00ff88]/30"
                  }`}
                >
                  {t} ({count})
                </button>
              )
            })}
          </div>
        </div>

        {showAddForm && (
          <AddProductForm 
            onAdded={() => {
              setShowAddForm(false)
              loadProducts()
            }} 
          />
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.map((product, index) => (
            <ProductCard 
              key={product.id} 
              product={product}
              onEdit={() => setEditingProduct(product)}
              onDeleted={loadProducts}
              index={index}
            />
          ))}
        </div>
      </div>

    {editingProduct && (
      <EditProductModal
        product={editingProduct}
        onClose={() => setEditingProduct(null)}
        onUpdated={() => {
          setEditingProduct(null)
          loadProducts()
        }}
        onVariantUpdated={loadProducts}
      />
    )}
    </div>
  )
}

function AddProductForm({ onAdded }: { onAdded: () => void }) {
  const toast = useToast()
  const [name, setName] = useState("")
  const [type, setType] = useState("")
  const [brand, setBrand] = useState("")
  const [imageUrl, setImageUrl] = useState("")
  const [description, setDescription] = useState("")
  const [price, setPrice] = useState("")
  const [variantsText, setVariantsText] = useState("")
  const [loading, setLoading] = useState(false)
  
  const [file, setFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (selectedFile) {
      setFile(selectedFile)
    }
  }

  const uploadFile = async (): Promise<string | null> => {
    if (!file) return null

    setUploading(true)

    const fileExt = file.name.split(".").pop()
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`

    const { data, error } = await supabase.storage
      .from("product-images")
      .upload(fileName, file)

    if (error) {
      console.error("Error uploading file:", error)
      alert("Ошибка при загрузке файла")
      setUploading(false)
      return null
    }

    const { data: urlData } = supabase.storage
      .from("product-images")
      .getPublicUrl(fileName)

    setUploading(false)
    return urlData.publicUrl
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    let finalImageUrl = imageUrl

    if (file) {
      const uploadedUrl = await uploadFile()
      if (!uploadedUrl) {
        setLoading(false)
        return
      }
      finalImageUrl = uploadedUrl
    }

    if (!finalImageUrl) {
      alert("Добавьте картинку (загрузите файл или вставьте URL)")
      setLoading(false)
      return
    }

    const { data: productData, error: pErr } = await supabase
      .from("products")
      .insert([{ name, type, brand, image_url: finalImageUrl, description }])
      .select()

    if (pErr || !productData) {
      console.error("Error adding product:", pErr)
      alert("Ошибка при добавлении товара")
      setLoading(false)
      return
    }

    const productId = productData[0].id

    const names = variantsText
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean)

    if (names.length > 0) {
      const variants = names.map((vname) => ({
        product_id: productId,
        name: vname,
        price: parseInt(price) || 0,
        in_stock: true,
      }))

      const { error: vErr } = await supabase.from("variants").insert(variants)
      if (vErr) console.error("Error adding variants:", vErr)
    }

    onAdded()
    toast.success("Товар добавлен")
    setLoading(false)
  }

  return (
    <form onSubmit={handleSubmit} className="bg-[#12121a] border border-[#1f1f2e] rounded-lg p-6 mb-8">
      <h3 className="text-lg font-bold mb-4">Новый товар</h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div>
          <label className="block text-xs text-gray-500 mb-1 font-mono">НАЗВАНИЕ</label>
          <input type="text" value={name} onChange={(e) => setName(e.target.value)} required
            className="w-full p-3 bg-[#0a0a0f] border border-[#1f1f2e] rounded focus:outline-none focus:border-[#00ff88]/50" />
        </div>
        <div>
          <label className="block text-xs text-gray-500 mb-1 font-mono">ТИП</label>
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            required
            className="w-full p-3 bg-[#0a0a0f] border border-[#1f1f2e] rounded focus:outline-none focus:border-[#00ff88]/50"
          >
            <option value="">Выберите тип</option>
            <option value="жижа">Жижа</option>
            <option value="под">Под</option>
            <option value="одноразка">Одноразка</option>
          </select>
        </div>
        <div>
          <label className="block text-xs text-gray-500 mb-1 font-mono">БРЕНД</label>
          <input type="text" value={brand} onChange={(e) => setBrand(e.target.value)} required
            className="w-full p-3 bg-[#0a0a0f] border border-[#1f1f2e] rounded focus:outline-none focus:border-[#00ff88]/50" />
        </div>
        <div>
          <label className="block text-xs text-gray-500 mb-1 font-mono">ЦЕНА (₽)</label>
          <input type="number" value={price} onChange={(e) => setPrice(e.target.value)} required
            className="w-full p-3 bg-[#0a0a0f] border border-[#1f1f2e] rounded focus:outline-none focus:border-[#00ff88]/50" />
        </div>
      </div>

      <div className="mb-4">
        <label className="block text-xs text-gray-500 mb-2 font-mono">КАРТИНКА</label>
        
        <div className="grid grid-cols-2 gap-4">
          <div className="border-2 border-dashed border-[#1f1f2e] rounded-lg p-4 text-center hover:border-[#00ff88]/50 transition-colors">
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
              id="file-upload"
            />
            <label
              htmlFor="file-upload"
              className="cursor-pointer block"
            >
              <div className="text-gray-400 mb-2">📁</div>
              <div className="text-sm text-gray-400 mb-1">
                {file ? file.name : "Загрузить файл"}
              </div>
              <div className="text-xs text-gray-500">
                {file ? "Изменить" : "Выбрать с компьютера"}
              </div>
            </label>
          </div>

          <div>
            <label className="block text-xs text-gray-500 mb-1">ИЛИ</label>
            <input
              type="url"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://..."
              className="w-full p-3 bg-[#0a0a0f] border border-[#1f1f2e] rounded focus:outline-none focus:border-[#00ff88]/50"
            />
          </div>
        </div>
      </div>

      <div className="mb-4">
        <label className="block text-xs text-gray-500 mb-1 font-mono">ОПИСАНИЕ</label>
        <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2}
          className="w-full p-3 bg-[#0a0a0f] border border-[#1f1f2e] rounded focus:outline-none focus:border-[#00ff88]/50" />
      </div>

      <div className="mb-4">
        <label className="block text-xs text-gray-500 mb-1 font-mono">
          {type === "под" ? "ЦВЕТА (каждая строка = один цвет)" : "ВКУСЫ (каждая строка = один вкус)"}
        </label>
        <textarea value={variantsText} onChange={(e) => setVariantsText(e.target.value)} rows={5}
          placeholder={type === "под" ? "чёрный\nсеребристый\nсиний" : "яблоко\nвиноград\nманго"}
          className="w-full p-3 bg-[#0a0a0f] border border-[#1f1f2e] rounded focus:outline-none focus:border-[#00ff88]/50 font-mono" />
      </div>

      <button type="submit" disabled={loading || uploading}
        className="w-full py-3 bg-[#00ff88] text-black font-bold rounded hover:bg-[#00ff88]/90 transition-colors disabled:opacity-50">
        {uploading ? "Загрузка файла..." : loading ? "Добавление..." : "Добавить товар"}
      </button>
    </form>
  )
}

function ProductCard({ product, onEdit, onDeleted, index = 0 }: { product: Product; onEdit: () => void; onDeleted: () => void; index?: number }) {
  const toast = useToast()
  const basePrice = product.variants[0]?.price || 0

  const handleDelete = async () => {
    if (!confirm(`Удалить ${product.name}?`)) return

    const { error } = await supabase
      .from("products")
      .delete()
      .eq("id", product.id)

    if (error) {
      console.error("Error deleting product:", error)
      alert("Ошибка при удалении")
    } else {
      onDeleted()
      toast.success("Товар удалён")
    }
  }

  return (
    <div
      className="bg-[#12121a] border border-[#1f1f2e] rounded-lg overflow-hidden hover:border-[#00ff88]/50 hover:shadow-[0_0_30px_rgba(0,255,136,0.15)] transition-all duration-300 h-full flex flex-col animate-fade-in-up"
      style={{ animationDelay: `${index * 50}ms` }}
    >
      <div className="w-full aspect-[4/3] flex items-center justify-center overflow-hidden">
        <img
          src={product.image_url}
          alt={product.name}
          className="max-h-full max-w-full object-contain"
        />
      </div>
      <div className="p-4 flex-1 flex flex-col">
        <div className="flex flex-wrap items-start gap-2 mb-2">
          <h2 className="text-xl font-semibold min-w-0 break-words">{product.name}</h2>
          <span className="text-xs bg-[#00ff88]/10 text-[#00ff88] px-2 py-1 rounded border flex-none border-[#00ff88]/30">
            {product.type}
          </span>
        </div>
        <p className="text-gray-400 text-sm mb-2 font-mono">{product.brand}</p>
        {product.description && (
          <p className="text-gray-500 text-sm mb-4">{product.description}</p>
        )}

        <div className="flex justify-between items-center mb-4 pb-4 border-b border-[#1f1f2e]">
          <p className="text-2xl font-bold font-mono">{basePrice}₽</p>
        </div>

        {/* Список вариантов */}
        <div className="space-y-1 mb-4">
          {product.variants.slice(0, 3).map((variant) => (
            <div
              key={variant.id}
              className={`text-sm flex justify-between items-center ${
                variant.in_stock ? "text-gray-300" : "text-gray-600 line-through"
              }`}
            >
              <span>{variant.name}</span>
              <span className={`text-xs ${variant.in_stock ? "text-[#00ff88]" : "text-red-400"}`}>
                {variant.in_stock ? "в наличии" : "нет"}
              </span>
            </div>
          ))}
          {product.variants.length > 3 && (
            <p className="text-xs text-gray-500 pt-1">
              +{product.variants.length - 3} ещё
            </p>
          )}
        </div>

        <div className="flex gap-2 mt-auto">
          <button
            onClick={onEdit}
            className="flex-1 px-4 py-2 border border-[#00ff88]/50 text-[#00ff88] font-bold rounded hover:bg-[#00ff88]/10 transition-colors"
          >
            Редактировать
          </button>
          <button
            onClick={handleDelete}
            className="px-4 py-2 border border-red-500/50 text-red-400 rounded hover:bg-red-500/10 transition-colors"
          >
            Удалить
          </button>
        </div>
      </div>
    </div>
  )
}

function EditProductModal({ product, onClose, onUpdated, onVariantUpdated }: { product: Product; onClose: () => void; onUpdated: () => void; onVariantUpdated: () => void }) {
  const toast = useToast()
  const [name, setName] = useState(product.name)
  const [type, setType] = useState(product.type)
  const [brand, setBrand] = useState(product.brand)
  const [imageUrl, setImageUrl] = useState(product.image_url)
  const [description, setDescription] = useState(product.description || "")
  const [price, setPrice] = useState(product.variants[0]?.price.toString() || "")
  const [newVariantsText, setNewVariantsText] = useState("")
  const [loading, setLoading] = useState(false)
  const [addingVariants, setAddingVariants] = useState(false)
  const [variants, setVariants] = useState(product.variants)
  
  // Состояния для загрузки файла
  const [file, setFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (selectedFile) {
      setFile(selectedFile)
    }
  }

  const uploadFile = async (): Promise<string | null> => {
    if (!file) return null

    setUploading(true)

    const fileExt = file.name.split(".").pop()
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`

    const { data, error } = await supabase.storage
      .from("product-images")
      .upload(fileName, file)

    if (error) {
      console.error("Error uploading file:", error)
      alert("Ошибка при загрузке файла")
      setUploading(false)
      return null
    }

    const { data: urlData } = supabase.storage
      .from("product-images")
      .getPublicUrl(fileName)

    setUploading(false)
    return urlData.publicUrl
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    // Определяем финальный URL картинки
    let finalImageUrl = imageUrl

    if (file) {
      const uploadedUrl = await uploadFile()
      if (!uploadedUrl) {
        setLoading(false)
        return
      }
      finalImageUrl = uploadedUrl
    }

    if (!finalImageUrl) {
      alert("Добавьте картинку (загрузите файл или вставьте URL)")
      setLoading(false)
      return
    }

    const { error: pErr } = await supabase
      .from("products")
      .update({ name, type, brand, image_url: finalImageUrl, description })
      .eq("id", product.id)

    if (pErr) {
      console.error("Error updating product:", pErr)
      alert("Ошибка при обновлении товара")
      setLoading(false)
      return
    }

    const { error: vErr } = await supabase
      .from("variants")
      .update({ price: parseInt(price) || 0 })
      .eq("product_id", product.id)

    if (vErr) console.error("Error updating variants:", vErr)

    onUpdated()
    toast.success("Сохранено")
    setLoading(false)
  }

  const handleDeleteVariant = async (variantId: string) => {
    if (!confirm("Удалить этот вариант?")) return

    const { error } = await supabase
      .from("variants")
      .delete()
      .eq("id", variantId)

    if (error) {
      console.error("Error deleting variant:", error)
      alert("Ошибка при удалении варианта")
    } else {
      setVariants(variants.filter(v => v.id !== variantId))
      onVariantUpdated()
    }
  }

  const handleToggleStock = async (variantId: string, currentStock: boolean) => {
    const { error } = await supabase
      .from("variants")
      .update({ in_stock: !currentStock })
      .eq("id", variantId)

    if (error) {
      console.error("Error toggling stock:", error)
      alert("Ошибка при изменении наличия")
    } else {
      setVariants(variants.map(v => 
        v.id === variantId ? { ...v, in_stock: !currentStock } : v
      ))
      onVariantUpdated()
    }
  }

  const handleAddVariants = async () => {
    const names = newVariantsText
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean)

    if (names.length === 0) return

    setAddingVariants(true)

    const newVariants = names.map((vname) => ({
      product_id: product.id,
      name: vname,
      price: parseInt(price) || 0,
      in_stock: true,
    }))

    const { data, error } = await supabase.from("variants").insert(newVariants).select()

    if (error) {
      console.error("Error adding variants:", error)
      alert("Ошибка при добавлении вариантов")
    } else {
      setVariants([...variants, ...(data || [])])
      setNewVariantsText("")
      onVariantUpdated()
    }

    setAddingVariants(false)
  }

  return (
    <>
      <div className="fixed inset-0 bg-black/80 z-40" onClick={onClose} />
      <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-[#12121a] border border-[#1f1f2e] rounded-lg z-50">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center text-gray-400 hover:text-white transition-colors z-10"
        >
          ✕
        </button>

        <div className="p-6">
          <h2 className="text-2xl font-bold mb-6">Редактирование товара</h2>

          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-xs text-gray-500 mb-1 font-mono">НАЗВАНИЕ</label>
                <input type="text" value={name} onChange={(e) => setName(e.target.value)} required
                  className="w-full p-3 bg-[#0a0a0f] border border-[#1f1f2e] rounded focus:outline-none focus:border-[#00ff88]/50" />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1 font-mono">ТИП</label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  required
                  className="w-full p-3 bg-[#0a0a0f] border border-[#1f1f2e] rounded focus:outline-none focus:border-[#00ff88]/50"
                >
                  <option value="">Выберите тип</option>
                  <option value="жижа">Жижа</option>
                  <option value="под">Под</option>
                  <option value="одноразка">Одноразка</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1 font-mono">БРЕНД</label>
                <input type="text" value={brand} onChange={(e) => setBrand(e.target.value)} required
                  className="w-full p-3 bg-[#0a0a0f] border border-[#1f1f2e] rounded focus:outline-none focus:border-[#00ff88]/50" />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1 font-mono">ЦЕНА (₽)</label>
                <input type="number" value={price} onChange={(e) => setPrice(e.target.value)} required
                  className="w-full p-3 bg-[#0a0a0f] border border-[#1f1f2e] rounded focus:outline-none focus:border-[#00ff88]/50" />
              </div>
            </div>

            {/* Картинка */}
            <div className="mb-4">
              <label className="block text-xs text-gray-500 mb-2 font-mono">КАРТИНКА</label>

              <div className="grid grid-cols-2 gap-4">
                <div className="border-2 border-dashed border-[#1f1f2e] rounded-lg p-4 text-center hover:border-[#00ff88]/50 transition-colors">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                    id="file-upload-edit"
                  />
                  <label
                    htmlFor="file-upload-edit"
                    className="cursor-pointer block"
                  >
                    <div className="text-gray-400 mb-2">📁</div>
                    <div className="text-sm text-gray-400 mb-1">
                      {file ? "Заменить файл" : "Загрузить новый файл"}
                    </div>
                    <div className="text-xs text-gray-500">
                      {file ? file.name : "Выбрать с компьютера"}
                    </div>
                  </label>
                </div>

                <div>
                  <label className="block text-xs text-gray-500 mb-1">ИЛИ</label>
                  <input
                    type="url"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="https://..."
                    className="w-full p-3 bg-[#0a0a0f] border border-[#1f1f2e] rounded focus:outline-none focus:border-[#00ff88]/50"
                  />
                </div>
              </div>
            </div>

            <div className="mb-6">
              <label className="block text-xs text-gray-500 mb-1 font-mono">ОПИСАНИЕ</label>
              <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2}
                className="w-full p-3 bg-[#0a0a0f] border border-[#1f1f2e] rounded focus:outline-none focus:border-[#00ff88]/50" />
            </div>

            <button type="submit" disabled={loading || uploading}
              className="w-full py-3 bg-[#00ff88] text-black font-bold rounded hover:bg-[#00ff88]/90 transition-colors disabled:opacity-50 mb-8">
              {uploading ? "Загрузка файла..." : loading ? "Сохранение..." : "Сохранить изменения"}
            </button>
          </form>

          <div className="mb-6">
            <h3 className="text-sm font-mono text-gray-500 mb-3">
              {type === "под" ? "ЦВЕТА" : "ВКУСЫ"} ({variants.length})
            </h3>
            <div className="space-y-2">
              {variants.map((variant) => (
                <div
                  key={variant.id}
                  className={`flex justify-between items-center p-3 border rounded ${
                    variant.in_stock
                      ? "bg-[#0a0a0f] border-[#1f1f2e]"
                      : "bg-[#0a0a0f]/50 border-[#1f1f2e]/50 opacity-60"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => handleToggleStock(variant.id, variant.in_stock)}
                      className={`w-10 h-6 rounded-full transition-colors ${
                        variant.in_stock ? "bg-[#00ff88]" : "bg-gray-600"
                      } relative`}
                    >
                      <div
                        className={`w-5 h-5 bg-white rounded-full absolute top-0.5 transition-transform ${
                          variant.in_stock ? "translate-x-4" : "translate-x-0.5"
                        }`}
                      />
                    </button>
                    <div>
                      <p className="font-medium">{variant.name}</p>
                      <p className="text-sm text-gray-500">
                        {variant.in_stock ? "В наличии" : "Нет в наличии"}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleDeleteVariant(variant.id)}
                    className="text-red-400 text-sm hover:text-red-300"
                  >
                    удалить
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-[#1f1f2e] pt-6">
            <h3 className="text-sm font-mono text-gray-500 mb-3">
              ДОБАВИТЬ НОВЫЕ {type === "под" ? "ЦВЕТА" : "ВКУСЫ"}
            </h3>
            <textarea
              value={newVariantsText}
              onChange={(e) => setNewVariantsText(e.target.value)}
              rows={4}
              placeholder={type === "под" ? "чёрный\nсеребристый\nсиний" : "яблоко\nвиноград\nманго"}
              className="w-full p-3 bg-[#0a0a0f] border border-[#1f1f2e] rounded focus:outline-none focus:border-[#00ff88]/50 font-mono mb-3"
            />
            <button
              onClick={handleAddVariants}
              disabled={addingVariants || !newVariantsText.trim()}
              className="w-full py-3 bg-[#00ff88]/20 text-[#00ff88] border border-[#00ff88]/50 font-bold rounded hover:bg-[#00ff88]/30 transition-colors disabled:opacity-50"
            >
              {addingVariants ? "Добавление..." : "+ Добавить варианты"}
            </button>
          </div>
        </div>
      </div>
    </>
  )
}