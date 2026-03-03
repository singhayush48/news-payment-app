import { useState, useEffect } from 'react'
import api from '../../utils/api'
import { formatCurrency } from '../../utils/format'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { TrendingUp, TrendingDown, DollarSign, Target } from 'lucide-react'

export default function AdminRevenue() {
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
  const chartData = Object.entries(monthlyRevenue).map(([month, amount]) => ({ month, amount }))
  const totalBills = (s.paidBills || 0) + (s.pendingBills || 0)
  const collectionRate = totalBills > 0 ? Math.round(((s.paidBills || 0) / totalBills) * 100) : 0

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-ink-900">Revenue Analytics</h1>
        <p className="text-ink-500 text-sm mt-1">Track your agency's financial performance</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard
          label="Total Revenue"
          value={formatCurrency(s.totalRevenue || 0)}
          icon={DollarSign}
          color="emerald"
          trend="+12%"
          positive
        />
        <KPICard
          label="Collection Rate"
          value={`${collectionRate}%`}
          icon={Target}
          color="brand"
          trend={`${s.paidBills || 0} paid`}
          positive={collectionRate >= 80}
        />
        <KPICard
          label="Paid Bills"
          value={s.paidBills || 0}
          icon={TrendingUp}
          color="emerald"
          trend="Completed"
          positive
        />
        <KPICard
          label="Pending Bills"
          value={s.pendingBills || 0}
          icon={TrendingDown}
          color="amber"
          trend="Outstanding"
          positive={false}
        />
      </div>

      {/* Bar chart */}
      <div className="card p-5">
        <h2 className="font-bold text-ink-800 mb-1">Monthly Revenue Trend</h2>
        <p className="text-sm text-ink-400 mb-5">Last 6 months</p>
        {chartData.length === 0 ? (
          <div className="h-48 flex items-center justify-center text-ink-300">
            <p>No data available yet</p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={chartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#94a3b8' }} />
              <YAxis tick={{ fontSize: 12, fill: '#94a3b8' }} tickFormatter={v => `₹${v}`} />
              <Tooltip
                formatter={(v) => [formatCurrency(v), 'Revenue']}
                contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 12 }}
              />
              <Bar dataKey="amount" fill="#2563eb" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Summary */}
      <div className="card p-5">
        <h2 className="font-bold text-ink-800 mb-4">Summary</h2>
        <div className="space-y-3">
          {[
            { label: 'Total Subscribers', value: s.totalUsers || 0 },
            { label: 'Total Bills Generated', value: totalBills },
            { label: 'Total Revenue Collected', value: formatCurrency(s.totalRevenue || 0) },
            { label: 'Average Bill Value', value: s.paidBills > 0 ? formatCurrency((s.totalRevenue || 0) / s.paidBills) : '—' },
          ].map(({ label, value }) => (
            <div key={label} className="flex justify-between items-center py-2 border-b border-ink-50 last:border-0">
              <span className="text-sm text-ink-500">{label}</span>
              <span className="font-semibold text-ink-800 text-sm">{value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function KPICard({ label, value, icon: Icon, color, trend, positive }) {
  const colorMap = {
    emerald: 'bg-emerald-50 text-emerald-600',
    brand: 'bg-brand-50 text-brand-600',
    amber: 'bg-amber-50 text-amber-600',
  }
  return (
    <div className="card p-5">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${colorMap[color]}`}>
        <Icon size={20} />
      </div>
      <p className="text-xl font-bold text-ink-900">{value}</p>
      <p className="text-xs text-ink-400 font-medium mt-1">{label}</p>
      <p className={`text-xs mt-1 font-medium ${positive ? 'text-emerald-600' : 'text-amber-600'}`}>{trend}</p>
    </div>
  )
}
