import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { motion } from 'framer-motion'
import { Eye, EyeOff, BookOpen, ArrowLeft, UserPlus } from 'lucide-react'
import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuthStore } from '@/store'
import { useNotification } from '@/hooks'
import { Button } from '@/components/ui'
import { slideUp, fadeIn } from '@/theme'

const schema = z.object({
  fullName: z.string().min(3, 'الاسم الكامل يجب أن يكون 3 أحرف على الأقل').max(150),
  username: z.string().min(3, 'اسم المستخدم يجب أن يكون 3 أحرف على الأقل').max(80)
    .regex(/^[a-zA-Z0-9_]+$/, 'أحرف إنجليزية وأرقام وشرطة سفلية فقط'),
  email:       z.string().email('صيغة البريد الإلكتروني غير صحيحة'),
  phoneNumber: z.string().optional(),
  password: z.string().min(8, 'كلمة المرور يجب أن تكون 8 أحرف على الأقل')
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&_\-#])/, 'يجب أن تحتوي على حرف كبير وصغير ورقم ورمز خاص'),
  confirmPassword: z.string(),
}).refine((d) => d.password === d.confirmPassword, {
  message: 'كلمتا المرور غير متطابقتين',
  path: ['confirmPassword'],
})

type FormValues = z.infer<typeof schema>

