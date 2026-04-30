import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Search, ShieldCheck, AlertTriangle, FileText, Gavel, RotateCcw, Wrench,
  ChevronRight, Zap, CheckCircle, Crown
} from 'lucide-react'
import { formatPlaca, isValidPlaca } from '../utils/placaUtils'
import { canConsult, getPremiumStatus } from '../utils/storage'
import AdBanner from '../components/AdBanner'
import PlacaVisual from '../components/PlacaVisual'

const FEATURES = [
  { icon: ShieldCheck, color: 'text-green-600 bg-green-50', title: 'Roubo e Furto', desc: 'Verifique se o veículo consta como roubado ou furtado nos registros policiais.' },
  { icon: Gavel, color: 'text-orange-600 bg-orange-50', title: 'Histórico de Leilão', desc: 'Descubra se o veículo foi a leilão por sinistro, recuperado de roubo ou abandono.' },
  { icon: AlertTriangle, color: 'text-yellow-600 bg-yellow-50', title: 'Recall Pendente', desc: 'Saiba se há recall não reparado pelo fabricante que pode comprometer sua segurança.' },
  { icon: FileText, color: 'text-blue-600 bg-blue-50', title: 'Débitos e Multas', desc: 'IPVA, licenciamento, DPVAT e multas pendentes que podem ser transferidos ao novo dono.' },
  { icon: Wrench, color: 'text-purple-600 bg-purple-50', title: 'Dados Técnicos', desc: 'Chassi, RENAVAM, motor, cilindrada, combustível e muito mais informações.' },
  { icon: RotateCcw, color: 'text-red-600 bg-red-50', title: 'Restrições', desc: 'Restrições financeiras, judiciais, administrativas ou alienação fiduciária.' },
]

const REASONS = [
  { title: 'Evite comprar veículo roubado', desc: 'Veículos roubados podem ser apreendidos pela polícia, e o comprador fica sem o carro e sem o dinheiro.' },
  { title: 'Descubra débitos ocultos', desc: 'IPVA e multas não pagas passam ao novo proprietário. Uma consulta simples evita prejuízos de milhares de reais.' },
  { title: 'Verifique recalls perigosos', desc: 'Recalls pendentes podem indicar riscos sérios de segurança. Saiba antes de colocar sua família em risco.' },
  { title: 'Confirme o histórico real', desc: 'Veja quantos proprietários o veículo teve e se ele já foi reformado após sinistro grave.' },
]

