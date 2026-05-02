import { useState, useEffect } from 'react'
import { supabase } from './supabase'

export default function Feed({ session }) {
  const [posts, setPosts] = useState([])
  const [content, setContent] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    fetchPosts()

    const channel = supabase
      .channel('posts-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'posts' }, fetchPosts)
      .subscribe()

    return () => supabase.removeChannel(channel)
  }, [])

  const fetchPosts = async () => {
    const { data } = await supabase
      .from('posts')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(100)
    if (data) setPosts(data)
  }

  const submitPost = async (e) => {
    e.preventDefault()
    if (!content.trim()) return
    setSubmitting(true)
    await supabase.from('posts').insert({
      user_id: session.user.id,
      email: session.user.email,
      content: content.trim(),
    })
    setContent('')
    setSubmitting(false)
  }

  const deletePost = async (id) => {
    await supabase.from('posts').delete().eq('id', id)
  }

  const formatDate = (dateStr) => {
    const d = new Date(dateStr)
    return d.toLocaleDateString('ja-JP', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' })
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      submitPost(e)
    }
  }

  return (
    <div className="feed-container">
      <header>
        <span className="logo">✦ SimpleX</span>
        <div className="user-info">
          <span className="user-email">{session.user.email}</span>
          <button className="logout-btn" onClick={() => supabase.auth.signOut()}>ログアウト</button>
        </div>
      </header>

      <form onSubmit={submitPost} className="post-form">
        <textarea
          placeholder="いま何してる？"
          value={content}
          onChange={e => setContent(e.target.value)}
          onKeyDown={handleKeyDown}
          maxLength={280}
          rows={3}
        />
        <div className="form-footer">
          <span className={content.length > 260 ? 'char-count warn' : 'char-count'}>{content.length}/280</span>
          <button type="submit" className="post-btn" disabled={submitting || !content.trim()}>
            {submitting ? '...' : '投稿'}
          </button>
        </div>
      </form>

      <div className="posts">
        {posts.length === 0 && (
          <p className="empty">まだ投稿がありません</p>
        )}
        {posts.map(post => (
          <div key={post.id} className="post">
            <div className="post-header">
              <span className="post-email">{post.email}</span>
              <span className="post-date">{formatDate(post.created_at)}</span>
            </div>
            <p className="post-content">{post.content}</p>
            {post.user_id === session.user.id && (
              <button className="delete-btn" onClick={() => deletePost(post.id)}>削除</button>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
