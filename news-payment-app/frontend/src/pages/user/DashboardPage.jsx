import { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import { useRazorpay } from '../../hooks/useRazorpay'
import api from '../../utils/api'
import { formatCurrency, formatDate, getDaysUntilDeadline, getMonthName } from '../../utils/format'
import { CreditCard, CheckCircle2, AlertTriangle, Clock, ArrowRight, Newspaper } from 'lucide-react'
import toast from 'react-hot-toast'

export default function DashboardPage() {
  const { user } = useAuth()
  const { initiatePayment, processing } = useRazorpay()
  const [bill, setBill] = useState(null)
  const [loading, setLoading] = useState(true)

  const fetchBill = async () => {
    try {
      const res = await api.get('/payments/current-bill')
      setBill(res.data.bill)
    } catch (err) {
      toast.error('Failed to load bill')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchBill() }, [])

  const handlePayNow = () => {
    if (!bill) return
    initiatePayment({
      billId: bill.id,
      amount: bill.amount,
      userInfo: user,
      onSuccess: fetchBill,
    })
  }

  const daysLeft = bill ? getDaysUntilDeadline(bill.deadline) : null

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Greeting */}
      <div className="pt-2">
        <h1 className="text-xl font-bold text-ink-900">
          Hello, {user?.name?.split(' ')[0]} 👋
        </h1>
        <p className="text-sm text-ink-500 mt-0.5">Here's your subscription overview</p>
      </div>

      {/* Current Bill Card */}
      {loading ? (
        <div className="card p-6 flex items-center justify-center h-40">
          <div className="w-6 h-6 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : !bill ? (
        <div className="card p-6 text-center">
          <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center mx-auto mb-3">
            <CheckCircle2 size={24} className="text-emerald-500" />
          </div>
          <h3 className="font-semibold text-ink-700 mb-1">All Caught Up!</h3>
          <p className="text-sm text-ink-400">No pending bills. Check back next month.</p>
        </div>
      ) : (
        <div className={`card p-5 border-l-4 ${
          bill.status === 'paid' ? 'border-l-emerald-500' :
          daysLeft < 0 ? 'border-l-red-500' :
          daysLeft <= 3 ? 'border-l-amber-500' : 'border-l-brand-500'
        }`}>
          {/* Bill header */}
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-xs font-semibold text-ink-400 uppercase tracking-wider">Current Bill</p>
              <h2 className="text-lg font-bold text-ink-900 mt-0.5">
                {getMonthName(bill.month)} {bill.year}
              </h2>
            </div>
            <span className={`status-${bill.status}`}>
              {bill.status === 'paid' ? '✓ Paid' : daysLeft < 0 ? 'Overdue' : 'Pending'}
            </span>
          </div>

          {/* Amount */}
          <div className="bg-ink-50 rounded-xl p-4 mb-4">
            <p className="text-xs text-ink-400 mb-1">Amount Due</p>
            <p className="text-3xl font-bold text-ink-900">{formatCurrency(bill.amount)}</p>
            <p className="text-sm text-ink-500 mt-1">{bill.description}</p>
          </div>

          {/* Deadline */}
          {bill.status !== 'paid' && (
            <div className={`flex items-center gap-2 text-sm mb-4 ${
              daysLeft < 0 ? 'text-red-600' : daysLeft <= 3 ? 'text-amber-600' : 'text-ink-500'
            }`}>
              {daysLeft < 0 ? <AlertTriangle size={16} /> : <Clock size={16} />}
              <span>
                {daysLeft < 0
                  ? `Overdue by ${Math.abs(daysLeft)} days`
                  : daysLeft === 0
                  ? 'Due today!'
                  : `Due in ${daysLeft} days · ${formatDate(bill.deadline)}`}
              </span>
            </div>
          )}

          {/* Pay button or paid status */}
          {bill.status === 'paid' ? (
            <div className="flex items-center gap-2 text-emerald-600 bg-emerald-50 px-4 py-3 rounded-xl">
              <CheckCircle2 size={18} />
              <div>
                <p className="font-semibold text-sm">Payment Complete</p>
                <p className="text-xs text-emerald-500">Paid on {formatDate(bill.paid_at)}</p>
              </div>
            </div>
          ) : (
            <button
              onClick={handlePayNow}
              disabled={processing}
              className="btn-primary w-full text-base"
            >
              {processing ? (
                <><span className="spinner" /> Processing...</>
              ) : (
                <><CreditCard size={18} /> Pay Now {formatCurrency(bill.amount)}</>
              )}
            </button>
          )}
        </div>
      )}

      {/* Quick Stats */}
      <div className="grid grid-cols-2 gap-3">
        <QuickStat icon={Newspaper} label="Subscription" value="Active" color="emerald" />
        <QuickStat icon={CreditCard} label="This Month" value={bill ? formatCurrency(bill.amount) : '—'} color="brand" />
      </div>

      {/* Recent activity link */}
      <a
        href="/history"
        className="card p-4 flex items-center justify-between hover:bg-ink-50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-ink-100 rounded-xl flex items-center justify-center">
            <Clock size={18} className="text-ink-500" />
          </div>
          <div>
            <p className="font-medium text-ink-800 text-sm">Payment History</p>
            <p className="text-xs text-ink-400">View all past transactions</p>
          </div>
        </div>
        <ArrowRight size={18} className="text-ink-400" />
      </a>
    </div>
  )
}

function QuickStat({ icon: Icon, label, value, color }) {
  const colorMap = {
    emerald: 'bg-emerald-50 text-emerald-600',
    brand: 'bg-brand-50 text-brand-600',
  }
  return (
    <div className="card p-4">
      <div className={`w-9 h-9 rounded-xl flex items-center justify-center mb-2 ${colorMap[color]}`}>
        <Icon size={18} />
      </div>
      <p className="text-xs text-ink-400 font-medium">{label}</p>
      <p className="font-bold text-ink-900 text-sm mt-0.5">{value}</p>
    </div>
  )
}