export default function Home() {
  const [placa, setPlaca] = useState('')
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const isPremium = getPremiumStatus()

  function handleChange(e) {
    const formatted = formatPlaca(e.target.value)
    setPlaca(formatted)
    setError('')
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (!isValidPlaca(placa)) {
      setError('Placa inválida. Use o formato ABC-1234 ou ABC1D23 (Mercosul).')
      return
    }
    if (!canConsult()) {
      setError('Limite diário atingido. Assine o Premium para consultas ilimitadas!')
      return
    }
    navigate(`/resultado/${placa.replace('-', '')}`)
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Hero */}
      <section
        className="relative overflow-hidden flex-shrink-0"
        style={{ background: 'linear-gradient(135deg, #001a6e 0%, #003399 50%, #0044BB 100%)' }}
      >
        {/* Decoração de fundo */}
        <div className="absolute inset-0 opacity-5">
          {['ABC-1234', 'XYZ1A23', 'MER0S25', 'BRA1S12'].map((p, i) => (
            <span
              key={i}
              className="absolute font-black text-white select-none"
              style={{
                fontSize: '80px',
                opacity: 0.3,
                top: `${[10, 40, 60, 80][i]}%`,
                left: `${[5, 55, 20, 70][i]}%`,
                transform: `rotate(${[-15, 10, -5, 20][i]}deg)`,
              }}
            >
              {p}
            </span>
          ))}
        </div>

        <div className="relative max-w-4xl mx-auto px-4 py-12 md:py-20 text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-4 py-1.5 text-white/90 text-sm font-medium mb-6">
            <ShieldCheck className="w-4 h-4 text-green-400" />
            Consulta gratuita — Dados verificados
          </div>

          <h1 className="text-3xl md:text-5xl font-black text-white mb-4 leading-tight">
            Consulte qualquer veículo<br />
            <span className="text-accent">antes de comprar</span>
          </h1>
          <p className="text-blue-200 text-base md:text-lg mb-8 max-w-xl mx-auto">
            Veja roubo, débitos, multas, recall, restrições e muito mais pelo número da placa. Evite cair em golpes!
          </p>

          {/* Search Form */}
          <form onSubmit={handleSubmit} className="max-w-md mx-auto">
            <div className="bg-white rounded-2xl p-2 shadow-2xl flex gap-2">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  value={placa}
                  onChange={handleChange}
                  placeholder="ABC-1234 ou ABC1D23"
                  maxLength={8}
                  className="w-full pl-10 pr-3 py-3 text-gray-900 font-black text-lg tracking-widest rounded-xl outline-none placeholder:font-normal placeholder:text-base placeholder:tracking-normal placeholder:text-gray-400 uppercase"
                  autoComplete="off"
                  autoCapitalize="characters"
                  spellCheck={false}
                />
              </div>
              <button
                type="submit"
                className="bg-mercosul hover:bg-mercosul-light text-white font-black px-5 py-3 rounded-xl transition-colors flex items-center gap-2 whitespace-nowrap shadow-lg"
              >
                <Search className="w-4 h-4" />
                Consultar
              </button>
            </div>

            {error && (
              <div className="mt-3 bg-red-500/20 border border-red-400/30 rounded-xl px-4 py-2 text-red-200 text-sm text-left flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                {error}
              </div>
            )}
          </form>

          {/* Exemplos de placa */}
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {['ABC1D23', 'XYZ-5678', 'MNO3P45'].map(p => (
              <button
                key={p}
                onClick={() => { setPlaca(p); setError('') }}
                className="bg-white/10 hover:bg-white/20 border border-white/20 text-white/80 hover:text-white text-xs font-mono px-3 py-1.5 rounded-lg transition-all"
              >
                {p}
              </button>
            ))}
            <span className="text-blue-300 text-xs self-center">← Clique para testar</span>
          </div>
        </div>

        {/* Placa decorativa */}
        <div className="hidden md:flex justify-center pb-8 opacity-20 pointer-events-none">
          <PlacaVisual placa="ABC1D23" size="lg" />
        </div>
      </section>

      <AdBanner slot="leaderboard" />

      {/* O que você vai descobrir */}
      <section className="bg-white py-12 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-2xl md:text-3xl font-black text-gray-900 mb-2">
              O que você vai descobrir
            </h2>
            <p className="text-gray-500">Informações completas e verificadas em segundos</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {FEATURES.map(({ icon: Icon, color, title, desc }) => (
              <div key={title} className="border border-gray-100 rounded-xl p-5 hover:shadow-md transition-shadow group">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center mb-3 ${color}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-gray-900 mb-1">{title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <AdBanner slot="banner" />

      {/* Por que consultar */}
      <section className="bg-gray-50 py-12 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-2xl md:text-3xl font-black text-gray-900 mb-2">
              Por que consultar antes de comprar?
            </h2>
            <p className="text-gray-500">Evite prejuízos que podem custar muito caro</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {REASONS.map(({ title, desc }, i) => (
              <div key={i} className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm flex gap-4">
                <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-red-600 font-black text-sm">{i + 1}</span>
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 mb-1">{title}</h3>
                  <p className="text-sm text-gray-500 leading-relaxed">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Planos CTA */}
      {!isPremium && (
        <section className="py-12 px-4" style={{ background: 'linear-gradient(135deg, #1a0a3e 0%, #7C3AED 100%)' }}>
          <div className="max-w-3xl mx-auto text-center">
            <Crown className="w-10 h-10 text-yellow-400 mx-auto mb-4" />
            <h2 className="text-2xl md:text-3xl font-black text-white mb-3">
              Sem anúncios por apenas <span className="text-yellow-400">R$9,90/mês</span>
            </h2>
            <p className="text-purple-200 mb-6">
              Consultas ilimitadas, sem anúncios, histórico completo e acesso prioritário.
            </p>
            <div className="flex flex-wrap justify-center gap-3 mb-8">
              {['Consultas ilimitadas', 'Sem anúncios', 'Histórico completo', 'Suporte prioritário'].map(f => (
                <span key={f} className="flex items-center gap-1.5 bg-white/10 text-white text-sm px-4 py-2 rounded-full">
                  <CheckCircle className="w-4 h-4 text-green-400" /> {f}
                </span>
              ))}
            </div>
            <a
              href="/planos"
              className="inline-flex items-center gap-2 bg-accent hover:bg-yellow-400 text-gray-900 font-black px-8 py-3 rounded-xl text-lg transition-colors shadow-xl"
            >
              <Zap className="w-5 h-5" /> Assinar Premium
              <ChevronRight className="w-5 h-5" />
            </a>
          </div>
        </section>
      )}
    </div>
  )
}
