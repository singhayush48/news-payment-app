import { useState, useEffect } from 'react'
import api from '../../utils/api'
import { formatCurrency } from '../../utils/format'
import { Users, FileText, TrendingUp, AlertCircle, CheckCircle2, Clock } from 'lucide-react'

export default function AdminDashboard() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/admin/stats')
      .then(res => setStats(res.data))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="flex justify-center py-12">
      <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  const s = stats?.stats || {}
  const monthlyRevenue = stats?.monthlyRevenue || {}

  const statCards = [
    { label: 'Total Users', value: s.totalUsers, icon: Users, color: 'brand' },
    { label: 'Total Revenue', value: formatCurrency(s.totalRevenue || 0), icon: TrendingUp, color: 'emerald' },
    { label: 'Paid Bills', value: s.paidBills, icon: CheckCircle2, color: 'emerald' },
    { label: 'Pending Bills', value: s.pendingBills, icon: AlertCircle, color: 'amber' },
  ]

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-ink-900">Dashboard</h1>
        <p className="text-ink-500 text-sm mt-1">Overview of your agency</p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map(({ label, value, icon: Icon, color }) => {
          const colorMap = {
            brand: 'bg-brand-50 text-brand-600',
            emerald: 'bg-emerald-50 text-emerald-600',
            amber: 'bg-amber-50 text-amber-600',
          }
          return (
            <div key={label} className="card p-5">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${colorMap[color]}`}>
                <Icon size={20} />
              </div>
              <p className="text-2xl font-bold text-ink-900">{value ?? '—'}</p>
              <p className="text-xs text-ink-400 font-medium mt-1">{label}</p>
            </div>
          )
        })}
      </div>

      {/* Monthly Revenue */}
      <div className="card p-5">
        <h2 className="font-bold text-ink-800 mb-4">Monthly Revenue</h2>
        {Object.keys(monthlyRevenue).length === 0 ? (
          <p className="text-ink-400 text-sm">No revenue data yet</p>
        ) : (
          <div className="space-y-3">
            {Object.entries(monthlyRevenue).map(([month, amount]) => {
              const max = Math.max(...Object.values(monthlyRevenue))
              const pct = max > 0 ? (amount / max) * 100 : 0
              return (
                <div key={month} className="flex items-center gap-4">
                  <span className="text-sm text-ink-500 w-16 flex-shrink-0">{month}</span>
                  <div className="flex-1 bg-ink-100 rounded-full h-2">
                    <div
                      className="bg-brand-500 h-2 rounded-full transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="text-sm font-semibold text-ink-700 w-24 text-right flex-shrink-0">
                    {formatCurrency(amount)}
                  </span>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Quick links */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { label: 'Manage Users', desc: 'View and manage subscribers', href: '/admin/users', icon: Users, color: 'bg-brand-50' },
          { label: 'Generate Bills', desc: 'Create monthly bills', href: '/admin/bills', icon: FileText, color: 'bg-violet-50' },
          { label: 'Revenue Report', desc: 'Analytics and trends', href: '/admin/revenue', icon: TrendingUp, color: 'bg-emerald-50' },
        ].map(({ label, desc, href, icon: Icon, color }) => (
          <a key={href} href={href} className={`card p-5 hover:shadow-md transition-shadow ${color}`}>
            <Icon size={24} className="text-ink-600 mb-3" />
            <p className="font-semibold text-ink-800">{label}</p>
            <p className="text-xs text-ink-500 mt-1">{desc}</p>
          </a>
        ))}
      </div>
    </div>
  )
}
