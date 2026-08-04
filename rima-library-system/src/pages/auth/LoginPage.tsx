import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { motion } from 'framer-motion'
import { Eye, EyeOff, BookOpen, ArrowLeft, Fingerprint } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store'
import { useNotification } from '@/hooks'
import { Button } from '@/components/ui'
import { slideUp, fadeIn } from '@/theme'

const schema = z.object({
  username: z.string().min(1, 'أدخل اسم المستخدم'),
  password: z.string().min(1, 'أدخل كلمة المرور'),
  remember: z.boolean().optional(),
})
type FormValues = z.infer<typeof schema>

export function LoginPage() {
  const { login, isLoading } = useAuthStore()
  const notify = useNotification()
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)

  const { register, handleSubmit, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
  })

  async function onSubmit(data: FormValues) {
    try {
      await login({ username: data.username, password: data.password })
      notify.success('مرحباً بك في مكتبة ريما')
      navigate('/dashboard')
    } catch {
      notify.error('اسم المستخدم أو كلمة المرور غير صحيحة')
    }
  }

  return (
    <div className="w-full max-w-5xl mx-auto">
      <motion.div
        variants={fadeIn}
        initial="hidden"
        animate="visible"
        className="grid md:grid-cols-2 rounded-3xl overflow-hidden shadow-modal border border-outline-variant"
      >
        {/* Brand panel */}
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
              الإدارة الذكية<br />لمكتبتك
            </h2>
            <p className="text-white/70 text-sm leading-relaxed max-w-xs">
              تتبع المبيعات، المخزون، العملاء والتقارير — كل شيء في مكان واحد.
            </p>
          </div>

          <div className="relative z-10 flex items-center gap-3 bg-white/10 rounded-2xl p-4">
            <div className="w-10 h-10 rounded-xl bg-secondary-container flex items-center justify-center flex-shrink-0">
              <span className="text-secondary font-bold text-lg">📊</span>
            </div>
            <div>
              <p className="text-white text-sm font-semibold">إحصائيات فورية</p>
              <p className="text-white/60 text-xs">تتبع مبيعاتك لحظة بلحظة</p>
            </div>
          </div>
        </div>

        {/* Form panel */}
        <div className="bg-surface-container-lowest p-8 md:p-10 order-1 flex flex-col justify-center">
          <div className="flex md:hidden justify-center mb-8">
            <div className="w-16 h-16 rounded-2xl bg-primary flex items-center justify-center shadow-glow-primary">
              <BookOpen size={28} className="text-white" />
            </div>
          </div>

          <motion.div variants={slideUp} initial="hidden" animate="visible">
            <h2 className="text-2xl font-bold text-surface-on mb-1 text-right">تسجيل الدخول</h2>
            <p className="text-sm text-outline text-right mb-8">
              مرحباً بك مجدداً في نظام إدارة مكتبة ريما
            </p>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
              {/* Username */}
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-surface-on-variant text-right">اسم المستخدم</label>
                <input
                  type="text"
                  placeholder="أدخل اسم المستخدم"
                  autoComplete="username"
                  {...register('username')}
                  className="h-12 w-full rounded-xl border border-outline-variant bg-surface-container-low
                    px-4 text-sm text-surface-on placeholder:text-outline text-right
                    outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
                {errors.username && (
                  <p className="text-xs text-error text-right">{errors.username.message}</p>
                )}
              </div>

              {/* Password */}
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-surface-on-variant text-right">كلمة المرور</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    autoComplete="current-password"
                    {...register('password')}
                    className="h-12 w-full rounded-xl border border-outline-variant bg-surface-container-low
                      px-4 pl-11 text-sm text-surface-on placeholder:text-outline text-right
                      outline-none transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-outline hover:text-surface-on transition-colors"
                    aria-label="إظهار/إخفاء كلمة المرور"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {errors.password && (
                  <p className="text-xs text-error text-right">{errors.password.message}</p>
                )}
              </div>

              {/* Remember + forgot */}
              <div className="flex items-center justify-between flex-row-reverse">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    {...register('remember')}
                    className="w-4 h-4 rounded border-outline-variant text-primary focus:ring-primary/20"
                  />
                  <span className="text-sm text-surface-on-variant">تذكرني</span>
                </label>
                <button type="button" className="text-sm text-primary hover:underline font-medium">
                  نسيت كلمة المرور؟
                </button>
              </div>

              <Button
                type="submit"
                variant="primary"
                size="lg"
                fullWidth
                loading={isLoading}
                icon={<ArrowLeft size={18} />}
                iconPosition="left"
              >
                دخول إلى النظام
              </Button>
            </form>

            <div className="flex items-center gap-3 my-6">
              <div className="flex-1 h-px bg-outline-variant" />
              <span className="text-xs text-outline uppercase tracking-wide">الوصول السريع</span>
              <div className="flex-1 h-px bg-outline-variant" />
            </div>

            <div className="flex justify-center gap-3">
              <button
                type="button"
                className="w-11 h-11 rounded-full border border-outline-variant bg-surface-container-high
                  flex items-center justify-center hover:bg-secondary-container transition-all"
                aria-label="بصمة الإصبع"
              >
                <Fingerprint size={18} className="text-outline" />
              </button>
            </div>

            <p className="text-center text-sm text-outline mt-6">
              ليس لديك حساب؟{' '}
              <Link to="/register" className="text-primary font-semibold hover:underline">
                إنشاء حساب جديد
              </Link>
            </p>
          </motion.div>
        </div>
      </motion.div>
    </div>
  )
}
