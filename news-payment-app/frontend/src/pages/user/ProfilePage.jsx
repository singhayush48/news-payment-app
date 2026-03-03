import { useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import api from '../../utils/api'
import { formatDate } from '../../utils/format'
import { User, Phone, MapPin, Mail, LogOut, Edit3, Check, X } from 'lucide-react'
import toast from 'react-hot-toast'
import { useNavigate } from 'react-router-dom'

export default function ProfilePage() {
  const { user, logout, updateUser } = useAuth()
  const navigate = useNavigate()
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({ name: user?.name || '', phone: user?.phone || '', address: user?.address || '' })
  const [saving, setSaving] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/login')
    toast.success('Logged out')
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      const res = await api.put('/auth/profile', form)
      updateUser(res.data.user)
      setEditing(false)
      toast.success('Profile updated!')
    } catch {
      toast.error('Failed to update profile')
    } finally {
      setSaving(false)
    }
  }

  const handleCancel = () => {
    setForm({ name: user?.name || '', phone: user?.phone || '', address: user?.address || '' })
    setEditing(false)
  }

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="pt-2">
        <h1 className="text-xl font-bold text-ink-900">Profile</h1>
        <p className="text-sm text-ink-500 mt-0.5">Manage your account</p>
      </div>

      {/* Avatar */}
      <div className="card p-5 flex items-center gap-4">
        <div className="w-16 h-16 bg-brand-600 rounded-2xl flex items-center justify-center flex-shrink-0">
          <span className="text-white font-bold text-2xl">
            {user?.name?.charAt(0).toUpperCase()}
          </span>
        </div>
        <div>
          <h2 className="font-bold text-ink-900 text-lg">{user?.name}</h2>
          <p className="text-sm text-ink-500">{user?.email}</p>
          <p className="text-xs text-ink-400 mt-0.5">Member since {formatDate(user?.created_at)}</p>
        </div>
      </div>

      {/* Edit form / Info */}
      <div className="card p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-ink-800">Personal Details</h3>
          {!editing ? (
            <button onClick={() => setEditing(true)} className="flex items-center gap-1.5 text-sm text-brand-600 font-medium hover:text-brand-700">
              <Edit3 size={15} /> Edit
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button onClick={handleCancel} className="p-1.5 rounded-lg hover:bg-ink-100 text-ink-400">
                <X size={16} />
              </button>
              <button onClick={handleSave} disabled={saving} className="btn-primary py-1.5 px-3 text-sm">
                {saving ? <span className="spinner" /> : <><Check size={15} /> Save</>}
              </button>
            </div>
          )}
        </div>

        <div className="space-y-4">
          <InfoField
            icon={User}
            label="Full Name"
            value={form.name}
            editing={editing}
            onChange={v => setForm(p => ({ ...p, name: v }))}
          />
          <InfoField
            icon={Mail}
            label="Email"
            value={user?.email}
            editing={false}
          />
          <InfoField
            icon={Phone}
            label="Phone"
            value={form.phone}
            placeholder="Add phone number"
            editing={editing}
            onChange={v => setForm(p => ({ ...p, phone: v }))}
          />
          <InfoField
            icon={MapPin}
            label="Address"
            value={form.address}
            placeholder="Add delivery address"
            editing={editing}
            textarea
            onChange={v => setForm(p => ({ ...p, address: v }))}
          />
        </div>
      </div>

      {/* Logout */}
      <button
        onClick={handleLogout}
        className="card p-4 flex items-center gap-3 text-red-600 hover:bg-red-50 transition-colors w-full text-left"
      >
        <div className="w-9 h-9 bg-red-50 rounded-xl flex items-center justify-center">
          <LogOut size={18} className="text-red-500" />
        </div>
        <span className="font-semibold text-sm">Sign Out</span>
      </button>
    </div>
  )
}

function InfoField({ icon: Icon, label, value, editing, onChange, placeholder, textarea }) {
  return (
    <div className="flex gap-3">
      <div className="w-9 h-9 bg-ink-100 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5">
        <Icon size={16} className="text-ink-500" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs text-ink-400 font-medium mb-1">{label}</p>
        {editing && onChange ? (
          textarea ? (
            <textarea
              className="input-field resize-none py-2 text-sm"
              rows={2}
              value={value}
              placeholder={placeholder}
              onChange={e => onChange(e.target.value)}
            />
          ) : (
            <input
              type="text"
              className="input-field py-2 text-sm"
              value={value}
              placeholder={placeholder}
              onChange={e => onChange(e.target.value)}
            />
          )
        ) : (
          <p className="text-sm text-ink-700 font-medium truncate">
            {value || <span className="text-ink-300">{placeholder || 'Not set'}</span>}
          </p>
        )}
      </div>
    </div>
  )
}
