import { useState, useEffect } from 'react'
import api from '../../utils/api'
import { formatCurrency, formatDate, getMonthName } from '../../utils/format'
import { Receipt, CheckCircle2, Clock, AlertTriangle } from 'lucide-react'
import toast from 'react-hot-toast'

export default function PaymentHistoryPage() {
  const [bills, setBills] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/payments/history')
      .then(res => setBills(res.data.bills || []))
      .catch(() => toast.error('Failed to load history'))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="pt-2">
        <h1 className="text-xl font-bold text-ink-900">Payment History</h1>
        <p className="text-sm text-ink-500 mt-0.5">{bills.length} transaction{bills.length !== 1 ? 's' : ''} total</p>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="w-6 h-6 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : bills.length === 0 ? (
        <div className="card p-8 text-center">
          <div className="w-12 h-12 bg-ink-100 rounded-2xl flex items-center justify-center mx-auto mb-3">
            <Receipt size={24} className="text-ink-400" />
          </div>
          <h3 className="font-semibold text-ink-700 mb-1">No transactions yet</h3>
          <p className="text-sm text-ink-400">Your payment history will appear here</p>
        </div>
      ) : (
        <div className="space-y-3">
          {bills.map(bill => (
            <BillCard key={bill.id} bill={bill} />
          ))}
        </div>
      )}
    </div>
  )
}

function BillCard({ bill }) {
  const statusConfig = {
    paid: { icon: CheckCircle2, color: 'text-emerald-500', bg: 'bg-emerald-50', label: 'Paid' },
    pending: { icon: Clock, color: 'text-amber-500', bg: 'bg-amber-50', label: 'Pending' },
    overdue: { icon: AlertTriangle, color: 'text-red-500', bg: 'bg-red-50', label: 'Overdue' },
  }
  const cfg = statusConfig[bill.status] || statusConfig.pending
  const StatusIcon = cfg.icon

  return (
    <div className="card p-4">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${cfg.bg}`}>
            <StatusIcon size={20} className={cfg.color} />
          </div>
          <div>
            <p className="font-semibold text-ink-900 text-sm">
              {getMonthName(bill.month)} {bill.year}
            </p>
            <p className="text-xs text-ink-400 mt-0.5">{bill.description}</p>
          </div>
        </div>
        <div className="text-right">
          <p className="font-bold text-ink-900">{formatCurrency(bill.amount)}</p>
          <span className={`status-${bill.status} mt-1 inline-block`}>{cfg.label}</span>
        </div>
      </div>

      {bill.status === 'paid' && (
        <div className="border-t border-ink-100 pt-3 space-y-1">
          <div className="flex justify-between text-xs">
            <span className="text-ink-400">Paid on</span>
            <span className="text-ink-600 font-medium">{formatDate(bill.paid_at)}</span>
          </div>
          {bill.razorpay_payment_id && (
            <div className="flex justify-between text-xs">
              <span className="text-ink-400">Payment ID</span>
              <span className="text-ink-600 font-mono text-[10px]">{bill.razorpay_payment_id}</span>
            </div>
          )}
        </div>
      )}

      {bill.status === 'pending' && (
        <div className="border-t border-ink-100 pt-3">
          <div className="flex justify-between text-xs">
            <span className="text-ink-400">Due date</span>
            <span className="text-amber-600 font-medium">{formatDate(bill.deadline)}</span>
          </div>
        </div>
      )}
    </div>
  )
}
