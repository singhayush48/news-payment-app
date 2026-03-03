import { useState, useEffect } from 'react'
import api from '../../utils/api'
import { formatDate } from '../../utils/format'
import { UserPlus, Search, Trash2, Phone, MapPin, Mail } from 'lucide-react'
import toast from 'react-hot-toast'

export default function AdminUsers() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [deleting, setDeleting] = useState(null)

  const fetchUsers = () => {
    api.get('/admin/users')
      .then(res => setUsers(res.data.users || []))
      .catch(() => toast.error('Failed to load users'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchUsers() }, [])

  const handleDelete = async (id) => {
    if (!confirm('Delete this user? This will also delete their bills.')) return
    setDeleting(id)
    try {
      await api.delete(`/admin/users/${id}`)
      setUsers(prev => prev.filter(u => u.id !== id))
      toast.success('User deleted')
    } catch {
      toast.error('Failed to delete user')
    } finally {
      setDeleting(null)
    }
  }

  const filtered = users.filter(u =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-ink-900">Users</h1>
          <p className="text-ink-500 text-sm mt-1">{users.length} subscriber{users.length !== 1 ? 's' : ''}</p>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" />
        <input
          type="text"
          className="input-field pl-10"
          placeholder="Search by name or email..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="w-6 h-6 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="card p-8 text-center text-ink-400">
          <UserPlus size={32} className="mx-auto mb-2 opacity-40" />
          <p>{search ? 'No users match your search' : 'No users yet'}</p>
        </div>
      ) : (
        <>
          {/* Desktop table */}
          <div className="card overflow-hidden hidden md:block">
            <table className="w-full">
              <thead className="bg-ink-50 border-b border-ink-100">
                <tr>
                  {['Name', 'Email', 'Phone', 'Joined', 'Actions'].map(h => (
                    <th key={h} className="px-5 py-3 text-left text-xs font-semibold text-ink-500 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-50">
                {filtered.map(user => (
                  <tr key={user.id} className="hover:bg-ink-50/50 transition-colors">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-brand-100 rounded-lg flex items-center justify-center flex-shrink-0">
                          <span className="text-brand-700 font-bold text-xs">{user.name.charAt(0)}</span>
                        </div>
                        <span className="font-medium text-ink-800 text-sm">{user.name}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-sm text-ink-600">{user.email}</td>
                    <td className="px-5 py-3 text-sm text-ink-500">{user.phone || '—'}</td>
                    <td className="px-5 py-3 text-sm text-ink-500">{formatDate(user.created_at)}</td>
                    <td className="px-5 py-3">
                      <button
                        onClick={() => handleDelete(user.id)}
                        disabled={deleting === user.id}
                        className="p-2 rounded-lg text-red-400 hover:bg-red-50 hover:text-red-600 transition-colors disabled:opacity-50"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="space-y-3 md:hidden">
            {filtered.map(user => (
              <div key={user.id} className="card p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-brand-100 rounded-xl flex items-center justify-center">
                      <span className="text-brand-700 font-bold">{user.name.charAt(0)}</span>
                    </div>
                    <div>
                      <p className="font-semibold text-ink-800">{user.name}</p>
                      <p className="text-xs text-ink-400">Since {formatDate(user.created_at)}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleDelete(user.id)}
                    disabled={deleting === user.id}
                    className="p-2 rounded-lg text-red-400 hover:bg-red-50"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-sm text-ink-500"><Mail size={13} />{user.email}</div>
                  {user.phone && <div className="flex items-center gap-2 text-sm text-ink-500"><Phone size={13} />{user.phone}</div>}
                  {user.address && <div className="flex items-center gap-2 text-sm text-ink-500"><MapPin size={13} />{user.address}</div>}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
