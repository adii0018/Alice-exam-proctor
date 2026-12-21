import { useState, useEffect, useCallback, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowLeft,
  BookOpen,
  Search,
  Tag,
  Calendar,
  ArrowUpRight,
  Rss,
  TrendingUp,
  Shield,
  Cpu,
  GraduationCap,
  X,
  Eye,
  Clock,
  RefreshCw,
} from 'lucide-react'
import { blogAPI } from '../utils/api'

const CATEGORY_META = [
  { id: 'all', label: 'All Posts', icon: Rss },
  { id: 'Product Updates', label: 'Product Updates', icon: TrendingUp },
  { id: 'Engineering', label: 'Engineering', icon: Cpu },
  { id: 'Security', label: 'Security', icon: Shield },
  { id: 'Tutorials', label: 'Tutorials', icon: GraduationCap },
]

const CATEGORY_COLORS = {
  'Product Updates': '#34d399',
  Engineering: '#60a5fa',
  Security: '#f87171',
  Tutorials: '#a78bfa',
}

function formatDate(iso) {
  if (!iso) return 'Recently'
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

export default function BlogPage() {
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState('all')
  const [readingPost, setReadingPost] = useState(null)

  const fetchBlogs = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const res = await blogAPI.getAll()
      setPosts(res.data?.blogs || [])
    } catch {
      setError('Could not load articles right now. Please try again.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    window.scrollTo(0, 0)
    document.title = 'Blog — Alice Exam Proctor'
    fetchBlogs()
  }, [fetchBlogs])

  const openArticle = async (post) => {
    setReadingPost(post)
    try {
      const res = await blogAPI.getById(post._id || post.id)
      const fresh = res.data?.blog
      if (fresh) {
        setReadingPost(fresh)
        setPosts((prev) => prev.map((p) => (p._id === fresh._id ? fresh : p)))
      }
    } catch {
      /* keep preview open even if view counter request fails */
    }
  }

  const featuredPost = useMemo(() => {
    if (!posts.length) return null
    return posts.find((p) => p.featured) || posts[0]
  }, [posts])

  const categoriesWithCounts = useMemo(
    () =>
      CATEGORY_META.map((cat) => ({
        ...cat,
        count:
          cat.id === 'all'
            ? posts.length
            : posts.filter((p) => p.category === cat.id).length,
      })),
    [posts]
  )

  const showFeatured = Boolean(featuredPost && activeCategory === 'all' && !searchQuery.trim())

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return posts.filter((p) => {
      if (showFeatured && featuredPost && p._id === featuredPost._id) return false
      const matchCat = activeCategory === 'all' || p.category === activeCategory
      const matchQ =
        !q ||
        p.title?.toLowerCase().includes(q) ||
        p.summary?.toLowerCase().includes(q) ||
        p.content?.toLowerCase().includes(q) ||
        p.author?.toLowerCase().includes(q)
      return matchCat && matchQ
    })
  }, [posts, activeCategory, searchQuery, showFeatured, featuredPost])

  return (
    <div style={{ minHeight: '100vh', background: '#080c10', color: '#e2e8f0', fontFamily: "'Inter','SF Pro Display',-apple-system,sans-serif" }}>
      <style>{`
        .bl-navbar {
          position: sticky; top: 0; z-index: 40;
          backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px);
          background: rgba(8,12,16,0.85); border-bottom: 1px solid rgba(255,255,255,0.06);
          padding: 16px 5%; display: flex; align-items: center; justify-content: space-between; gap: 16px;
        }
        .bl-back-btn {
          display: inline-flex; align-items: center; gap: 8px;
          color: rgba(255,255,255,0.65); text-decoration: none; font-size: 0.85rem;
          padding: 8px 14px; border-radius: 8px; border: 1px solid rgba(255,255,255,0.08);
          background: rgba(255,255,255,0.03); transition: all 0.2s ease;
        }
        .bl-back-btn:hover { color: #34d399; border-color: rgba(52,211,153,0.3); background: rgba(52,211,153,0.05); }

        .bl-layout {
          max-width: 1200px; margin: 0 auto; padding: 48px 5% 100px;
          display: grid; grid-template-columns: 260px 1fr; gap: 48px; align-items: start;
        }
        .bl-mobile-controls { display: none; margin-bottom: 24px; }
        @media (max-width: 900px) {
          .bl-layout { grid-template-columns: 1fr; padding-top: 28px; }
          .bl-sidebar { display: none; }
          .bl-mobile-controls { display: block; }
        }

        .bl-sidebar { position: sticky; top: 80px; }

        .bl-cat-item {
          display: flex; align-items: center; gap: 10px;
          padding: 10px 14px; border-radius: 10px;
          color: rgba(255,255,255,0.48); font-size: 0.83rem;
          cursor: pointer; transition: all 0.2s;
          border: 1px solid transparent; margin-bottom: 4px;
          background: none; width: 100%; text-align: left;
        }
        .bl-cat-item:hover { color: rgba(255,255,255,0.85); background: rgba(255,255,255,0.03); }
        .bl-cat-item.active { color: #34d399; background: rgba(52,211,153,0.06); border-color: rgba(52,211,153,0.18); }
        .bl-cat-count {
          margin-left: auto; font-size: 0.72rem; padding: 1px 8px;
          border-radius: 10px; background: rgba(255,255,255,0.05); color: rgba(255,255,255,0.35);
        }
        .bl-cat-item.active .bl-cat-count { background: rgba(52,211,153,0.1); color: rgba(52,211,153,0.85); }

        .bl-search {
          width: 100%; padding: 11px 14px 11px 42px;
          background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08);
          border-radius: 10px; color: #e2e8f0; font-size: 0.85rem;
          outline: none; transition: border-color 0.2s, background 0.2s; box-sizing: border-box;
        }
        .bl-search:focus { border-color: rgba(52,211,153,0.35); background: rgba(52,211,153,0.03); }
        .bl-search::placeholder { color: rgba(255,255,255,0.28); }

        .bl-featured {
          border-radius: 18px; overflow: hidden;
          border: 1px solid rgba(255,255,255,0.08);
          background: rgba(255,255,255,0.02);
          display: grid; grid-template-columns: 1fr 1fr;
          margin-bottom: 44px; transition: border-color 0.3s, transform 0.3s;
          cursor: pointer;
        }
        .bl-featured:hover { border-color: rgba(52,211,153,0.3); transform: translateY(-3px); }
        .bl-featured-img { width: 100%; height: 100%; object-fit: cover; min-height: 320px; display: block; transition: transform 0.4s; }
        .bl-featured:hover .bl-featured-img { transform: scale(1.03); }
        @media (max-width: 700px) { .bl-featured { grid-template-columns: 1fr; } .bl-featured-img { min-height: 220px; } }

        .bl-card {
          border-radius: 14px; overflow: hidden;
          border: 1px solid rgba(255,255,255,0.08);
          background: rgba(255,255,255,0.02);
          display: flex; flex-direction: column;
          transition: border-color 0.3s, transform 0.3s, box-shadow 0.3s; cursor: pointer;
        }
        .bl-card:hover { border-color: rgba(52,211,153,0.25); transform: translateY(-4px); box-shadow: 0 16px 48px rgba(0,0,0,0.5); }
        .bl-card-img { width: 100%; height: 200px; object-fit: cover; display: block; transition: transform 0.4s; }
        .bl-card:hover .bl-card-img { transform: scale(1.04); }

        .bl-badge {
          display: inline-flex; align-items: center; gap: 5px;
          padding: 3px 10px; border-radius: 6px; font-size: 0.72rem; font-weight: 600;
        }

        .bl-author-avatar {
          width: 28px; height: 28px; border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
          font-size: 0.75rem; font-weight: 700; flex-shrink: 0;
          background: rgba(52,211,153,0.1); color: #34d399;
          border: 1px solid rgba(52,211,153,0.2);
        }

        .bl-read-more {
          display: inline-flex; align-items: center; gap: 5px;
          color: rgba(255,255,255,0.45); font-size: 0.78rem;
          transition: color 0.2s;
        }
        .bl-card:hover .bl-read-more { color: #34d399; }

        .bl-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 20px; }

        .bl-empty {
          text-align: center; padding: 72px 24px;
          border-radius: 16px; border: 1px dashed rgba(255,255,255,0.08);
          background: rgba(255,255,255,0.01);
        }
      `}</style>

      {/* Navbar */}
      <nav className="bl-navbar">
        <Link to="/" className="bl-back-btn">
          <ArrowLeft size={14} /> Back to Home
        </Link>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <BookOpen size={16} style={{ color: '#34d399' }} />
          <span style={{ color: 'rgba(255,255,255,0.75)', fontSize: '0.85rem', fontWeight: 600 }}>Alice Blog</span>
        </div>
        <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
          <Link to="/privacy" style={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.78rem', textDecoration: 'none' }}>Privacy</Link>
          <Link to="/auth" style={{ color: '#34d399', fontSize: '0.78rem', fontWeight: 600, textDecoration: 'none' }}>Sign In</Link>
        </div>
      </nav>

      {/* Hero */}
      <div style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', padding: '56px 5% 44px', background: 'linear-gradient(180deg, rgba(52,211,153,0.04) 0%, transparent 100%)', textAlign: 'center' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '5px 14px', borderRadius: 20, background: 'rgba(52,211,153,0.08)', border: '1px solid rgba(52,211,153,0.2)', marginBottom: 20 }}>
          <Rss size={13} style={{ color: '#34d399' }} />
          <span style={{ color: '#34d399', fontSize: '0.72rem', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase' }}>The Alice Blog</span>
        </div>
        <h1 style={{ fontSize: 'clamp(2rem, 5vw, 3rem)', fontWeight: 800, letterSpacing: '-0.02em', margin: '0 0 14px', background: 'linear-gradient(135deg, #f8fafc, rgba(255,255,255,0.55))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
          Insights from Team Alice
        </h1>
        <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.95rem', maxWidth: 500, margin: '0 auto', lineHeight: 1.75 }}>
          Product updates, engineering deep-dives, security research, and proctoring tutorials — updated directly from Alice Admin.
        </p>
        <div style={{ marginTop: 20, display: 'flex', justifyContent: 'center', gap: 16, alignItems: 'center' }}>
          <span style={{ color: 'rgba(255,255,255,0.35)', fontSize: '0.78rem' }}>
            {loading ? 'Loading articles...' : `${posts.length} ${posts.length === 1 ? 'article' : 'articles'} published`}
          </span>
          <span style={{ color: 'rgba(255,255,255,0.15)' }}>•</span>
          <span style={{ color: 'rgba(52,211,153,0.8)', fontSize: '0.78rem' }}>Live synced</span>
        </div>
      </div>

      {/* Layout */}
      <div className="bl-layout">
        {/* Sidebar */}
        <aside className="bl-sidebar">
          <div style={{ position: 'relative', marginBottom: 28 }}>
            <Search size={14} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.3)', pointerEvents: 'none' }} />
            <input
              type="text"
              placeholder="Search articles..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bl-search"
            />
          </div>

          <div style={{ color: 'rgba(255,255,255,0.3)', fontSize: '0.68rem', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 12 }}>Categories</div>
          {categoriesWithCounts.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setActiveCategory(c.id)}
              className={`bl-cat-item ${activeCategory === c.id ? 'active' : ''}`}
            >
              <c.icon size={13} />
              {c.label}
              <span className="bl-cat-count">{c.count}</span>
            </button>
          ))}

          <div style={{ marginTop: 32, padding: '18px', borderRadius: 12, background: 'rgba(52,211,153,0.03)', border: '1px solid rgba(52,211,153,0.1)' }}>
            <div style={{ color: 'rgba(255,255,255,0.3)', fontSize: '0.68rem', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 14 }}>Quick Links</div>
            {[
              { label: 'Privacy Policy', to: '/privacy' },
              { label: 'Terms of Service', to: '/terms' },
              { label: 'Get Started Free', to: '/auth' },
            ].map((l) => (
              <Link
                key={l.label}
                to={l.to}
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: 'rgba(255,255,255,0.5)', fontSize: '0.82rem', textDecoration: 'none', padding: '7px 0', borderBottom: '1px solid rgba(255,255,255,0.04)', transition: 'color 0.2s' }}
                onMouseEnter={(e) => { e.currentTarget.style.color = '#34d399' }}
                onMouseLeave={(e) => { e.currentTarget.style.color = 'rgba(255,255,255,0.5)' }}
              >
                {l.label}
                <ArrowUpRight size={12} style={{ opacity: 0.5 }} />
              </Link>
            ))}
          </div>
        </aside>

        {/* Main Content */}
        <main>
          {/* Mobile Search + Categories */}
          <div className="bl-mobile-controls">
            <div style={{ position: 'relative', marginBottom: 12 }}>
              <Search size={14} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.3)' }} />
              <input
                type="text"
                placeholder="Search articles..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bl-search"
              />
            </div>
            <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 4 }}>
              {categoriesWithCounts.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setActiveCategory(c.id)}
                  style={{
                    whiteSpace: 'nowrap',
                    padding: '6px 12px',
                    borderRadius: 999,
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    border: activeCategory === c.id ? '1px solid rgba(52,211,153,0.4)' : '1px solid rgba(255,255,255,0.08)',
                    background: activeCategory === c.id ? 'rgba(52,211,153,0.12)' : 'rgba(255,255,255,0.03)',
                    color: activeCategory === c.id ? '#34d399' : 'rgba(255,255,255,0.55)',
                  }}
                >
                  {c.label} ({c.count})
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 18px', borderRadius: 12, border: '1px solid rgba(248,113,113,0.3)', background: 'rgba(248,113,113,0.08)', marginBottom: 28, fontSize: '0.85rem', color: '#fca5a5' }}>
              <span>{error}</span>
              <button type="button" onClick={fetchBlogs} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: 'rgba(255,255,255,0.08)', border: 'none', color: '#fff', padding: '6px 12px', borderRadius: 8, cursor: 'pointer', fontSize: '0.78rem', fontWeight: 600 }}>
                <RefreshCw size={12} /> Retry
              </button>
            </div>
          )}

          {loading ? (
            <div className="bl-grid">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} style={{ height: 340, borderRadius: 14, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }} />
              ))}
            </div>
          ) : (
            <>
              {/* Featured Post */}
              {showFeatured && featuredPost && (
                <div>
                  <div style={{ color: 'rgba(255,255,255,0.3)', fontSize: '0.68rem', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 14 }}>
                    Featured
                  </div>
                  <div className="bl-featured" onClick={() => openArticle(featuredPost)}>
                    <div style={{ overflow: 'hidden' }}>
                      <img src={featuredPost.image} alt={featuredPost.title} className="bl-featured-img" />
                    </div>
                    <div style={{ padding: '36px 32px', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 14 }}>
                      <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
                        <span
                          className="bl-badge"
                          style={{
                            background: `${CATEGORY_COLORS[featuredPost.category] || '#34d399'}18`,
                            color: CATEGORY_COLORS[featuredPost.category] || '#34d399',
                            border: `1px solid ${CATEGORY_COLORS[featuredPost.category] || '#34d399'}30`,
                          }}
                        >
                          <Tag size={10} /> {featuredPost.category}
                        </span>
                        <span style={{ color: 'rgba(255,255,255,0.35)', fontSize: '0.75rem' }}>{featuredPost.read_time}</span>
                      </div>
                      <h2 style={{ color: '#f8fafc', fontSize: '1.5rem', fontWeight: 800, lineHeight: 1.3, letterSpacing: '-0.02em', margin: 0 }}>
                        {featuredPost.title}
                      </h2>
                      <p style={{ color: 'rgba(255,255,255,0.55)', fontSize: '0.88rem', lineHeight: 1.75, margin: 0 }}>
                        {featuredPost.summary}
                      </p>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: 12, borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <div className="bl-author-avatar">{(featuredPost.author || 'A')[0].toUpperCase()}</div>
                          <div>
                            <div style={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.82rem', fontWeight: 500 }}>{featuredPost.author}</div>
                            <div style={{ color: 'rgba(255,255,255,0.35)', fontSize: '0.73rem', display: 'flex', alignItems: 'center', gap: 5, marginTop: 1 }}>
                              <Calendar size={10} /> {formatDate(featuredPost.created_at)}
                            </div>
                          </div>
                        </div>
                        <span style={{ color: '#34d399', fontSize: '0.8rem', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                          Read article <ArrowUpRight size={14} />
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Section Header */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
                <div style={{ color: 'rgba(255,255,255,0.35)', fontSize: '0.68rem', letterSpacing: '0.12em', textTransform: 'uppercase' }}>
                  {searchQuery ? `Results for "${searchQuery}"` : activeCategory === 'all' ? 'Latest Articles' : activeCategory}
                </div>
                <div style={{ color: 'rgba(255,255,255,0.35)', fontSize: '0.75rem' }}>
                  {filtered.length} {filtered.length === 1 ? 'article' : 'articles'}
                </div>
              </div>

              {/* Cards Grid */}
              {filtered.length > 0 ? (
                <div className="bl-grid">
                  {filtered.map((post) => {
                    const color = CATEGORY_COLORS[post.category] || '#34d399'
                    return (
                      <div key={post._id} className="bl-card" onClick={() => openArticle(post)}>
                        <div style={{ overflow: 'hidden', height: 200 }}>
                          <img src={post.image} alt={post.title} className="bl-card-img" />
                        </div>
                        <div style={{ padding: '22px', display: 'flex', flexDirection: 'column', flex: 1 }}>
                          <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 12 }}>
                            <span className="bl-badge" style={{ background: `${color}15`, color, border: `1px solid ${color}25` }}>
                              <Tag size={9} />{post.category}
                            </span>
                            <span style={{ color: 'rgba(255,255,255,0.35)', fontSize: '0.72rem' }}>{post.read_time}</span>
                          </div>
                          <h3 style={{ color: '#f1f5f9', fontSize: '1.02rem', fontWeight: 700, lineHeight: 1.4, marginBottom: 10, letterSpacing: '-0.01em' }}>
                            {post.title}
                          </h3>
                          <p style={{ color: 'rgba(255,255,255,0.48)', fontSize: '0.83rem', lineHeight: 1.7, marginBottom: 18, flex: 1 }}>
                            {post.summary}
                          </p>
                          <div style={{ paddingTop: 14, borderTop: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                              <div className="bl-author-avatar" style={{ width: 26, height: 26, fontSize: '0.7rem' }}>
                                {(post.author || 'A')[0].toUpperCase()}
                              </div>
                              <div>
                                <div style={{ color: 'rgba(255,255,255,0.75)', fontSize: '0.78rem', fontWeight: 500 }}>{post.author}</div>
                                <div style={{ color: 'rgba(255,255,255,0.35)', fontSize: '0.68rem', display: 'flex', alignItems: 'center', gap: 4 }}>
                                  <Calendar size={9} />{formatDate(post.created_at)}
                                </div>
                              </div>
                            </div>
                            <span className="bl-read-more">Read <ArrowUpRight size={12} /></span>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              ) : !showFeatured ? (
                <div className="bl-empty">
                  <Search size={40} style={{ color: 'rgba(255,255,255,0.15)', margin: '0 auto 16px', display: 'block' }} />
                  <div style={{ color: 'rgba(255,255,255,0.7)', fontSize: '1rem', fontWeight: 600, marginBottom: 8 }}>
                    {posts.length === 0 ? 'No published articles yet' : 'No matching articles found'}
                  </div>
                  <div style={{ color: 'rgba(255,255,255,0.35)', fontSize: '0.85rem', marginBottom: 20 }}>
                    {posts.length === 0
                      ? 'Articles published by the admin will appear here.'
                      : 'Try a different search term or category.'}
                  </div>
                  {(searchQuery || activeCategory !== 'all') && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('')
                        setActiveCategory('all')
                      }}
                      style={{ padding: '9px 20px', borderRadius: 8, background: 'rgba(52,211,153,0.08)', border: '1px solid rgba(52,211,153,0.2)', color: '#34d399', fontSize: '0.83rem', cursor: 'pointer', fontFamily: 'inherit' }}
                    >
                      Clear filters
                    </button>
                  )}
                </div>
              ) : null}
            </>
          )}

          {/* CTA */}
          <div style={{ marginTop: 60, padding: '36px', borderRadius: 16, background: 'linear-gradient(135deg, rgba(52,211,153,0.05), rgba(96,165,250,0.03))', border: '1px solid rgba(52,211,153,0.12)', textAlign: 'center' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 7, padding: '4px 12px', borderRadius: 20, background: 'rgba(52,211,153,0.08)', border: '1px solid rgba(52,211,153,0.2)', marginBottom: 16 }}>
              <span style={{ width: 5, height: 5, borderRadius: '50%', background: '#34d399', display: 'inline-block' }} />
              <span style={{ color: '#34d399', fontSize: '0.7rem', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase' }}>Stay Updated</span>
            </div>
            <h3 style={{ color: '#e2e8f0', fontSize: '1.3rem', fontWeight: 700, marginBottom: 10 }}>Never miss an update</h3>
            <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.87rem', maxWidth: 380, margin: '0 auto 24px' }}>
              Follow the Alice blog for the latest features, security updates, and proctoring insights.
            </p>
            <Link
              to="/auth"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '11px 28px', borderRadius: 10, background: 'rgba(52,211,153,0.1)', border: '1px solid rgba(52,211,153,0.25)', color: '#34d399', fontWeight: 600, fontSize: '0.88rem', textDecoration: 'none', transition: 'all 0.2s' }}
              onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(52,211,153,0.15)'; e.currentTarget.style.borderColor = 'rgba(52,211,153,0.4)' }}
              onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(52,211,153,0.1)'; e.currentTarget.style.borderColor = 'rgba(52,211,153,0.25)' }}
            >
              Get started free <ArrowUpRight size={15} />
            </Link>
          </div>
        </main>
      </div>

      {/* Article Reader Modal */}
      <AnimatePresence>
        {readingPost && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setReadingPost(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
          >
            <motion.article
              initial={{ opacity: 0, scale: 0.96, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 14 }}
              transition={{ type: 'spring', stiffness: 360, damping: 30 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-white/10 bg-[#0d1218] p-6 sm:p-8 text-slate-100 shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setReadingPost(null)}
                aria-label="Close article"
                className="sticky top-0 float-right flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/5 text-zinc-300 hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>

              {readingPost.image && (
                <img
                  src={readingPost.image}
                  alt={readingPost.title}
                  className="mb-6 h-56 sm:h-72 w-full rounded-2xl object-cover border border-white/10"
                />
              )}

              <div className="mb-4 flex flex-wrap items-center gap-3 text-xs">
                <span
                  className="bl-badge"
                  style={{
                    background: `${CATEGORY_COLORS[readingPost.category] || '#34d399'}18`,
                    color: CATEGORY_COLORS[readingPost.category] || '#34d399',
                    border: `1px solid ${CATEGORY_COLORS[readingPost.category] || '#34d399'}30`,
                  }}
                >
                  <Tag size={10} /> {readingPost.category}
                </span>
                <span className="inline-flex items-center gap-1 text-zinc-400">
                  <Clock className="h-3.5 w-3.5" /> {readingPost.read_time}
                </span>
                <span className="inline-flex items-center gap-1 text-zinc-400">
                  <Eye className="h-3.5 w-3.5" /> {(readingPost.views || 0).toLocaleString()} views
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white leading-snug">
                {readingPost.title}
              </h1>

              <div className="mt-4 flex items-center gap-3 border-b border-white/10 pb-5">
                <div className="bl-author-avatar">{(readingPost.author || 'A')[0].toUpperCase()}</div>
                <div>
                  <p className="text-sm font-semibold text-zinc-100">{readingPost.author}</p>
                  <p className="text-xs text-zinc-400">{formatDate(readingPost.created_at)}</p>
                </div>
              </div>

              <div className="mt-6 whitespace-pre-wrap text-sm sm:text-base leading-relaxed text-zinc-300">
                {readingPost.content}
              </div>
            </motion.article>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