export function RegisterPage() {
  const navigate = useNavigate()
  const notify   = useNotification()

  // store.register ≠ useForm.register — rename form one to avoid conflict
  const { register: storeRegister, isLoading, clearError } = useAuthStore()
  const [showPass, setShowPass]       = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)

  const { register: formField, handleSubmit, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
  })

  async function onSubmit(data: FormValues) {
    clearError()
    try {
      await storeRegister({
        fullName:    data.fullName,
        username:    data.username,
        email:       data.email,
        phoneNumber: data.phoneNumber,
        password:    data.password,
        roleId:      3,
      })
      notify.success('تم إنشاء الحساب بنجاح! مرحباً بك في مكتبة ريما')
      navigate('/dashboard')
    } catch (err: any) {
      notify.error(err.message ?? 'حدث خطأ أثناء إنشاء الحساب')
    }
  }

  return (
    <div className="w-full max-w-5xl mx-auto">
      <motion.div
        variants={fadeIn} initial="hidden" animate="visible"
        className="grid md:grid-cols-2 rounded-3xl overflow-hidden shadow-modal border border-outline-variant"
      >
        {/* ── Brand panel ──────────────────────────────────── */}
        <div className="hidden md:flex flex-col justify-between p-10 bg-primary relative overflow-hidden order-2">
          <div className="absolute top-[-60px] left-[-60px] w-64 h-64 bg-white/5 rounded-full pointer-events-none" />
          <div className="absolute bottom-[-40px] right-[-40px] w-48 h-48 bg-secondary-container/20 rounded-full pointer-events-none" />

          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-2xl bg-secondary-container flex items-center justify-center flex-shrink-0">
                <BookOpen size={22} className="text-secondary" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-secondary-fixed">مكتبة ريما</h1>
                <p className="text-xs text-white/60">Al-Kafr · Al-Suwayda · Syria</p>
              </div>
            </div>
            <h2 className="text-3xl font-bold text-white leading-snug mb-3">
              انضم إلى<br />فريق ريما
            </h2>
            <p className="text-white/70 text-sm leading-relaxed max-w-xs">
              أنشئ حسابك للوصول إلى لوحة إدارة المبيعات والمخزون والعملاء.
            </p>
          </div>

          <div className="relative z-10 flex items-center gap-3 bg-white/10 rounded-2xl p-4">
            <div className="w-10 h-10 rounded-xl bg-secondary-container flex items-center justify-center flex-shrink-0">
              <UserPlus size={18} className="text-secondary" />
            </div>
            <div>
              <p className="text-white text-sm font-semibold">حساب جديد</p>
              <p className="text-white/60 text-xs">الوصول الفوري بعد التسجيل</p>
            </div>
          </div>
        </div>

        {/* ── Form panel ───────────────────────────────────── */}
        <div className="bg-surface-container-lowest p-8 md:p-10 order-1 flex flex-col justify-center">
          <div className="flex md:hidden justify-center mb-6">
            <div className="w-14 h-14 rounded-2xl bg-primary flex items-center justify-center shadow-glow-primary">
              <BookOpen size={24} className="text-white" />
            </div>
          </div>

          <motion.div variants={slideUp} initial="hidden" animate="visible">
            <h2 className="text-2xl font-bold text-surface-on mb-1 text-right">إنشاء حساب جديد</h2>
            <p className="text-sm text-outline text-right mb-6">أدخل بياناتك لإنشاء حسابك في نظام مكتبة ريما</p>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>

              {/* Full Name */}
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-surface-on-variant text-right">الاسم الكامل</label>
                <input type="text" placeholder="مثال: ريما العلي" autoComplete="name"
                  {...formField('fullName')}
                  className="h-12 w-full rounded-xl border border-outline-variant bg-surface-container-low px-4 text-sm text-surface-on placeholder:text-outline text-right outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
                {errors.fullName && <p className="text-xs text-error text-right">{errors.fullName.message}</p>}
              </div>

              {/* Username */}
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-surface-on-variant text-right">اسم المستخدم</label>
                <input type="text" placeholder="مثال: reema_2024" autoComplete="username"
                  {...formField('username')}
                  className="h-12 w-full rounded-xl border border-outline-variant bg-surface-container-low px-4 text-sm text-surface-on placeholder:text-outline text-right outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
                {errors.username && <p className="text-xs text-error text-right">{errors.username.message}</p>}
              </div>

              {/* Email */}
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-surface-on-variant text-right">البريد الإلكتروني</label>
                <input type="email" placeholder="example@reema.sy" autoComplete="email"
                  {...formField('email')}
                  className="h-12 w-full rounded-xl border border-outline-variant bg-surface-container-low px-4 text-sm text-surface-on placeholder:text-outline text-right outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
                {errors.email && <p className="text-xs text-error text-right">{errors.email.message}</p>}
              </div>

              {/* Phone */}
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-surface-on-variant text-right">
                  رقم الهاتف <span className="text-outline font-normal">(اختياري)</span>
                </label>
                <input type="tel" placeholder="+963 93 xxx xxxx" autoComplete="tel"
                  {...formField('phoneNumber')}
                  className="h-12 w-full rounded-xl border border-outline-variant bg-surface-container-low px-4 text-sm text-surface-on placeholder:text-outline text-right outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
              </div>

              {/* Password */}
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-surface-on-variant text-right">كلمة المرور</label>
                <div className="relative">
                  <input type={showPass ? 'text' : 'password'} placeholder="مثال: Reema@2024" autoComplete="new-password"
                    {...formField('password')}
                    className="h-12 w-full rounded-xl border border-outline-variant bg-surface-container-low px-4 pl-11 text-sm text-surface-on placeholder:text-outline text-right outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
                  <button type="button" onClick={() => setShowPass(v => !v)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-outline hover:text-surface-on">
                    {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                <p className="text-xs text-outline text-right">حرف كبير + صغير + رقم + رمز (@!#$) — مثال: Reema@2024</p>
                {errors.password && <p className="text-xs text-error text-right">{errors.password.message}</p>}
              </div>

              {/* Confirm Password */}
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-surface-on-variant text-right">تأكيد كلمة المرور</label>
                <div className="relative">
                  <input type={showConfirm ? 'text' : 'password'} placeholder="أعد إدخال كلمة المرور" autoComplete="new-password"
                    {...formField('confirmPassword')}
                    className="h-12 w-full rounded-xl border border-outline-variant bg-surface-container-low px-4 pl-11 text-sm text-surface-on placeholder:text-outline text-right outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
                  <button type="button" onClick={() => setShowConfirm(v => !v)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-outline hover:text-surface-on">
                    {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {errors.confirmPassword && <p className="text-xs text-error text-right">{errors.confirmPassword.message}</p>}
              </div>

              <Button type="submit" variant="primary" size="lg" fullWidth loading={isLoading}
                icon={<ArrowLeft size={18} />} iconPosition="left">
                إنشاء الحساب
              </Button>
            </form>

            <p className="text-center text-sm text-outline mt-5">
              لديك حساب بالفعل؟{' '}
              <Link to="/login" className="text-primary font-semibold hover:underline">
                تسجيل الدخول
              </Link>
            </p>
          </motion.div>
        </div>
      </motion.div>
    </div>
  )
}
