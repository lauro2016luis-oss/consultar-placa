import { Link } from 'react-router-dom'
import { Car, Shield, Heart } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-400 mt-auto">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-6">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-7 h-7 bg-mercosul rounded flex items-center justify-center">
                <Car className="w-4 h-4 text-white" />
              </div>
              <span className="text-white font-black text-base">ConsultaPlaca</span>
            </div>
            <p className="text-sm leading-relaxed">
              Consulte informações completas de veículos antes de comprar. Evite golpes e compras problemáticas.
            </p>
          </div>

          {/* Links */}
          <div>
            <h4 className="text-white font-bold mb-3 text-sm uppercase tracking-wide">Navegação</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/" className="hover:text-white transition-colors">Consultar Placa</Link></li>
              <li><Link to="/historico" className="hover:text-white transition-colors">Histórico</Link></li>
              <li><Link to="/planos" className="hover:text-white transition-colors">Planos e Preços</Link></li>
            </ul>
          </div>

          {/* Info */}
          <div>
            <h4 className="text-white font-bold mb-3 text-sm uppercase tracking-wide">Informações</h4>
            <ul className="space-y-2 text-sm">
              <li className="flex items-center gap-1.5"><Shield className="w-3.5 h-3.5 text-green-500" /> Dados seguros e privados</li>
              <li>Consultas em tempo real</li>
              <li>Gratuito com anúncios</li>
              <li>Premium sem anúncios — R$9,90/mês</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 pt-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs">
          <span>© {new Date().getFullYear()} ConsultaPlaca. Todos os direitos reservados.</span>
          <span className="flex items-center gap-1">
            Feito com <Heart className="w-3 h-3 text-red-500 fill-red-500" /> no Brasil
          </span>
        </div>

        <p className="text-xs text-gray-600 mt-3 text-center">
          As informações são obtidas de bases públicas e podem não refletir atualizações em tempo real. Sempre verifique com os órgãos oficiais antes de finalizar uma compra.
        </p>
      </div>
    </footer>
  )
}
