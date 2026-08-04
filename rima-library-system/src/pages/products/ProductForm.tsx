import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Input, Select, Button } from '@/components/ui'
import { CATEGORIES } from '@/constants'
import { productsService } from '@/services/productsService'
import type { Product } from '@/types'
import { toast } from 'sonner'

const schema = z.object({
  name:        z.string().min(2, 'الاسم مطلوب'),
  sku:         z.string().min(1, 'كود المنتج مطلوب'),
  barcode:     z.string().optional(),
  categoryId:  z.string().min(1, 'التصنيف مطلوب'),
  price:       z.coerce.number().min(0.01, 'السعر يجب أن يكون أكبر من 0'),
  costPrice:   z.coerce.number().min(0),
  stock:       z.coerce.number().min(0),
  minStock:    z.coerce.number().min(0),
  unit:        z.string().min(1, 'الوحدة مطلوبة'),
  description: z.string().optional(),
})
type FormValues = z.infer<typeof schema>

interface ProductFormProps {
  product?: Product | null
  onSave: () => void
  onCancel: () => void
}

export function ProductForm({ product, onSave, onCancel }: ProductFormProps) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: product
      ? { name: product.name, sku: product.sku, barcode: product.barcode ?? '', categoryId: product.categoryId, price: product.price, costPrice: product.costPrice, stock: product.stock, minStock: product.minStock, unit: product.unit, description: product.description ?? '' }
      : { unit: 'قطعة', minStock: 10 },
  })

  async function onSubmit(data: FormValues) {
    try {
      const productData = {
        name:        data.name,
        sku:         data.sku,
        barcode:     data.barcode || null,
        categoryId:  parseInt(data.categoryId),
        description: data.description || null,
        price:       data.price,
        costPrice:   data.costPrice,
        stock:       data.stock,
        minStock:    data.minStock,
        unit:        data.unit,
        imageUrl:    null, // TODO: Image upload
        isActive:    true,
      }

      if (product) {
        await productsService.update(product.id, productData)
        toast.success('تم تحديث المنتج بنجاح')
      } else {
        await productsService.create(productData)
        toast.success('تم إضافة المنتج بنجاح')
      }
      onSave()
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || error.message || 'حدث خطأ أثناء حفظ المنتج'
      toast.error(errorMsg)
      console.error('Product save error:', error)
    }
  }

  const categoryOptions = CATEGORIES.map((c) => ({ value: c.id, label: c.nameAr }))

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <Input label="اسم المنتج"        error={errors.name?.message}      {...register('name')}        placeholder="مثال: طقم أقلام رسم" />
      <div className="grid grid-cols-2 gap-3">
        <Input label="كود المنتج (SKU)" error={errors.sku?.message}     {...register('sku')}         placeholder="PEN-001" />
        <Input label="الباركود"         error={errors.barcode?.message}  {...register('barcode')}     placeholder="6281234..." />
      </div>
      <Select label="التصنيف" options={categoryOptions} placeholder="اختر تصنيفاً" error={errors.categoryId?.message} {...register('categoryId')} />
      <div className="grid grid-cols-2 gap-3">
        <Input label="سعر البيع (ل.س)"    type="number" min={0} error={errors.price?.message}     {...register('price')} />
        <Input label="سعر التكلفة (ل.س)"  type="number" min={0} error={errors.costPrice?.message} {...register('costPrice')} />
      </div>
      <div className="grid grid-cols-3 gap-3">
        <Input label="المخزون"   type="number" min={0} error={errors.stock?.message}    {...register('stock')} />
        <Input label="حد التنبيه" type="number" min={0} error={errors.minStock?.message} {...register('minStock')} />
        <Input label="الوحدة"    error={errors.unit?.message}  {...register('unit')} placeholder="قطعة" />
      </div>
      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-surface-on-variant">الوصف (اختياري)</label>
        <textarea
          rows={3}
          {...register('description')}
          placeholder="وصف مختصر للمنتج..."
          className="w-full rounded-xl border border-outline-variant bg-surface-container-lowest p-3 text-sm text-surface-on
            placeholder:text-outline outline-none transition-all resize-none
            focus:border-primary focus:ring-2 focus:ring-primary/20"
        />
      </div>
      <div className="flex gap-3 pt-2">
        <Button type="submit" variant="primary" fullWidth loading={isSubmitting}>
          {product ? 'حفظ التعديلات' : 'إضافة المنتج'}
        </Button>
        <Button type="button" variant="ghost" onClick={onCancel}>إلغاء</Button>
      </div>
    </form>
  )
}
