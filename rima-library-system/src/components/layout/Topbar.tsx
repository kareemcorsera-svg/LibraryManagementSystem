import { Menu, Bell, Search, TrendingUp, RefreshCw, ArrowLeftRight } from 'lucide-react'
import { useState, useCallback } from 'react'
import { useUIStore, useAuthStore } from '@/store'
import { useExchangeRate } from '@/hooks'
import { Modal } from '@/components/ui/Modal'

interface TopbarProps {
  title?: string
}

// ── Currency Converter Modal ───────────────────────────────────
function CurrencyConverterModal({ open, onClose, rate }: { open: boolean; onClose: () => void; rate: number | null }) {
  const [amount, setAmount]   = useState('')
  const [direction, setDir]   = useState<'syp_to_usd' | 'usd_to_syp'>('syp_to_usd')

  const parsed  = parseFloat(amount) || 0
  const result  = rate
    ? direction === 'syp_to_usd'
      ? parsed / rate
      : parsed * rate
    : null

  const toggle = useCallback(() => {
    setDir((d) => d === 'syp_to_usd' ? 'usd_to_syp' : 'syp_to_usd')
    setAmount('')
  }, [])

  const fromLabel = direction === 'syp_to_usd' ? 'ليرة سورية' : 'دولار أمريكي'
  const toLabel   = direction === 'syp_to_usd' ? 'دولار أمريكي' : 'ليرة سورية'
  const fromFlag  = direction === 'syp_to_usd' ? '🇸🇾' : '🇺🇸'
  const toFlag    = direction === 'syp_to_usd' ? '🇺🇸' : '🇸🇾'

  return (
    <Modal open={open} onClose={onClose} title="محول العملات" size="sm">
      <div className="space-y-4 text-right" dir="rtl">

        {/* سعر الصرف الحالي */}
        <div className="flex items-center justify-between bg-primary/10 rounded-2xl px-4 py-3">
          <span className="text-xs text-outline">سعر الصرف الحالي</span>
          {rate ? (
            <span className="text-sm font-black text-primary">
              1 $ = {rate.toLocaleString('ar-SY')} ل.س
            </span>
          ) : (
            <span className="text-xs text-outline">جاري التحميل...</span>
          )}
        </div>

        {/* حقل الإدخال */}
        <div className="space-y-2">
          <label className="text-xs font-semibold text-outline">{fromFlag} {fromLabel}</label>
          <input
            type="number"
            min={0}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="أدخل المبلغ..."
            className="w-full h-12 rounded-2xl border border-outline-variant bg-surface-container-low px-4 text-base font-bold text-surface-on text-right outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
            autoFocus
          />
        </div>

        {/* زر التبديل */}
        <div className="flex justify-center">
          <button
            onClick={toggle}
            className="flex items-center gap-2 px-4 py-2 rounded-full border border-outline-variant hover:bg-primary hover:text-white hover:border-primary transition-all text-outline text-xs font-semibold"
          >
            <ArrowLeftRight size={14} />
            تبديل الاتجاه
          </button>
        </div>

        {/* النتيجة */}
        <div className="space-y-2">
          <label className="text-xs font-semibold text-outline">{toFlag} {toLabel}</label>
          <div className="w-full h-12 rounded-2xl border border-primary/40 bg-primary/5 px-4 flex items-center justify-end">
            {result !== null && parsed > 0 ? (
              <span className="text-lg font-black text-primary">
                {direction === 'syp_to_usd'
                  ? result.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 4 })
                  : result.toLocaleString('ar-SY', { maximumFractionDigits: 0 })
                }
              </span>
            ) : (
              <span className="text-sm text-outline">النتيجة تظهر هنا</span>
            )}
          </div>
        </div>

        {/* مرجع سريع */}
        {rate && (
          <div className="border-t border-outline-variant pt-3">
            <p className="text-xs text-outline mb-2 font-semibold">مرجع سريع</p>
            <div className="grid grid-cols-3 gap-2">
              {(direction === 'syp_to_usd'
                ? [100000, 500000, 1000000]
                : [1, 5, 10]
              ).map((v) => (
                <button
                  key={v}
                  onClick={() => setAmount(String(v))}
                  className="py-1.5 rounded-xl bg-surface-container-low hover:bg-primary-light hover:text-primary text-xs font-semibold text-outline transition-all border border-outline-variant"
                >
                  {direction === 'syp_to_usd'
                    ? v.toLocaleString('ar-SY')
                    : `$${v}`
                  }
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </Modal>
  )
}

export function Topbar({ title }: TopbarProps) {
  const { toggleSidebar } = useUIStore()
  const { user } = useAuthStore()
  const [showSearch, setShowSearch]       = useState(false)
  const [converterOpen, setConverterOpen] = useState(false)
  const { rate, loading, error, lastUpdated, refresh } = useExchangeRate()

  return (
    <header className="sticky top-0 z-20 h-16 bg-surface-container-lowest/90 backdrop-blur-md border-b border-outline-variant flex items-center px-4 gap-3">
      
      {/* Mobile menu — أقصى اليسار */}
      <button
        onClick={toggleSidebar}
        className="md:hidden p-2 rounded-xl hover:bg-surface-container-high transition-colors text-primary"
        aria-label="فتح القائمة"
      >
        <Menu size={20} />
      </button>

      {/* Actions + Widget — أقصى اليسار على desktop */}
      <div className="flex items-center gap-1.5">

        {/* Exchange Rate Widget */}
        <div className="hidden sm:flex items-center gap-1">
          <div
            className="flex items-center gap-1.5 bg-surface-container-low border border-outline-variant rounded-full px-3 py-1.5 cursor-pointer hover:border-primary transition-all"
            onClick={() => setConverterOpen(true)}
            title="اضغط لفتح محول العملات"
          >
            <TrendingUp size={13} className="text-primary flex-shrink-0" />
            <span className="text-xs text-outline">دولار =</span>
            {loading ? (
              <span className="text-xs text-outline animate-pulse">جاري...</span>
            ) : error ? (
              <span className="text-xs text-error">غير متاح</span>
            ) : (
              <span className="text-xs font-bold text-primary">
                {rate?.toLocaleString('ar-SY')} ل.س
              </span>
            )}
          </div>
          <button
            onClick={refresh}
            title={lastUpdated ? `آخر تحديث: ${lastUpdated}` : 'تحديث السعر'}
            className="p-1.5 rounded-full hover:bg-surface-container-high transition-colors text-outline hover:text-primary"
          >
            <RefreshCw size={12} />
          </button>
        </div>

        {/* Desktop search */}
        <div className="hidden sm:flex items-center gap-2 bg-surface-container-low border border-outline-variant rounded-full px-3 py-1.5 w-44 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20 transition-all">
          <Search size={14} className="text-outline flex-shrink-0" />
          <input
            type="text"
            placeholder="بحث سريع..."
            className="flex-1 bg-transparent text-sm text-surface-on placeholder:text-outline outline-none text-right min-w-0"
          />
        </div>

        {/* Mobile search toggle */}
        <button
          onClick={() => setShowSearch((v) => !v)}
          className="sm:hidden p-2 rounded-xl hover:bg-surface-container-high transition-colors text-outline"
          aria-label="بحث"
        >
          <Search size={18} />
        </button>

        {/* Notifications */}
        <button
          className="relative p-2 rounded-xl hover:bg-surface-container-high transition-colors text-outline"
          aria-label="الإشعارات"
        >
          <Bell size={18} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-primary rounded-full" />
        </button>

        {/* Avatar */}
        <div className="w-8 h-8 rounded-full bg-primary-light text-primary font-bold text-sm flex items-center justify-center flex-shrink-0 cursor-pointer">
          {user?.name?.charAt(0) ?? 'ر'}
        </div>
      </div>

      {/* Title — يأخذ باقي المساحة ويمتد لليمين */}
      <div className="flex-1 text-right">
        {title && <h2 className="font-bold text-surface-on text-base truncate">{title}</h2>}
      </div>

      {/* Mobile search bar */}
      {showSearch && (
        <div className="sm:hidden absolute top-full right-0 left-0 p-3 bg-surface-container-lowest border-b border-outline-variant">
          <div className="flex items-center gap-2 bg-surface-container-low border border-outline-variant rounded-full px-3 py-2 focus-within:border-primary transition-all">
            <Search size={14} className="text-outline flex-shrink-0" />
            <input
              type="text"
              placeholder="بحث سريع..."
              className="flex-1 bg-transparent text-sm text-surface-on placeholder:text-outline outline-none text-right"
              autoFocus
            />
          </div>
        </div>
      )}

      {/* Currency Converter Modal */}
      <CurrencyConverterModal
        open={converterOpen}
        onClose={() => setConverterOpen(false)}
        rate={rate}
      />
    </header>
  )
}
