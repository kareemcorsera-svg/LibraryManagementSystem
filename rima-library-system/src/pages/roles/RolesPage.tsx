import { useState } from 'react'
import { motion } from 'framer-motion'
import { Shield, Users, Plus, Save } from 'lucide-react'
import { AnimatedPage } from '@/components/layout/AnimatedPage'
import { Button, Card, PageHeader, Badge } from '@/components/ui'
import { DEFAULT_ROLES } from '@/constants'
import { staggerContainer, listItem } from '@/theme'
import type { Role, PermissionModule, PermissionAction } from '@/types'
import { useNotification } from '@/hooks'

const MODULE_LABELS: Record<PermissionModule, string> = {
  dashboard: 'لوحة القيادة',
  products:  'إدارة المنتجات',
  inventory: 'إدارة المخزون',
  sales:     'نقطة البيع',
  customers: 'العملاء',
  suppliers: 'الموردون',
  reports:   'التقارير',
  settings:  'الإعدادات',
  roles:     'الصلاحيات',
}

const ACTION_LABELS: Record<PermissionAction, string> = {
  view:   'عرض',
  create: 'إضافة',
  edit:   'تعديل',
  delete: 'حذف',
  export: 'تصدير',
}

const ALL_MODULES = Object.keys(MODULE_LABELS) as PermissionModule[]
const ALL_ACTIONS = Object.keys(ACTION_LABELS) as PermissionAction[]

