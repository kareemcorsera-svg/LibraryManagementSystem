import { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import { Plus, Filter, Download, LayoutGrid, List } from 'lucide-react'
import { AnimatedPage } from '@/components/layout/AnimatedPage'
import {
  Button, SearchInput, StockBadge, Card,
  PageHeader, EmptyState, Pagination, Drawer,
} from '@/components/ui'
import { staggerContainer, listItem } from '@/theme'
import { formatCurrency } from '@/utils'
import { useDebounce, usePagination, useNotification, useApi } from '@/hooks'
import { mockProducts } from '@/services/mockData'
import { productsService } from '@/services/productsService'
import { CATEGORIES } from '@/constants'
import { ProductForm } from './ProductForm'
import type { Product } from '@/types'

type ViewMode = 'grid' | 'list'

export function ProductsPage() {
  const notify = useNotification()
  const [search, setSearch]             = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [viewMode, setViewMode]         = useState<ViewMode>('list')
  const [drawerOpen, setDrawerOpen]     = useState(false)
  const [editProduct, setEditProduct]   = useState<Product | null>(null)

  // Live data — fallback to mock if API unreachable
  const { data: apiData, refetch } = useApi(
    () => productsService.getProducts({ pageSize: 200 }),
    { items: mockProducts, total: mockProducts.length, page: 1, pageSize: 200, totalPages: 1 }
  )
  const allProducts = apiData?.items ?? mockProducts

  const debouncedSearch = useDebounce(search, 300)

  const filtered = useMemo(() =>
    mockProducts.filter((p) => {
      const matchSearch =
        !debouncedSearch ||
        p.name.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
        p.sku.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
        (p.barcode ?? '').includes(debouncedSearch)
      const matchCat = !categoryFilter || p.categoryId === categoryFilter
      return matchSearch && matchCat
    }), [debouncedSearch, categoryFilter])

  const { page, setPage, totalPages, paged, total, pageSize } = usePagination(filtered)

  function openAdd() { setEditProduct(null); setDrawerOpen(true) }
  function openEdit(p: Product) { setEditProduct(p); setDrawerOpen(true) }
  function handleSave() {
    setDrawerOpen(false)
    notify.success(editProduct ? 'تم تحديث المنتج بنجاح' : 'تم إضافة المنتج بنجاح')
  }

  return (
    <AnimatedPage>
      <PageHeader
        title="إدارة المنتجات"
        subtitle={`${total} منتج في المخزون`}
        actions={
          <>
            <button className="p-2.5 rounded-xl border border-outline-variant hover:bg-surface-container-high transition-colors text-outline" aria-label="تصدير"><Download size={16} /></button>
            <button className="p-2.5 rounded-xl border border-outline-variant hover:bg-surface-container-high transition-colors text-outline" aria-label="تصفية"><Filter size={16} /></button>
            <Button variant="primary" size="sm" icon={<Plus size={15} />} onClick={openAdd}>إضافة منتج</Button>
          </>
        }
      />

      {/* Search + filters */}
      <Card className="mb-4">
        <div className="flex flex-col sm:flex-row-reverse gap-3">
          <SearchInput
            value={search}
            onChange={(v) => { setSearch(v); setPage(1) }}
            placeholder="ابحث بالاسم، الباركود أو الكود..."
            className="flex-1"
          />
          <div className="flex items-center gap-2">
            <select
              value={categoryFilter}
              onChange={(e) => { setCategoryFilter(e.target.value); setPage(1) }}
              className="h-10 rounded-xl border border-outline-variant bg-surface-container-low px-3 text-sm text-surface-on outline-none focus:border-primary transition-all"
            >
              <option value="">جميع التصنيفات</option>
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>{c.nameAr}</option>
              ))}
            </select>
            <div className="flex rounded-xl border border-outline-variant overflow-hidden">
              <button
                onClick={() => setViewMode('list')}
                className={`p-2.5 transition-colors ${viewMode === 'list' ? 'bg-primary text-white' : 'hover:bg-surface-container-high text-outline'}`}
                aria-label="عرض قائمة"
              ><List size={16} /></button>
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2.5 transition-colors ${viewMode === 'grid' ? 'bg-primary text-white' : 'hover:bg-surface-container-high text-outline'}`}
                aria-label="عرض شبكة"
              ><LayoutGrid size={16} /></button>
            </div>
          </div>
        </div>

        {/* Category chips */}
        <div className="flex gap-2 mt-3 overflow-x-auto pb-1 flex-row-reverse">
          {[{ id: '', nameAr: 'الكل' }, ...CATEGORIES].map((c) => (
            <button
              key={c.id}
              onClick={() => { setCategoryFilter(c.id); setPage(1) }}
              className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                categoryFilter === c.id
                  ? 'bg-primary text-white'
                  : 'bg-surface-container-high text-outline hover:bg-primary-light hover:text-primary'
              }`}
            >
              {c.nameAr}
            </button>
          ))}
        </div>
      </Card>

      {/* List / Grid */}
      {paged.length === 0 ? (
        <EmptyState title="لا توجد منتجات" description="جرّب تغيير مصطلح البحث أو التصنيف" actionLabel="إضافة منتج" onAction={openAdd} />
      ) : viewMode === 'list' ? (
        <Card padding="none">
          <div className="overflow-x-auto">
            <table className="w-full text-right">
              <thead className="bg-surface-container-low border-b border-outline-variant">
                <tr>
                  {['المنتج', 'التصنيف', 'السعر', 'المخزون', 'الحالة', ''].map((h) => (
                    <th key={h} className="px-4 py-3 text-xs font-semibold text-outline">{h}</th>
                  ))}
                </tr>
              </thead>
              <motion.tbody variants={staggerContainer} initial="hidden" animate="visible">
                {paged.map((product) => (
                  <motion.tr key={product.id} variants={listItem} className="border-b border-outline-variant/40 hover:bg-surface-container-low transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex flex-row-reverse items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-surface-container-high flex-shrink-0 overflow-hidden border border-outline-variant">
                          {product.image
                            ? <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                            : <div className="w-full h-full flex items-center justify-center text-xs font-bold text-outline">{product.name.charAt(0)}</div>
                          }
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-surface-on">{product.name}</p>
                          <p className="text-xs text-outline font-mono">{product.sku}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell text-xs text-surface-on-variant">{product.categoryName}</td>
                    <td className="px-4 py-3">
                      <span className="text-sm font-bold text-primary">{formatCurrency(product.price)}</span>
                    </td>
                    <td className="px-4 py-3 hidden sm:table-cell">
                      <span className={`text-sm font-semibold ${product.stock === 0 ? 'text-error' : product.stock <= product.minStock ? 'text-secondary' : 'text-surface-on'}`}>
                        {product.stock} {product.unit}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <StockBadge stock={product.stock} minStock={product.minStock} />
                    </td>
                    <td className="px-4 py-3 text-left">
                      <button onClick={() => openEdit(product)} className="text-xs text-primary hover:underline font-medium">تعديل</button>
                    </td>
                  </motion.tr>
                ))}
              </motion.tbody>
            </table>
          </div>
          <Pagination page={page} totalPages={totalPages} total={total} pageSize={pageSize} onPageChange={setPage} />
        </Card>
      ) : (
        <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {paged.map((product) => (
            <motion.div key={product.id} variants={listItem}>
              <Card hover onClick={() => openEdit(product)}>
                <div className="aspect-square w-full rounded-xl bg-surface-container-high overflow-hidden mb-3 border border-outline-variant">
                  {product.image
                    ? <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                    : <div className="w-full h-full flex items-center justify-center text-4xl font-black text-outline/30">{product.name.charAt(0)}</div>
                  }
                </div>
                <div className="space-y-1 text-right">
                  <div className="flex items-start justify-between gap-2 flex-row-reverse">
                    <p className="text-sm font-bold text-surface-on leading-snug">{product.name}</p>
                    <StockBadge stock={product.stock} minStock={product.minStock} />
                  </div>
                  <p className="text-xs text-outline">{product.categoryName}</p>
                  <div className="flex items-center justify-between flex-row-reverse pt-1">
                    <span className="text-base font-bold text-primary">{formatCurrency(product.price)}</span>
                    <span className="text-xs text-outline">{product.stock} {product.unit}</span>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      )}

      <Drawer open={drawerOpen} onClose={() => setDrawerOpen(false)} title={editProduct ? 'تعديل المنتج' : 'إضافة منتج جديد'} size="md">
        <ProductForm product={editProduct} onSave={handleSave} onCancel={() => setDrawerOpen(false)} />
      </Drawer>
    </AnimatedPage>
  )
}
