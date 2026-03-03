import { useState, useEffect } from 'react'
import api from '../../utils/api'
import { formatCurrency } from '../../utils/format'
import { Plus, Pencil, Trash2, Newspaper, Check, X } from 'lucide-react'
import toast from 'react-hot-toast'

export default function AdminNewspapers() {
  const [newspapers, setNewspapers] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({ name: '', price: '', language: 'Hindi' })
  const [submitting, setSubmitting] = useState(false)

  const fetchNewspapers = () => {
    api.get('/newspapers')
      .then(res => setNewspapers(res.data.newspapers || []))
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchNewspapers() }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name || !form.price) return toast.error('Name and price are required')
    setSubmitting(true)
    try {
      if (editing) {
        await api.put(`/newspapers/${editing}`, form)
        toast.success('Newspaper updated!')
        setEditing(null)
      } else {
        await api.post('/newspapers', form)
        toast.success('Newspaper added!')
      }
      setForm({ name: '', price: '', language: 'Hindi' })
      setShowForm(false)
      fetchNewspapers()
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to save newspaper')
    } finally {
      setSubmitting(false)
    }
  }

  const handleEdit = (n) => {
    setEditing(n.id)
    setForm({ name: n.name, price: n.price, language: n.language || 'Hindi' })
    setShowForm(true)
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this newspaper? Users assigned to it will lose their category.')) return
    try {
      await api.delete(`/newspapers/${id}`)
      toast.success('Deleted!')
      fetchNewspapers()
    } catch {
      toast.error('Failed to delete')
    }
  }

  const handleToggleActive = async (n) => {
    try {
      await api.put(`/newspapers/${n.id}`, { ...n, active: !n.active })
      fetchNewspapers()
      toast.success(n.active ? 'Deactivated' : 'Activated')
    } catch {
      toast.error('Failed to update')
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-ink-900">Newspapers</h1>
          <p className="text-ink-500 text-sm mt-1">Manage newspaper categories and pricing</p>
        </div>
        <button onClick={() => { setShowForm(p => !p); setEditing(null); setForm({ name: '', price: '', language: 'Hindi' }) }} className="btn-primary">
          <Plus size={18} /> Add Newspaper
        </button>
      </div>

      {/* Form */}
      {showForm && (
        <div className="card p-6 border border-brand-200 animate-fade-in">
          <h3 className="font-bold text-ink-800 mb-4">{editing ? 'Edit Newspaper' : 'Add New Newspaper'}</h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="label">Newspaper Name <span className="text-red-500">*</span></label>
              <input
                type="text"
                className="input-field"
                placeholder="e.g. Dainik Bhaskar"
                value={form.name}
                onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
              />
            </div>
            <div>
              <label className="label">Monthly Price (₹) <span className="text-red-500">*</span></label>
              <input
                type="number"
                className="input-field"
                placeholder="e.g. 150"
                value={form.price}
                onChange={e => setForm(p => ({ ...p, price: e.target.value }))}
                min="1"
              />
            </div>
            <div>
              <label className="label">Language</label>
              <select className="input-field" value={form.language} onChange={e => setForm(p => ({ ...p, language: e.target.value }))}>
                <option>Hindi</option>
                <option>English</option>
                <option>Gujarati</option>
                <option>Marathi</option>
                <option>Bengali</option>
                <option>Tamil</option>
                <option>Telugu</option>
                <option>Other</option>
              </select>
            </div>
            <div className="md:col-span-3 flex gap-3">
              <button type="submit" disabled={submitting} className="btn-primary">
                {submitting ? <span className="spinner" /> : editing ? <><Check size={16} /> Update</> : <><Plus size={16} /> Add</>}
              </button>
              <button type="button" onClick={() => { setShowForm(false); setEditing(null) }} className="btn-secondary">
                <X size={16} /> Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Newspapers grid */}
      {loading ? (
        <div className="flex justify-center py-12">
          <div className="w-6 h-6 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : newspapers.length === 0 ? (
        <div className="card p-8 text-center text-ink-400">
          <Newspaper size={32} className="mx-auto mb-2 opacity-40" />
          <p>No newspapers added yet</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {newspapers.map(n => (
            <div key={n.id} className={`card p-5 ${!n.active ? 'opacity-60' : ''}`}>
              <div className="flex items-start justify-between mb-3">
                <div className="w-10 h-10 bg-brand-50 rounded-xl flex items-center justify-center">
                  <Newspaper size={20} className="text-brand-600" />
                </div>
                <div className="flex items-center gap-1">
                  <button onClick={() => handleEdit(n)} className="p-2 rounded-lg hover:bg-ink-100 text-ink-400 hover:text-ink-600">
                    <Pencil size={15} />
                  </button>
                  <button onClick={() => handleDelete(n.id)} className="p-2 rounded-lg hover:bg-red-50 text-ink-400 hover:text-red-600">
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
              <h3 className="font-bold text-ink-900">{n.name}</h3>
              <p className="text-sm text-ink-400 mt-0.5">{n.language}</p>
              <div className="flex items-center justify-between mt-3">
                <span className="text-xl font-bold text-brand-600">{formatCurrency(n.price)}<span className="text-xs text-ink-400 font-normal">/month</span></span>
                <button
                  onClick={() => handleToggleActive(n)}
                  className={`text-xs px-2.5 py-1 rounded-full font-semibold border transition-colors ${
                    n.active
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-red-50 hover:text-red-600 hover:border-red-200'
                      : 'bg-ink-50 text-ink-500 border-ink-200 hover:bg-emerald-50 hover:text-emerald-600'
                  }`}
                >
                  {n.active ? 'Active' : 'Inactive'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}