export function RolesPage() {
  const notify = useNotification()
  const [selectedRole, setSelectedRole] = useState<Role>(DEFAULT_ROLES[0])

  function hasPermission(module: PermissionModule, action: PermissionAction) {
    return selectedRole.permissions.some((p) => p.module === module && p.actions.includes(action))
  }

  function togglePermission(module: PermissionModule, action: PermissionAction) {
    const existing = selectedRole.permissions.find((p) => p.module === module)
    let newPerms = [...selectedRole.permissions]

    if (existing) {
      const has = existing.actions.includes(action)
      const newActions = has
        ? existing.actions.filter((a) => a !== action)
        : [...existing.actions, action]
      newPerms = newPerms.map((p) => p.module === module ? { ...p, actions: newActions } : p)
      if (newActions.length === 0) newPerms = newPerms.filter((p) => p.module !== module)
    } else {
      newPerms.push({ module, actions: [action] })
    }

    setSelectedRole((r) => ({ ...r, permissions: newPerms }))
  }

  return (
    <AnimatedPage>
      <PageHeader
        title="أدوار المستخدمين والصلاحيات"
        subtitle="إدارة وصول موظفي مكتبة ريما"
        actions={
          <Button variant="primary" size="sm" icon={<Plus size={15} />}>إضافة دور جديد</Button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* Roles list */}
        <div className="lg:col-span-4 space-y-3">
          <h3 className="text-sm font-semibold text-outline text-right px-1">الأدوار الحالية</h3>
          <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="space-y-3">
            {DEFAULT_ROLES.map((role) => (
              <motion.div key={role.id} variants={listItem}>
                <button
                  onClick={() => setSelectedRole(role)}
                  className={`w-full text-right p-4 rounded-2xl border-2 transition-all ${
                    selectedRole.id === role.id
                      ? 'border-primary bg-primary-light/30 shadow-sm'
                      : 'border-outline-variant bg-surface-container-lowest hover:border-primary/40'
                  }`}
                >
                  <div className="flex items-start justify-between flex-row-reverse">
                    <div className="flex items-center gap-3 flex-row-reverse">
                      <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${
                        selectedRole.id === role.id ? 'bg-primary text-white' : 'bg-surface-container-highest text-primary'
                      }`}>
                        <Shield size={20} />
                      </div>
                      <div>
                        <p className="font-bold text-surface-on text-sm">{role.nameAr}</p>
                        <p className="text-xs text-outline mt-0.5">{role.description}</p>
                      </div>
                    </div>
                    {selectedRole.id === role.id && <Badge variant="primary">نشط</Badge>}
                  </div>
                  <div className="flex items-center gap-2 mt-3 flex-row-reverse">
                    <Badge variant="neutral">
                      <Users size={11} className="ml-1" />
                      {role.userCount} موظف
                    </Badge>
                    <Badge variant="neutral">
                      {role.permissions.reduce((s, p) => s + p.actions.length, 0)} صلاحية
                    </Badge>
                  </div>
                </button>
              </motion.div>
            ))}
          </motion.div>
        </div>

        {/* Permissions configurator */}
        <div className="lg:col-span-8">
          <Card padding="none" className="overflow-hidden">
            <div className="flex items-center justify-between flex-row-reverse px-6 py-4 border-b border-outline-variant bg-surface-container-low">
              <div className="text-right">
                <h3 className="font-bold text-primary text-sm">صلاحيات الدور: {selectedRole.nameAr}</h3>
                <p className="text-xs text-outline mt-0.5">تحكم في ما يمكن لهذا الدور القيام به</p>
              </div>
              <div className="flex gap-2">
                <Button variant="ghost" size="sm" onClick={() => notify.info('تم تحديد الكل')}>تحديد الكل</Button>
                <Button variant="secondary" size="sm" icon={<Save size={14} />} onClick={() => notify.success('تم حفظ الصلاحيات')}>
                  حفظ
                </Button>
              </div>
            </div>

            <div className="overflow-y-auto max-h-[520px] p-5 space-y-6">
              {ALL_MODULES.map((module) => (
                <div key={module}>
                  <h4 className="font-bold text-surface-on text-sm mb-3 text-right flex items-center gap-2 flex-row-reverse">
                    <Shield size={15} className="text-primary" />
                    {MODULE_LABELS[module]}
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {ALL_ACTIONS.map((action) => {
                      const checked = hasPermission(module, action)
                      return (
                        <label
                          key={action}
                          className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-all ${
                            checked
                              ? 'border-primary/30 bg-primary-light/20'
                              : 'border-outline-variant bg-surface-container-lowest hover:bg-surface-container-low'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => togglePermission(module, action)}
                            className="w-4 h-4 rounded border-outline text-primary focus:ring-primary/20 focus:ring-2"
                          />
                          <div className="text-right flex-1 mr-3">
                            <p className="text-sm font-semibold text-surface-on">{ACTION_LABELS[action]}</p>
                          </div>
                        </label>
                      )
                    })}
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Employees table */}
          <Card className="mt-5">
            <h3 className="font-bold text-surface-on text-sm mb-4 text-right">الموظفون المعيّنون لهذا الدور</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-right">
                <thead className="bg-surface-container-low">
                  <tr>
                    {['الموظف','الدور','تاريخ الانضمام','الحالة','الإجراءات'].map((h) => (
                      <th key={h} className="px-4 py-2.5 text-xs font-semibold text-outline">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/40">
                  {[
                    { name: 'ريما العلي',  email: 'rima@rima.sy',  role: 'مدير النظام',   date: '2018-01-01', online: true  },
                    { name: 'أحمد محمود', email: 'ahmed@rima.sy', role: 'كاشير',           date: '2021-03-15', online: false },
                    { name: 'سارة العمر', email: 'sara@rima.sy',  role: 'مسؤول المخزن',  date: '2022-06-01', online: true  },
                  ].map((emp) => (
                    <tr key={emp.email} className="hover:bg-surface-container-low transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex flex-row-reverse items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-secondary-container flex items-center justify-center text-secondary font-bold text-sm">
                            {emp.name.charAt(0)}
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-surface-on">{emp.name}</p>
                            <p className="text-xs text-outline">{emp.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3"><Badge variant="primary" className="text-xs">{emp.role}</Badge></td>
                      <td className="px-4 py-3 text-xs text-surface-on-variant">{emp.date}</td>
                      <td className="px-4 py-3">
                        <Badge variant={emp.online ? 'success' : 'neutral'} dot>
                          {emp.online ? 'متصل' : 'غير متصل'}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <Button variant="ghost" size="sm">تعديل</Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      </div>
    </AnimatedPage>
  )
}
