import { useState } from 'react'
import { Save, Store, User, Bell, Palette, Receipt, Shield } from 'lucide-react'
import { AnimatedPage } from '@/components/layout/AnimatedPage'
import { Button, Card, PageHeader, Switch, Input } from '@/components/ui'
import { STORE_INFO } from '@/constants'
import { useAuthStore, useThemeStore } from '@/store'
import { useNotification } from '@/hooks'
import { BRAND_COLORS } from '@/store/themeStore'

type Tab = 'account' | 'store' | 'notifications' | 'appearance' | 'tax' | 'security'

const TABS: { id: Tab; labelAr: string; icon: React.ReactNode }[] = [
  { id: 'account',       labelAr: 'الحساب',       icon: <User size={16} /> },
  { id: 'store',         labelAr: 'المتجر',        icon: <Store size={16} /> },
  { id: 'notifications', labelAr: 'الإشعارات',    icon: <Bell size={16} /> },
  { id: 'appearance',    labelAr: 'المظهر',        icon: <Palette size={16} /> },
  { id: 'tax',           labelAr: 'الضرائب',      icon: <Receipt size={16} /> },
  { id: 'security',      labelAr: 'الأمان',        icon: <Shield size={16} /> },
]

export function SettingsPage() {
  const notify             = useNotification()
  const { user }           = useAuthStore()
  const { mode, brandColor, setMode, setBrandColor } = useThemeStore()
  const [activeTab, setActiveTab] = useState<Tab>('account')
  const [notifs, setNotifs] = useState({
    lowStock:    true,
    newSale:     true,
    newCustomer: false,
    dailyReport: true,
  })

  function save() { notify.success('تم حفظ الإعدادات بنجاح') }

  return (
    <AnimatedPage>
      <PageHeader
        title="إعدادات النظام"
        subtitle="إدارة إعدادات مكتبة ريما"
        actions={
          <Button variant="primary" size="sm" icon={<Save size={15} />} onClick={save}>
            حفظ التغييرات
          </Button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">

        {/* ── Tab sidebar ── */}
        <div className="lg:col-span-1">
          <Card padding="sm">
            <nav className="space-y-1">
              {TABS.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex flex-row-reverse items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    activeTab === tab.id
                      ? 'bg-primary-light text-primary'
                      : 'text-outline hover:bg-surface-container-low hover:text-surface-on'
                  }`}
                >
                  {tab.icon}
                  <span>{tab.labelAr}</span>
                </button>
              ))}
            </nav>
          </Card>
        </div>

        {/* ── Content area ── */}
        <div className="lg:col-span-3 space-y-5">

          {/* Account */}
          {activeTab === 'account' && (
            <Card>
              <h3 className="font-bold text-surface-on text-base mb-5 text-right">إعدادات الحساب</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input label="الاسم الكامل"        defaultValue={user?.name} />
                <Input label="البريد الإلكتروني"  type="email" defaultValue={user?.email} />
                <Input label="رقم الهاتف"          type="tel" placeholder="+963 93 ..." />
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium text-surface-on-variant">كلمة المرور</label>
                  <input
                    type="password"
                    defaultValue="••••••••"
                    className="h-11 rounded-xl border border-outline-variant bg-surface-container-low px-4
                      text-sm text-surface-on outline-none
                      focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                  />
                </div>
              </div>
              <Button variant="primary" size="sm" className="mt-5" onClick={save}>
                حفظ بيانات الحساب
              </Button>
            </Card>
          )}

          {/* Store */}
          {activeTab === 'store' && (
            <Card>
              <h3 className="font-bold text-surface-on text-base mb-5 text-right">تفاصيل المتجر</h3>
              <div className="space-y-4">
                {[
                  { label: 'اسم المتجر',       value: STORE_INFO.nameAr },
                  { label: 'الرقم الضريبي',    value: STORE_INFO.taxNumber },
                  { label: 'العنوان',           value: STORE_INFO.address },
                  { label: 'رقم الهاتف',        value: STORE_INFO.phone },
                  { label: 'البريد الإلكتروني', value: STORE_INFO.email },
                ].map((f) => (
                  <Input key={f.label} label={f.label} defaultValue={f.value} />
                ))}
              </div>
              <Button variant="primary" size="sm" className="mt-5" onClick={save}>
                حفظ معلومات المتجر
              </Button>
            </Card>
          )}

          {/* Notifications */}
          {activeTab === 'notifications' && (
            <Card>
              <h3 className="font-bold text-surface-on text-base mb-5 text-right">إعدادات الإشعارات</h3>
              <div className="space-y-5">
                {[
                  { key: 'lowStock'    as const, label: 'تنبيه مخزون منخفض',  desc: 'احصل على تنبيه عند نفاد مخزون أي منتج' },
                  { key: 'newSale'     as const, label: 'تنبيه مبيعة جديدة',  desc: 'إشعار فوري عند إتمام أي عملية بيع' },
                  { key: 'newCustomer' as const, label: 'عميل جديد',            desc: 'تنبيه عند تسجيل عميل جديد' },
                  { key: 'dailyReport' as const, label: 'التقرير اليومي',       desc: 'ملخص يومي لأداء المتجر' },
                ].map((item) => (
                  <div key={item.key} className="flex items-center justify-between flex-row-reverse py-3 border-b border-outline-variant last:border-0">
                    <div className="text-right">
                      <p className="text-sm font-semibold text-surface-on">{item.label}</p>
                      <p className="text-xs text-outline mt-0.5">{item.desc}</p>
                    </div>
                    <Switch
                      checked={notifs[item.key]}
                      onChange={(v) => setNotifs((n) => ({ ...n, [item.key]: v }))}
                    />
                  </div>
                ))}
              </div>
            </Card>
          )}

          {/* Appearance */}
          {activeTab === 'appearance' && (
            <Card>
              <h3 className="font-bold text-surface-on text-base mb-5 text-right">تفضيلات المظهر</h3>

              {/* Mode selector */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
                {([
                  { id: 'light' as const, label: 'فاتح', desc: 'السمة الفاتحة (افتراضي)', icon: '☀️' },
                  { id: 'dark'  as const, label: 'داكن', desc: 'سمة داكنة للعمل الليلي', icon: '🌙' },
                ]).map((theme) => {
                  const active = mode === theme.id
                  return (
                    <button
                      key={theme.id}
                      onClick={() => setMode(theme.id)}
                      className={`flex items-center gap-4 p-4 rounded-2xl border-2 text-right transition-all ${
                        active
                          ? 'border-primary bg-primary-light/20'
                          : 'border-outline-variant hover:border-primary/40'
                      }`}
                    >
                      <span className="text-2xl flex-shrink-0">{theme.icon}</span>
                      <div>
                        <p className="font-bold text-surface-on text-sm">{theme.label}</p>
                        <p className="text-xs text-outline">{theme.desc}</p>
                      </div>
                      {active && (
                        <span className="mr-auto text-primary text-lg">✓</span>
                      )}
                    </button>
                  )
                })}
              </div>

              {/* Brand color selector */}
              <p className="text-sm font-semibold text-surface-on text-right mb-3">لون العلامة التجارية</p>
              <div className="flex gap-3 flex-row-reverse flex-wrap">
                {BRAND_COLORS.map((c) => {
                  const active = brandColor === c.value
                  return (
                    <button
                      key={c.value}
                      onClick={() => setBrandColor(c.value)}
                      title={c.label}
                      aria-label={c.label}
                      className={`w-9 h-9 rounded-full border-4 transition-all hover:scale-110 ${
                        active ? 'border-surface-on scale-110' : 'border-transparent'
                      }`}
                      style={{ background: c.value }}
                    />
                  )
                })}
              </div>

              {/* Active color label */}
              <p className="text-xs text-outline text-right mt-3">
                اللون النشط: {BRAND_COLORS.find(c => c.value === brandColor)?.label ?? brandColor}
              </p>
            </Card>
          )}

          {/* Tax */}
          {activeTab === 'tax' && (
            <Card>
              <h3 className="font-bold text-surface-on text-base mb-5 text-right">إعدادات الضرائب والفواتير</h3>
              <div className="space-y-4">
                <Input label="نسبة ضريبة القيمة المضافة (%)" type="number" defaultValue="15" min={0} max={100} />
                <Input label="بادئة رقم الفاتورة"              defaultValue="INV-" />
                <Input label="رقم الفاتورة التالية"            type="number" defaultValue="99043" />
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium text-surface-on-variant text-right">
                    ملاحظة الفاتورة الافتراضية
                  </label>
                  <textarea
                    rows={3}
                    defaultValue="شكراً لتسوّقكم من مكتبة ريما — نسعد دائماً بخدمتكم"
                    className="w-full rounded-xl border border-outline-variant bg-surface-container-low p-3
                      text-sm text-surface-on text-right placeholder:text-outline
                      outline-none resize-none
                      focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                  />
                </div>
              </div>
              <Button variant="primary" size="sm" className="mt-5" onClick={save}>
                حفظ إعدادات الضرائب
              </Button>
            </Card>
          )}

          {/* Security */}
          {activeTab === 'security' && (
            <Card>
              <h3 className="font-bold text-surface-on text-base mb-5 text-right">الأمان والصلاحيات</h3>
              <div className="space-y-3 mb-5">
                {[
                  { time: 'منذ 12 دقيقة', action: 'تسجيل دخول ناجح',        user: 'ريما العلي',  ip: '192.168.1.45', icon: '✅' },
                  { time: 'منذ 4 ساعات',  action: 'تعديل أسعار المنتجات',   user: 'أحمد محمود', ip: '192.168.1.52', icon: '✏️' },
                  { time: 'أمس',          action: 'تصدير تقرير المبيعات',   user: 'ريما العلي',  ip: '192.168.1.45', icon: '📥' },
                ].map((log, i) => (
                  <div key={i} className="flex flex-row-reverse items-center justify-between p-3 bg-surface-container-low rounded-xl">
                    <div className="flex flex-row-reverse items-center gap-3">
                      <span className="text-xl">{log.icon}</span>
                      <div className="text-right">
                        <p className="text-sm font-semibold text-surface-on">{log.action}</p>
                        <p className="text-xs text-outline">{log.user} · {log.time}</p>
                      </div>
                    </div>
                    <span className="text-xs text-outline font-mono">{log.ip}</span>
                  </div>
                ))}
              </div>
              <Button variant="outline" size="sm">عرض سجل النشاطات الكامل</Button>
            </Card>
          )}
        </div>
      </div>
    </AnimatedPage>
  )
}
