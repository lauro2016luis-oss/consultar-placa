import { Link, useLocation } from 'react-router-dom'
import { Search, History, Crown } from 'lucide-react'
import { getPremiumStatus } from '../utils/storage'

const NAV = [
  { to: '/',         label: 'Consultar', icon: Search },
  { to: '/historico', label: 'Histórico',  icon: History },
  { to: '/planos',   label: 'Planos',    icon: Crown },
]

export default function BottomNav() {
  const location = useLocation()
  const isPremium = getPremiumStatus()

  const isActive = (path) =>
    path === '/' ? location.pathname === '/' : location.pathname.startsWith(path)

  return (
    <>
      {/* Espaço para não sobrepor o conteúdo */}
      <div className="h-20" />

      <nav
        className="fixed bottom-0 left-0 right-0 z-50 flex"
        style={{
          background: '#fff',
          borderTop: '1px solid #e5e7eb',
          boxShadow: '0 -4px 20px rgba(0,0,0,0.08)',
          paddingBottom: 'env(safe-area-inset-bottom)',
        }}
      >
        {NAV.map(({ to, label, icon: Icon }) => {
          const active = isActive(to)
          const isPlanos = to === '/planos'

          return (
            <Link
              key={to}
              to={to}
              className="flex-1 flex flex-col items-center justify-center py-3 gap-1 relative transition-all"
              style={{ WebkitTapHighlightColor: 'transparent' }}
            >
              {/* Indicador ativo */}
              {active && (
                <span
                  className="absolute top-0 left-1/2 -translate-x-1/2 w-10 h-0.5 rounded-full"
                  style={{ background: '#003399' }}
                />
              )}

              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all ${
                  active
                    ? 'bg-mercosul'
                    : isPlanos && !isPremium
                    ? 'bg-purple-100'
                    : 'bg-transparent'
                }`}
              >
                <Icon
                  className={`w-5 h-5 transition-colors ${
                    active
                      ? 'text-white'
                      : isPlanos && !isPremium
                      ? 'text-purple-600'
                      : 'text-gray-400'
                  }`}
                />
              </div>

              <span
                className={`text-[11px] font-semibold transition-colors ${
                  active
                    ? 'text-mercosul'
                    : isPlanos && !isPremium
                    ? 'text-purple-600'
                    : 'text-gray-400'
                }`}
              >
                {label}
              </span>

              {/* Badge Premium */}
              {isPlanos && !isPremium && (
                <span className="absolute top-2 right-[calc(50%-22px)] w-2 h-2 bg-yellow-400 rounded-full border-2 border-white" />
              )}
            </Link>
          )
        })}
      </nav>
    </>
  )
}
