import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import api from '../../utils/api'
import toast from 'react-hot-toast'
import { Newspaper, Eye, EyeOff } from 'lucide-react'

export default function RegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', address: '', newspaper_id: '' })
  const [loading, setLoading] = useState(false)
  const [showPass, setShowPass] = useState(false)
  const [newspapers, setNewspapers] = useState([])
  const { register } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
  // Fetch newspapers without auth token - public endpoint
  fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/newspapers`)
    .then(r => r.json())
    .then(d => setNewspapers(d.newspapers || []))
    .catch(() => console.log('Could not load newspapers'))
}, [])
  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name || !form.email || !form.password) return toast.error('Name, email and password are required')
    if (form.password.length < 6) return toast.error('Password must be at least 6 characters')
    if (!form.newspaper_id) return toast.error('Please select your newspaper')

    setLoading(true)
    try {
      const user = await register(form)
      toast.success('Account created successfully!')
      setTimeout(() => {
        navigate(user.role === 'admin' ? '/admin' : '/dashboard', { replace: true })
      }, 100)
    } catch (err) {
      toast.error(err.response?.data?.error || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  const update = (field) => (e) => setForm(p => ({ ...p, [field]: e.target.value }))

  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-50 to-ink-100 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-sm animate-fade-in">
        <div className="flex flex-col items-center mb-8">
          <div className="w-14 h-14 bg-brand-600 rounded-2xl flex items-center justify-center shadow-lg mb-3">
            <Newspaper size={28} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold text-ink-900">NewsPayX</h1>
          <p className="text-ink-500 text-sm mt-1">Create your account</p>
        </div>

        <div className="card p-6">
          <h2 className="text-lg font-bold text-ink-900 mb-5">Get started</h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Full Name <span className="text-red-500">*</span></label>
              <input type="text" className="input-field" placeholder="John Doe" value={form.name} onChange={update('name')} />
            </div>

            <div>
              <label className="label">Email <span className="text-red-500">*</span></label>
              <input type="email" className="input-field" placeholder="you@example.com" value={form.email} onChange={update('email')} />
            </div>

            <div>
              <label className="label">Password <span className="text-red-500">*</span></label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  className="input-field pr-12"
                  placeholder="Min. 6 characters"
                  value={form.password}
                  onChange={update('password')}
                />
                <button type="button" onClick={() => setShowPass(p => !p)} className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-400 p-1">
                  {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div>
              <label className="label">Newspaper <span className="text-red-500">*</span></label>
              <select className="input-field" value={form.newspaper_id} onChange={update('newspaper_id')}>
                <option value="">Select your newspaper...</option>
                {newspapers.map(n => (
                  <option key={n.id} value={n.id}>
                    {n.name} — ₹{n.price}/month ({n.language})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="label">Phone <span className="text-ink-400 font-normal">(optional)</span></label>
              <input type="tel" className="input-field" placeholder="+91 9876543210" value={form.phone} onChange={update('phone')} />
            </div>

            <div>
              <label className="label">Address <span className="text-ink-400 font-normal">(optional)</span></label>
              <textarea className="input-field resize-none" rows={2} placeholder="Your delivery address" value={form.address} onChange={update('address')} />
            </div>

            <button type="submit" className="btn-primary w-full" disabled={loading}>
              {loading ? <span className="spinner" /> : 'Create Account'}
            </button>
          </form>

          <div className="mt-4 pt-4 border-t border-ink-100 text-center">
            <p className="text-sm text-ink-500">
              Already have an account?{' '}
              <Link to="/login" className="text-brand-600 font-semibold hover:underline">Sign in</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}