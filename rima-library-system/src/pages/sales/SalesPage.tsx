import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, Plus, Minus, Trash2, ShoppingCart, Barcode, Tag, Receipt, ChevronLeft } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { AnimatedPage } from '@/components/layout/AnimatedPage'
import { Button, Badge, Modal } from '@/components/ui'
import { formatCurrency } from '@/utils'
import { useCartStore } from '@/store'
import { useNotification } from '@/hooks'
import { mockProducts } from '@/services/mockData'
import { TAX_RATE } from '@/constants'
import type { Product } from '@/types'
import { scaleIn } from '@/theme'

export function SalesPage() {
  const navigate = useNavigate()
  const notify   = useNotification()
  const { items, addItem, removeItem, updateQuantity, discount, setDiscount, clearCart,
          getSubtotal, getTaxAmount, getTotal } = useCartStore()
  const [search, setSearch]               = useState('')
  const [barcode, setBarcode]             = useState('')
  const [discountInput, setDiscountInput] = useState('')
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'card' | 'transfer'>('cash')
  const [confirmOpen, setConfirmOpen]     = useState(false)

  const filteredProducts = mockProducts.filter(
    (p) => p.isActive && p.stock > 0 &&
      (!search || p.name.toLowerCase().includes(search.toLowerCase()) || p.sku.includes(search))
  )

  const subtotal  = getSubtotal()
  const taxAmount = getTaxAmount()
  const total     = getTotal()

  function handleBarcodeSearch() {
    const found = mockProducts.find((p) => p.barcode === barcode || p.sku === barcode)
    if (found) { addItem(found); setBarcode(''); notify.success(`تمت إضافة: ${found.name}`) }
    else notify.error('المنتج غير موجود')
  }

  function handleCheckout() {
    if (items.length === 0) { notify.warning('السلة فارغة'); return }
    setConfirmOpen(true)
  }

  function completeCheckout() {
    const invoiceId = `sale-${Date.now()}`
    clearCart()
    setConfirmOpen(false)
    notify.success('تمت عملية البيع بنجاح')
    navigate(`/invoices/${invoiceId}`)
  }

  return (
    <AnimatedPage>
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">

        {/* ── Product Panel ── */}
        <div className="lg:col-span-3 flex flex-col gap-4">
          <h2 className="text-lg font-bold text-surface-on text-right">نقطة البيع</h2>

          {/* Barcode */}
          <div className="flex gap-2">
            <Button variant="primary" size="sm" icon={<Barcode size={15} />} onClick={handleBarcodeSearch}>بحث</Button>
            <input
              value={barcode}
              onChange={(e) => setBarcode(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleBarcodeSearch()}
              placeholder="أدخل الباركود أو اضغط Enter..."
              className="flex-1 h-10 rounded-xl border border-outline-variant bg-surface-container-low px-4 text-sm text-surface-on text-right placeholder:text-outline outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
            />
          </div>

          {/* Text search */}
          <div className="relative">
            <Search size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-outline pointer-events-none" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ابحث عن منتج..."
              className="h-10 w-full rounded-full border border-outline-variant bg-surface-container-low pr-9 pl-4 text-sm text-surface-on placeholder:text-outline outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
            />
          </div>

          {/* Products grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 overflow-y-auto max-h-[calc(100vh-280px)] pb-2">
            {filteredProducts.map((product) => (
              <POSProductCard
                key={product.id}
                product={product}
                onAdd={() => { addItem(product); notify.info(`أُضيف: ${product.name}`) }}
              />
            ))}
            {filteredProducts.length === 0 && (
              <div className="col-span-3 text-center py-12 text-outline text-sm">لا توجد منتجات مطابقة</div>
            )}
          </div>
        </div>

        {/* ── Cart Panel ── */}
        <div className="lg:col-span-2 flex flex-col bg-surface-container-lowest rounded-3xl border border-outline-variant shadow-card overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between flex-row-reverse px-5 py-4 border-b border-outline-variant bg-surface-container-low">
            <div className="flex items-center gap-2">
              <ShoppingCart size={18} className="text-primary" />
              <h3 className="font-bold text-surface-on text-sm">سلة المشتريات</h3>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="primary">{items.reduce((s, i) => s + i.quantity, 0)} قطعة</Badge>
              {items.length > 0 && (
                <button onClick={clearCart} className="p-1.5 rounded-lg hover:bg-surface-container-high text-outline transition-colors" aria-label="تفريغ السلة">
                  <Trash2 size={14} />
                </button>
              )}
            </div>
          </div>

          {/* Items */}
          <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2">
            <AnimatePresence>
              {items.length === 0 ? (
                <motion.div variants={scaleIn} initial="hidden" animate="visible" className="flex flex-col items-center justify-center h-40 gap-3 text-outline">
                  <ShoppingCart size={36} strokeWidth={1.5} />
                  <p className="text-sm">السلة فارغة — أضف منتجات</p>
                </motion.div>
              ) : (
                items.map((item) => (
                  <motion.div
                    key={item.product.id}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: 40 }}
                    className="flex flex-row-reverse items-center gap-3 bg-surface-container-low rounded-xl p-3"
                  >
                    <div className="w-10 h-10 rounded-xl bg-surface-container-high flex-shrink-0 border border-outline-variant overflow-hidden">
                      {item.product.image
                        ? <img src={item.product.image} alt={item.product.name} className="w-full h-full object-cover" />
                        : <div className="w-full h-full flex items-center justify-center text-xs font-bold text-outline">{item.product.name[0]}</div>
                      }
                    </div>
                    <div className="flex-1 min-w-0 text-right">
                      <p className="text-sm font-semibold text-surface-on truncate">{item.product.name}</p>
                      <p className="text-xs text-primary font-bold">{formatCurrency(item.unitPrice)}</p>
                    </div>
                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      <button onClick={() => updateQuantity(item.product.id, item.quantity - 1)} className="w-7 h-7 rounded-lg border border-outline-variant flex items-center justify-center hover:bg-surface-container-high transition-colors" aria-label="تقليل"><Minus size={12} /></button>
                      <span className="w-7 text-center text-sm font-bold text-surface-on">{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.product.id, item.quantity + 1)} className="w-7 h-7 rounded-lg border border-outline-variant flex items-center justify-center hover:bg-surface-container-high transition-colors" aria-label="زيادة"><Plus size={12} /></button>
                      <button onClick={() => removeItem(item.product.id)} className="w-7 h-7 rounded-lg hover:bg-error-container text-outline hover:text-error transition-colors flex items-center justify-center mr-1" aria-label="حذف"><Trash2 size={12} /></button>
                    </div>
                  </motion.div>
                ))
              )}
            </AnimatePresence>
          </div>

          {/* Totals */}
          <div className="px-5 py-4 border-t border-outline-variant space-y-3">
            <div className="flex items-center gap-2">
              <input
                type="number" min={0}
                value={discountInput}
                onChange={(e) => { setDiscountInput(e.target.value); setDiscount(Number(e.target.value) || 0) }}
                placeholder="0"
                className="w-24 h-9 rounded-xl border border-outline-variant bg-surface-container-low px-3 text-sm text-surface-on text-right outline-none focus:border-primary transition-all"
              />
              <Tag size={14} className="text-outline" />
              <span className="text-sm text-outline flex-1 text-right">خصم (ل.س)</span>
            </div>

            {[
              { label: 'المجموع الفرعي', value: formatCurrency(subtotal) },
              { label: `ضريبة (${(TAX_RATE * 100).toFixed(0)}%)`, value: formatCurrency(taxAmount) },
              ...(discount > 0 ? [{ label: 'الخصم', value: `-${formatCurrency(discount)}` }] : []),
            ].map(({ label, value }) => (
              <div key={label} className="flex justify-between text-sm text-surface-on-variant flex-row-reverse">
                <span>{value}</span><span>{label}</span>
              </div>
            ))}

            <div className="flex justify-between items-center flex-row-reverse pt-2 border-t border-outline-variant">
              <span className="text-2xl font-black text-primary">{formatCurrency(total)}</span>
              <span className="font-bold text-surface-on">الإجمالي</span>
            </div>

            <div className="flex gap-2 flex-row-reverse">
              {(['cash', 'card', 'transfer'] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => setPaymentMethod(m)}
                  className={`flex-1 py-2 rounded-xl text-xs font-semibold transition-all border ${paymentMethod === m ? 'bg-primary text-white border-primary' : 'border-outline-variant text-outline hover:bg-surface-container-high'}`}
                >
                  {m === 'cash' ? 'نقداً' : m === 'card' ? 'بطاقة' : 'تحويل'}
                </button>
              ))}
            </div>

            <Button variant="primary" size="lg" fullWidth icon={<Receipt size={18} />} onClick={handleCheckout} disabled={items.length === 0}>
              إتمام البيع وطباعة الفاتورة
            </Button>
          </div>
        </div>
      </div>

      {/* Confirm Modal */}
      <Modal open={confirmOpen} onClose={() => setConfirmOpen(false)} title="تأكيد عملية البيع" size="sm">
        <div className="space-y-4 text-right">
          <p className="text-sm text-surface-on-variant">
            أنت على وشك إتمام عملية بيع بقيمة <span className="font-black text-primary">{formatCurrency(total)}</span>.
          </p>
          <div className="bg-surface-container-low rounded-xl p-3 text-sm space-y-1.5">
            <div className="flex justify-between flex-row-reverse text-surface-on-variant">
              <span>عدد الأصناف:</span><span className="font-semibold text-surface-on">{items.length}</span>
            </div>
            <div className="flex justify-between flex-row-reverse text-surface-on-variant">
              <span>طريقة الدفع:</span>
              <span className="font-semibold text-surface-on">
                {paymentMethod === 'cash' ? 'نقداً' : paymentMethod === 'card' ? 'بطاقة' : 'تحويل'}
              </span>
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <Button variant="primary" fullWidth icon={<ChevronLeft size={16} />} iconPosition="left" onClick={completeCheckout}>تأكيد وطباعة</Button>
            <Button variant="ghost" onClick={() => setConfirmOpen(false)}>إلغاء</Button>
          </div>
        </div>
      </Modal>
    </AnimatedPage>
  )
}

function POSProductCard({ product, onAdd }: { product: Product; onAdd: () => void }) {
  return (
    <motion.button
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.97 }}
      onClick={onAdd}
      className="flex flex-col bg-surface-container-lowest rounded-2xl border border-outline-variant p-3 text-right hover:border-primary hover:shadow-card transition-all w-full"
    >
      <div className="w-full aspect-square rounded-xl bg-surface-container-high mb-2 overflow-hidden border border-outline-variant">
        {product.image
          ? <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
          : <div className="w-full h-full flex items-center justify-center text-2xl font-black text-outline/30">{product.name[0]}</div>
        }
      </div>
      <p className="text-xs font-semibold text-surface-on leading-snug line-clamp-2 mb-1">{product.name}</p>
      <p className="text-sm font-black text-primary">{formatCurrency(product.price)}</p>
      <p className="text-[10px] text-outline mt-0.5">{product.stock} {product.unit} متاح</p>
    </motion.button>
  )
}
