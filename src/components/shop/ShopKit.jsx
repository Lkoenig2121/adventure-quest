import { useEffect, useRef, useState } from 'react'

// Shared building blocks for every shop screen: a three-column "night market"
// layout (keeper · item list · detail card) themed per shop via an accent key.

export const SHOP_THEMES = ['brass', 'moss', 'arcane', 'royal']

const LANTERNS = [
  { left: '6%',  top: '10%', delay: '0s',   size: 10 },
  { left: '18%', top: '4%',  delay: '1.2s', size: 7 },
  { left: '74%', top: '7%',  delay: '0.6s', size: 9 },
  { left: '90%', top: '14%', delay: '2s',   size: 6 },
  { left: '48%', top: '2%',  delay: '1.6s', size: 8 },
]

export function ShopFrame({ theme = 'brass', keeper, title, subtitle, gold, tabs, activeTab, onTab, message, list, detail, exits }) {
  return (
    <div className={`shop-root shop-theme-${theme}`}>
      <div className="shop-backdrop" aria-hidden="true">
        {LANTERNS.map((l, i) => (
          <span key={i} className="shop-lantern" style={{ left: l.left, top: l.top, width: l.size, height: l.size, animationDelay: l.delay }} />
        ))}
        <div className="shop-awning" />
      </div>

      <div className="shop-grid">
        {/* Left: keeper, wallet, navigation */}
        <aside className="shop-panel shop-keeper">
          <div className="shop-keeper-avatar">{keeper.icon}</div>
          <div className="text-center">
            <div className="shop-eyebrow">{keeper.role}</div>
            <div className="shop-keeper-name">{keeper.name}</div>
          </div>
          <p className="shop-speech">“{keeper.line}”</p>

          <div className="shop-wallet">
            <span className="shop-eyebrow">Your purse</span>
            <span className="shop-wallet-amount">🪙 {gold.toLocaleString()}</span>
          </div>

          {tabs && tabs.length > 1 && (
            <nav className="flex flex-col gap-2 w-full">
              {tabs.map(t => (
                <button
                  key={t.id}
                  onClick={() => onTab(t.id)}
                  className={`shop-tab ${activeTab === t.id ? 'is-active' : ''}`}
                >
                  <span>{t.icon}</span> {t.label}
                </button>
              ))}
            </nav>
          )}

          <div className="mt-auto flex flex-col gap-2 w-full pt-2">
            {exits.map(e => (
              <button key={e.label} onClick={e.onClick} className="shop-exit">
                {e.label}
              </button>
            ))}
          </div>
        </aside>

        {/* Centre: list */}
        <main className="shop-panel shop-list-panel">
          <header className="shop-list-header">
            <h1 className="shop-title">{title}</h1>
            {subtitle && <p className="shop-subtitle">{subtitle}</p>}
          </header>
          {list}
        </main>

        {/* Right: detail */}
        <section className="shop-panel shop-detail-panel">{detail}</section>
      </div>

      {message && (
        <div className={`shop-toast ${message.type === 'success' ? 'is-success' : 'is-error'} animate-fade-in`} role="status">
          {message.text}
        </div>
      )}
    </div>
  )
}

// Collapsible category groups of compact rows.
export function ShopList({ scrollRef, groups, selectedKey, onSelect, defaultOpen = true }) {
  const [closed, setClosed] = useState(() => new Set(defaultOpen ? [] : groups.map(g => g.label)))
  const toggle = (label) => setClosed(prev => {
    const next = new Set(prev)
    next.has(label) ? next.delete(label) : next.add(label)
    return next
  })

  return (
    <div ref={scrollRef} className="shop-scroll">
      {groups.map(g => {
        const open = !closed.has(g.label)
        return (
          <div key={g.label} className="mb-3">
            <button className="shop-group" onClick={() => toggle(g.label)} aria-expanded={open}>
              <span className={`shop-caret ${open ? 'is-open' : ''}`}>▸</span>
              <span className="flex-1 text-left">{g.label}</span>
              <span className="shop-count">{g.rows.length}</span>
            </button>
            {open && (
              g.rows.length === 0 ? (
                <div className="shop-empty">{g.empty || 'Nothing here yet.'}</div>
              ) : (
                <ul className="mt-1.5 flex flex-col gap-1">
                  {g.rows.map(r => (
                    <li key={r.key}>
                      <button
                        onClick={() => onSelect(r.key)}
                        className={`shop-row ${selectedKey === r.key ? 'is-selected' : ''} ${r.dim ? 'is-dim' : ''}`}
                      >
                        <span className="shop-row-icon">{r.icon}</span>
                        <span className="flex-1 min-w-0 text-left">
                          <span className="block truncate font-semibold">{r.name}</span>
                          {r.sub && <span className="block truncate text-xs opacity-60">{r.sub}</span>}
                        </span>
                        {r.badge && <span className={`shop-badge shop-badge-${r.badge.tone}`}>{r.badge.text}</span>}
                        {r.right && <span className="shop-row-right">{r.right}</span>}
                      </button>
                    </li>
                  ))}
                </ul>
              )
            )}
          </div>
        )
      })}
    </div>
  )
}

// Right-hand card for the selected entry.
export function ShopDetail({ icon, name, tags = [], description, stats = [], priceLabel, price, actions = [] }) {
  return (
    <div className="flex flex-col h-full animate-fade-in" key={name}>
      <div className="shop-detail-hero">
        <span className="shop-detail-icon">{icon}</span>
      </div>
      <h2 className="shop-detail-name">{name}</h2>
      {tags.length > 0 && (
        <div className="flex flex-wrap justify-center gap-1.5 mb-3">
          {tags.map(t => <span key={t.text} className={`shop-badge shop-badge-${t.tone || 'plain'}`}>{t.text}</span>)}
        </div>
      )}
      {description && <p className="shop-detail-desc">{description}</p>}
      {stats.length > 0 && (
        <dl className="shop-stats">
          {stats.map(s => (
            <div key={s.label} className="shop-stat">
              <dt>{s.label}</dt>
              <dd>{s.value}</dd>
            </div>
          ))}
        </dl>
      )}
      <div className="mt-auto pt-4">
        {price != null && (
          <div className="shop-price">
            <span className="shop-eyebrow">{priceLabel || 'Price'}</span>
            <span className="shop-price-amount">🪙 {price.toLocaleString()}</span>
          </div>
        )}
        <div className="flex flex-col gap-2">
          {actions.map(a => (
            <button
              key={a.label}
              onClick={a.onClick}
              disabled={a.disabled}
              className={`shop-action shop-action-${a.tone || 'primary'}`}
            >
              {a.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

export function ShopDetailEmpty({ text = 'Pick something from the list to take a closer look.' }) {
  return (
    <div className="h-full flex flex-col items-center justify-center text-center gap-3 opacity-70">
      <span className="text-5xl">🏮</span>
      <p className="text-sm max-w-[14rem]">{text}</p>
    </div>
  )
}

export const bonusStats = (bonuses = {}) =>
  Object.entries(bonuses).map(([el, v]) => ({ label: el.charAt(0).toUpperCase() + el.slice(1), value: `+${v}%` }))

// Flash a message for a few seconds.
export function useShopToast() {
  const [message, setMessage] = useState(null)
  const timer = useRef(null)
  useEffect(() => () => clearTimeout(timer.current), [])
  const flash = (type, text, ms = 2600) => {
    setMessage({ type, text })
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setMessage(null), ms)
  }
  return [message, flash]
}
