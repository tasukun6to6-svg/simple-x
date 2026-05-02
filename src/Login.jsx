import { useState } from 'react'
import { supabase } from './supabase'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isRegister, setIsRegister] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setMessage('')
    setLoading(true)

    let result
    if (isRegister) {
      result = await supabase.auth.signUp({ email, password })
      if (!result.error) setMessage('確認メールを送りました。メールを確認してください。')
    } else {
      result = await supabase.auth.signInWithPassword({ email, password })
    }

    if (result.error) setError(result.error.message)
    setLoading(false)
  }

  return (
    <div className="auth-container">
      <h1>✦ SimpleX</h1>
      <form onSubmit={handleSubmit}>
        <input
          type="email"
          placeholder="メールアドレス"
          value={email}
          onChange={e => setEmail(e.target.value)}
          autoComplete="email"
          required
        />
        <input
          type="password"
          placeholder="パスワード（6文字以上）"
          value={password}
          onChange={e => setPassword(e.target.value)}
          autoComplete={isRegister ? 'new-password' : 'current-password'}
          minLength={6}
          required
        />
        {error && <p className="error">{error}</p>}
        {message && <p className="message">{message}</p>}
        <button type="submit" disabled={loading}>
          {loading ? '...' : isRegister ? '新規登録' : 'ログイン'}
        </button>
        <button type="button" className="link-btn" onClick={() => { setIsRegister(!isRegister); setError(''); setMessage('') }}>
          {isRegister ? 'ログインはこちら' : 'アカウント作成はこちら'}
        </button>
      </form>
    </div>
  )
}
