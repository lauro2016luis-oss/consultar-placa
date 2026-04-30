import { Link } from 'react-router-dom'
import { Car, Crown } from 'lucide-react'
import { getPremiumStatus } from '../utils/storage'

export default function Header() {
  const isPremium = getPremiumStatus()

  return (
    <header className="sticky top-0 z-50 shadow-md" style={{ background: '#003399' }}>
      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-8 h-8 bg-white rounded-md flex items-center justify-center shadow">
            <Car className="w-5 h-5 text-mercosul" />
          </div>
          <div className="flex flex-col leading-none">
            <span className="text-white font-black text-base tracking-tight">ConsultaPlaca</span>
            <span className="text-blue-200 text-[10px] font-medium">Consulta de Veículos</span>
          </div>
        </Link>

        {isPremium ? (
          <span className="flex items-center gap-1 bg-yellow-400 text-gray-900 px-2.5 py-1 rounded-full text-xs font-black">
            <Crown className="w-3 h-3" /> PREMIUM
          </span>
        ) : (
          <Link
            to="/planos"
            className="flex items-center gap-1 bg-white/10 hover:bg-white/20 border border-white/20 text-white px-3 py-1.5 rounded-full text-xs font-bold transition-colors"
          >
            <Crown className="w-3 h-3 text-yellow-400" /> Assinar
          </Link>
        )}
      </div>
    </header>
  )
}
