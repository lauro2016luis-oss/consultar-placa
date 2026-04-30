import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { History, Search, Trash2, Clock, Car, ChevronRight, AlertTriangle, Crown, Zap } from 'lucide-react'
import { getHistorico, removeFromHistorico, clearHistorico, getPremiumStatus } from '../utils/storage'
import { displayPlaca } from '../utils/placaUtils'
import AdBanner from '../components/AdBanner'

function timeAgo(iso) {
  const diff = Date.now() - new Date(iso).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'agora mesmo'
  if (mins < 60) return `${mins} min atrás`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h atrás`
  const days = Math.floor(hrs / 24)
  if (days < 7) return `${days} dia${days > 1 ? 's' : ''} atrás`
  return new Date(iso).toLocaleDateString('pt-BR')
}

export default function Historico() {
  const [historico, setHistorico] = useState([])
  const [search, setSearch] = useState('')
  const [confirmClear, setConfirmClear] = useState(false)
  const isPremium = getPremiumStatus()

  useEffect(() => {
    setHistorico(getHistorico())
  }, [])

  function handleRemove(placa) {
    setHistorico(removeFromHistorico(placa))
  }

  function handleClear() {
    if (confirmClear) {
      clearHistorico()
      setHistorico([])
      setConfirmClear(false)
    } else {
      setConfirmClear(true)
      setTimeout(() => setConfirmClear(false), 3000)
    }
  }

  const filtered = historico.filter(h =>
    h.placa.toLowerCase().includes(search.toLowerCase()) ||
    (h.marca && h.marca.toLowerCase().includes(search.toLowerCase())) ||
    (h.modelo && h.modelo.toLowerCase().includes(search.toLowerCase()))
  )

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-3xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-black text-gray-900 flex items-center gap-2">
            <History className="w-6 h-6 text-mercosul" />
            Histórico de Consultas
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            Suas últimas {isPremium ? 'consultas (ilimitadas)' : '50 consultas'}
          </p>
        </div>

        <AdBanner slot="banner" />

        {historico.length > 0 && (
          <div className="flex gap-3 mb-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Filtrar por placa ou veículo..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-mercosul/30 bg-white"
              />
            </div>
            {historico.length > 0 && (
              <button
                onClick={handleClear}
                className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${confirmClear ? 'bg-red-600 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-red-50 hover:text-red-600 hover:border-red-200'}`}
              >
                <Trash2 className="w-4 h-4" />
                {confirmClear ? 'Confirmar' : 'Limpar'}
              </button>
            )}
          </div>
        )}

        {filtered.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-12 text-center">
            {historico.length === 0 ? (
              <>
                <Clock className="w-14 h-14 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-bold text-gray-800 mb-2">Nenhuma consulta ainda</h3>
                <p className="text-gray-500 text-sm mb-6">Faça sua primeira consulta de placa</p>
                <Link to="/" className="inline-flex items-center gap-2 bg-mercosul text-white font-bold px-6 py-2.5 rounded-xl hover:bg-mercosul-light transition-colors">
                  <Search className="w-4 h-4" /> Consultar agora
                </Link>
              </>
            ) : (
              <>
                <Search className="w-10 h-10 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">Nenhum resultado para "<strong>{search}</strong>"</p>
              </>
            )}
          </div>
        ) : (
          <div className="space-y-2">
            {filtered.map(item => (
              <div key={item.placa} className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden hover:shadow-md transition-shadow group">
                <div className="flex items-center gap-4 p-4">
                  <div className="w-10 h-10 bg-mercosul/10 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Car className="w-5 h-5 text-mercosul" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="font-black text-gray-900 tracking-widest font-mono">
                        {displayPlaca(item.placa)}
                      </span>
                      {item.marca && (
                        <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full font-medium truncate">
                          {item.marca} {item.modelo}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-3 text-xs text-gray-400">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {timeAgo(item.consultadoEm)}
                      </span>
                      {item.anoModelo && <span>{item.anoModelo}</span>}
                      {item.cor && <span>{item.cor}</span>}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleRemove(item.placa)}
                      className="p-2 text-gray-300 hover:text-red-500 transition-colors rounded-lg hover:bg-red-50"
                      title="Remover do histórico"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    <Link
                      to={`/resultado/${item.placa}`}
                      className="flex items-center gap-1 bg-mercosul text-white text-xs font-bold px-3 py-2 rounded-lg hover:bg-mercosul-light transition-colors"
                    >
                      Ver <ChevronRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {!isPremium && historico.length > 0 && (
          <div className="mt-4 rounded-xl overflow-hidden" style={{ background: 'linear-gradient(135deg, #4C1D95 0%, #7C3AED 100%)' }}>
            <div className="p-4 flex flex-col sm:flex-row items-center gap-4">
              <Crown className="w-8 h-8 text-yellow-400 flex-shrink-0" />
              <div className="flex-1 text-center sm:text-left">
                <p className="text-white font-bold text-sm">Com o Premium, consultas ilimitadas e histórico completo</p>
                <p className="text-purple-200 text-xs">Apenas R$9,90/mês</p>
              </div>
              <Link to="/planos" className="bg-accent hover:bg-yellow-400 text-gray-900 font-black px-4 py-2 rounded-xl flex items-center gap-2 transition-colors whitespace-nowrap text-sm">
                <Zap className="w-3.5 h-3.5" /> Assinar
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
