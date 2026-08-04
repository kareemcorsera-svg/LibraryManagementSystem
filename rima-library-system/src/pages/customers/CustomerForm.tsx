import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Input, Select, Button } from '@/components/ui'
import { customersService } from '@/services/customersService'
import type { Customer } from '@/types'
import { toast } from 'sonner'

const schema = z.object({
  fullName:       z.string().min(2, 'الاسم مطلوب'),
  phone:          z.string().min(10, 'رقم الهاتف غير صحيح'),
  email:          z.string().email('البريد الإلكتروني غير صحيح').optional().or(z.literal('')),
  address:        z.string().optional(),
  membershipType: z.string().min(1, 'نوع العضوية مطلوب'),
})
type FormValues = z.infer<typeof schema>

interface CustomerFormProps {
  customer?: Customer | null
  onSave: () => void
  onCancel: () => void
}

const MEMBERSHIP_OPTIONS = [
  { value: 'Standard', label: 'عادي' },
  { value: 'Silver',   label: 'فضي' },
  { value: 'Gold',     label: 'ذهبي' },
  { value: 'Platinum', label: 'بلاتيني' },
]

export function CustomerForm({ customer, onSave, onCancel }: CustomerFormProps) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: customer
      ? { 
          fullName:       customer.name,
          phone:          customer.phone ?? '',
          email:          customer.email ?? '',
          address:        customer.address ?? '',
          membershipType: customer.membershipType,
        }
      : { membershipType: 'Standard' },
  })

  async function onSubmit(data: FormValues) {
    try {
      const customerData = {
        fullName:       data.fullName,
        phone:          data.phone,
        email:          data.email || null,
        address:        data.address || null,
        membershipType: data.membershipType,
        isActive:       true,
      }

      if (customer) {
        await customersService.update(customer.id, customerData)
        toast.success('تم تحديث بيانات العميل بنجاح')
      } else {
        await customersService.create(customerData)
        toast.success('تم إضافة العميل بنجاح')
      }
      onSave()
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || error.message || 'حدث خطأ أثناء حفظ البيانات'
      toast.error(errorMsg)
      console.error('Customer save error:', error)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <Input 
        label="الاسم الكامل" 
        error={errors.fullName?.message} 
        {...register('fullName')} 
        placeholder="مثال: أحمد محمد" 
      />
      
      <Input 
        label="رقم الهاتف" 
        error={errors.phone?.message} 
        {...register('phone')} 
        placeholder="0912345678" 
        type="tel"
      />
      
      <Input 
        label="البريد الإلكتروني (اختياري)" 
        error={errors.email?.message} 
        {...register('email')} 
        placeholder="example@email.com" 
        type="email"
      />
      
      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-surface-on-variant">العنوان (اختياري)</label>
        <textarea
          rows={2}
          {...register('address')}
          placeholder="العنوان الكامل..."
          className="w-full rounded-xl border border-outline-variant bg-surface-container-lowest p-3 text-sm text-surface-on
            placeholder:text-outline outline-none transition-all resize-none
            focus:border-primary focus:ring-2 focus:ring-primary/20"
        />
      </div>

      <Select 
        label="نوع العضوية" 
        options={MEMBERSHIP_OPTIONS} 
        placeholder="اختر نوع العضوية" 
        error={errors.membershipType?.message} 
        {...register('membershipType')} 
      />

      <div className="flex gap-3 pt-2">
        <Button type="submit" variant="primary" fullWidth loading={isSubmitting}>
          {customer ? 'حفظ التعديلات' : 'إضافة العميل'}
        </Button>
        <Button type="button" variant="ghost" onClick={onCancel}>إلغاء</Button>
      </div>
    </form>
  )
}
