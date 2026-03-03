import { useState, useEffect } from 'react'
import api from '../../utils/api'
import { formatCurrency, formatDate, getMonthName } from '../../utils/format'
import { FileText, Plus, Users, CheckCircle2, Clock, AlertCircle, RotateCcw } from 'lucide-react'
import toast from 'react-hot-toast'

const MONTHS = [
  { value: 1, label: 'January' }, { value: 2, label: 'February' },
  { value: 3, label: 'March' }, { value: 4, label: 'April' },
  { value: 5, label: 'May' }, { value: 6, label: 'June' },
  { value: 7, label: 'July' }, { value: 8, label: 'August' },
  { value: 9, label: 'September' }, { value: 10, label: 'October' },
  { value: 11, label: 'November' }, { value: 12, label: 'December' },
]

const currentYear = new Date().getFullYear()
const currentMonth = new Date().getMonth() + 1

export default function AdminBills() {
  const [bills, setBills] = useState([])
  const [users, setUsers] = useState([])
  const [newspapers, setNewspapers] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [bulkMode, setBulkMode] = useState(true)
  const [form, setForm] = useState({
    user_id: '',
    newspaper_id: '',
    amount: '',
    month: currentMonth,
    year: currentYear,
    deadline: '',
    description: '',
  })

  const fetchData = async () => {
    const [billsRes, usersRes, newsRes] = await Promise.all([
      api.get('/admin/bills'),
      api.get('/admin/users'),
      api.get('/newspapers'),
    ])
    setBills(billsRes.data.bills || [])
    setUsers(usersRes.data.users || [])
    setNewspapers(newsRes.data.newspapers || [])
    setLoading(false)
  }

  useEffect(() => { fetchData() }, [])

  const handleNewspaperChange = (e) => {
  const id = e.target.value
  const newspaper = newspapers.find(n => n.id === id)
  setForm(p => ({
    ...p,
    newspaper_id: id,
    // Pre-fill amount as suggestion, admin can change it
    amount: newspaper ? newspaper.price : '',
    description: newspaper
      ? `Monthly ${newspaper.name} subscription`
      : p.description,
  }))
}

  const resetToDefaultPrice = () => {
    const newspaper = newspapers.find(n => n.id === form.newspaper_id)
    if (newspaper) {
      setForm(p => ({ ...p, amount: newspaper.price }))
      toast.success(`Reset to ₹${newspaper.price}`)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.amount) return toast.error('Amount is required')
    if (!form.deadline) return toast.error('Due date is required')
    if (!bulkMode && !form.user_id) return toast.error('Select a user')

    setSubmitting(true)
    try {
      if (bulkMode) {
        const res = await api.post('/admin/bills/generate-bulk', form)
        toast.success(res.data.message)
      } else {
        await api.post('/admin/bills/generate', form)
        toast.success('Bill generated!')
      }
      setShowForm(false)
      setForm({
        user_id: '', newspaper_id: '', amount: '',
        month: currentMonth, year: currentYear,
        deadline: '', description: '',
      })
      fetchData()
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to generate bill')
    } finally {
      setSubmitting(false)
    }
  }

  const update = (field) => (e) => setForm(p => ({ ...p, [field]: e.target.value }))

  const selectedNewspaper = newspapers.find(n => n.id === form.newspaper_id)

  const statusMap = {
    paid: { icon: CheckCircle2, color: 'text-emerald-500', label: 'Paid' },
    pending: { icon: Clock, color: 'text-amber-500', label: 'Pending' },
    overdue: { icon: AlertCircle, color: 'text-red-500', label: 'Overdue' },
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-ink-900">Bills</h1>
          <p className="text-ink-500 text-sm mt-1">{bills.length} total bills</p>
        </div>
        <button
          onClick={() => {
            setShowForm(p => !p)
            setForm({
              user_id: '', newspaper_id: '', amount: '',
              month: currentMonth, year: currentYear,
              deadline: '', description: '',
            })
          }}
          className="btn-primary"
        >
          <Plus size={18} /> Generate Bill
        </button>
      </div>

      {/* Generate Bill Form */}
      {showForm && (
        <div className="card p-6 border-2 border-brand-200 animate-fade-in">
          <h3 className="font-bold text-ink-800 mb-1">Generate New Bill</h3>
          <p className="text-sm text-ink-400 mb-5">Set amount manually for this month — prices can vary</p>

          {/* Toggle bulk/single */}
          <div className="flex gap-2 mb-6 bg-ink-100 rounded-xl p-1">
            <button
              type="button"
              onClick={() => setBulkMode(true)}
              className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all ${bulkMode ? 'bg-white shadow-sm text-ink-900' : 'text-ink-500'}`}
            >
              <Users size={14} className="inline mr-1.5" />
              By Newspaper
            </button>
            <button
              type="button"
              onClick={() => setBulkMode(false)}
              className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all ${!bulkMode ? 'bg-white shadow-sm text-ink-900' : 'text-ink-500'}`}
            >
              Single User
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">

            {/* Newspaper selector */}
            <div>
              <label className="label">
                Newspaper Category
                {bulkMode && (
                  <span className="text-ink-400 font-normal ml-1 text-xs">
                    (leave empty to bill ALL users)
                  </span>
                )}
              </label>
              <select
                className="input-field"
                value={form.newspaper_id}
                onChange={handleNewspaperChange}
              >
                <option value="">
                  {bulkMode ? '— All Newspapers —' : 'Select newspaper...'}
                </option>
                {newspapers.map(n => (
                  <option key={n.id} value={n.id}>
                    {n.name} ({n.language}) — default ₹{n.price}
                  </option>
                ))}
              </select>
            </div>

            {/* Single user selector */}
            {!bulkMode && (
              <div>
                <label className="label">User <span className="text-red-500">*</span></label>
                <select
                  className="input-field"
                  value={form.user_id}
                  onChange={update('user_id')}
                >
                  <option value="">Select user...</option>
                  {users.map(u => {
                    const paper = newspapers.find(n => n.id === u.newspaper_id)
                    return (
                      <option key={u.id} value={u.id}>
                        {u.name} — {paper ? paper.name : 'No newspaper'}
                      </option>
                    )
                  })}
                </select>
              </div>
            )}

            {/* AMOUNT FIELD - Big and prominent */}
            <div className="bg-brand-50 border-2 border-brand-200 rounded-xl p-4">
              <label className="label text-brand-700">
                💰 Amount for This Month (₹)
                <span className="text-red-500 ml-1">*</span>
              </label>
              <div className="flex gap-2 items-center">
                <div className="relative flex-1">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-500 font-bold text-lg">₹</span>
                  <input
                    type="number"
                    className="input-field pl-8 text-xl font-bold text-ink-900 border-brand-300 focus:ring-brand-500"
                    value={form.amount}
                    onChange={update('amount')}
                    placeholder="Enter amount"
                    min="1"
                    required
                  />
                </div>
                {selectedNewspaper && (
                  <button
                    type="button"
                    onClick={resetToDefaultPrice}
                    className="btn-secondary py-3 px-3 flex-shrink-0 text-xs"
                    title={`Reset to default ₹${selectedNewspaper.price}`}
                  >
                    <RotateCcw size={15} />
                  </button>
                )}
              </div>
              {selectedNewspaper && (
                <p className="text-xs text-brand-600 mt-2">
                  Default price for {selectedNewspaper.name} is ₹{selectedNewspaper.price}/month.
                  You can change it above for this month.
                </p>
              )}
              {!selectedNewspaper && (
                <p className="text-xs text-ink-400 mt-2">
                  Enter the amount to charge subscribers this month.
                </p>
              )}
            </div>

            {/* Month, Year, Deadline */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="label">Month</label>
                <select className="input-field" value={form.month} onChange={update('month')}>
                  {MONTHS.map(m => (
                    <option key={m.value} value={m.value}>{m.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Year</label>
                <select className="input-field" value={form.year} onChange={update('year')}>
                  {[currentYear - 1, currentYear, currentYear + 1].map(y => (
                    <option key={y} value={y}>{y}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Due Date <span className="text-red-500">*</span></label>
                <input
                  type="date"
                  className="input-field"
                  value={form.deadline}
                  onChange={update('deadline')}
                  required
                />
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="label">Description <span className="text-ink-400 font-normal">(optional)</span></label>
              <input
                type="text"
                className="input-field"
                value={form.description}
                onChange={update('description')}
                placeholder="e.g. Monthly Dainik Bhaskar subscription - March 2026"
              />
            </div>

            {/* Summary box */}
            {form.amount && form.deadline && (
              <div className="bg-ink-50 rounded-xl p-4 text-sm space-y-1">
                <p className="font-semibold text-ink-700 mb-2">📋 Bill Summary</p>
                <div className="flex justify-between">
                  <span className="text-ink-500">Newspaper</span>
                  <span className="font-medium">{selectedNewspaper?.name || 'All'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-ink-500">Amount</span>
                  <span className="font-bold text-brand-600">{formatCurrency(form.amount)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-ink-500">Period</span>
                  <span className="font-medium">{MONTHS.find(m => m.value == form.month)?.label} {form.year}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-ink-500">Due Date</span>
                  <span className="font-medium">{formatDate(form.deadline)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-ink-500">Billing</span>
                  <span className="font-medium">
                    {bulkMode
                      ? selectedNewspaper
                        ? `All ${selectedNewspaper.name} subscribers`
                        : 'All users'
                      : 'Single user'}
                  </span>
                </div>
              </div>
            )}

            {/* Buttons */}
            <div className="flex gap-3 pt-2">
              <button
                type="submit"
                disabled={submitting || !form.amount || !form.deadline}
                className="btn-primary flex-1"
              >
                {submitting ? (
                  <><span className="spinner" /> Generating...</>
                ) : (
                  <>
                    <FileText size={16} />
                    {bulkMode
                      ? `Generate for ${selectedNewspaper ? selectedNewspaper.name : 'All Users'}`
                      : 'Generate Bill'}
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="btn-secondary"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Bills list */}
      {loading ? (
        <div className="flex justify-center py-12">
          <div className="w-6 h-6 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : bills.length === 0 ? (
        <div className="card p-8 text-center text-ink-400">
          <FileText size={32} className="mx-auto mb-2 opacity-40" />
          <p>No bills generated yet</p>
        </div>
      ) : (
        <>
          {/* Desktop table */}
          <div className="card overflow-hidden hidden md:block">
            <table className="w-full">
              <thead className="bg-ink-50 border-b border-ink-100">
                <tr>
                  {['Subscriber', 'Newspaper', 'Period', 'Amount', 'Due Date', 'Status', 'Paid On'].map(h => (
                    <th key={h} className="px-5 py-3 text-left text-xs font-semibold text-ink-500 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-50">
                {bills.map(bill => {
                  const cfg = statusMap[bill.status] || statusMap.pending
                  const paperName = newspapers.find(n => n.id === bill.users?.newspaper_id)?.name
                  return (
                    <tr key={bill.id} className="hover:bg-ink-50/50 transition-colors">
                      <td className="px-5 py-3 text-sm font-medium text-ink-800">
                        {bill.users?.name || '—'}
                        <p className="text-xs text-ink-400 font-normal">{bill.users?.email}</p>
                      </td>
                      <td className="px-5 py-3 text-sm text-ink-600">
                        {paperName || '—'}
                      </td>
                      <td className="px-5 py-3 text-sm text-ink-600">
                        {getMonthName(bill.month)} {bill.year}
                      </td>
                      <td className="px-5 py-3 text-sm font-bold text-ink-800">
                        {formatCurrency(bill.amount)}
                      </td>
                      <td className="px-5 py-3 text-sm text-ink-500">
                        {formatDate(bill.deadline)}
                      </td>
                      <td className="px-5 py-3">
                        <span className={`status-${bill.status}`}>{cfg.label}</span>
                      </td>
                      <td className="px-5 py-3 text-sm text-ink-500">
                        {bill.paid_at ? formatDate(bill.paid_at) : '—'}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="space-y-3 md:hidden">
            {bills.map(bill => {
              const cfg = statusMap[bill.status] || statusMap.pending
              const paperName = newspapers.find(n => n.id === bill.users?.newspaper_id)?.name
              return (
                <div key={bill.id} className="card p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="font-semibold text-ink-800 text-sm">{bill.users?.name}</p>
                      <p className="text-xs text-ink-400">
                        {paperName || 'No newspaper'} · {getMonthName(bill.month)} {bill.year}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-ink-900">{formatCurrency(bill.amount)}</p>
                      <span className={`status-${bill.status} mt-1 inline-block`}>{cfg.label}</span>
                    </div>
                  </div>
                  <p className="text-xs text-ink-400">Due: {formatDate(bill.deadline)}</p>
                  {bill.paid_at && (
                    <p className="text-xs text-emerald-600 mt-0.5">
                      Paid: {formatDate(bill.paid_at)}
                    </p>
                  )}
                </div>
              )
            })}
          </div>
        </>
      )}
    </div>
  )
}