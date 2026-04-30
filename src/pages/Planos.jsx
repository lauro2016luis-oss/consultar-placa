import { useState } from 'react'
import { CheckCircle, XCircle, Crown, Zap, Shield, Star, CreditCard, ChevronRight, Lock } from 'lucide-react'
import { getPremiumStatus, setPremiumStatus } from '../utils/storage'
import { useNavigate } from 'react-router-dom'

const FREE_FEATURES = [
  { text: '10 consultas gratuitas por dia', ok: true },
  { text: 'Dados básicos do veículo', ok: true },
  { text: 'Situação de roubo/furto', ok: true },
  { text: 'Status de débitos e multas', ok: true },
  { text: 'Histórico das últimas 10 consultas', ok: true },
  { text: 'Com anúncios', ok: false },
  { text: 'Consultas ilimitadas', ok: false },
  { text: 'Sem anúncios', ok: false },
  { text: 'Histórico completo (50 consultas)', ok: false },
  { text: 'Acesso prioritário', ok: false },
]

const PREMIUM_FEATURES = [
  { text: 'Consultas ilimitadas', ok: true },
  { text: 'Dados completos do veículo', ok: true },
  { text: 'Situação de roubo/furto', ok: true },
  { text: 'Status de débitos e multas', ok: true },
  { text: 'Histórico completo (50 consultas)', ok: true },
  { text: 'Completamente sem anúncios', ok: true },
  { text: 'Recall e restrições detalhadas', ok: true },
  { text: 'Histórico de proprietários', ok: true },
  { text: 'Acesso prioritário', ok: true },
  { text: 'Suporte por e-mail', ok: true },
]

const FAQ = [
  {
    q: 'Como funciona o plano gratuito?',
    a: 'No plano gratuito você pode consultar até 10 placas por dia, com anúncios exibidos nas páginas. As informações são completas e as mesmas do plano premium.',
  },
  {
    q: 'Como cancelo o plano Premium?',
    a: 'Você pode cancelar a qualquer momento antes do próximo vencimento. Envie um e-mail para suporte e o cancelamento é feito em até 24h.',
  },
  {
    q: 'Os dados são confiáveis?',
    a: 'Os dados são obtidos de bases públicas oficiais (Detran, Denatran, Renainf). Porém, recomendamos sempre verificar junto aos órgãos oficiais antes de fechar negócio.',
  },
  {
    q: 'Funciona para qualquer placa do Brasil?',
    a: 'Sim, funciona para placas no formato antigo (ABC-1234) e no formato Mercosul (ABC1D23) de qualquer estado.',
  },
]

export default function Planos() {
  const [openFaq, setOpenFaq] = useState(null)
  const [activating, setActivating] = useState(false)
  const [activated, setActivated] = useState(false)
  const isPremium = getPremiumStatus()
  const navigate = useNavigate()

  function handleActivatePremium() {
    // Em produção, integrar com PagSeguro, Stripe, Mercado Pago, etc.
    // Por ora, simula ativação para demonstração
    setActivating(true)
    setTimeout(() => {
      setPremiumStatus(1)
      setActivating(false)
      setActivated(true)
      setTimeout(() => navigate('/'), 2000)
    }, 1500)
  }

  if (activated) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="bg-white rounded-2xl shadow-xl p-10 max-w-sm w-full text-center">
          <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Crown className="w-8 h-8 text-yellow-500" />
          </div>
          <h2 className="text-2xl font-black text-gray-900 mb-2">Premium Ativado!</h2>
          <p className="text-gray-500 mb-4">Aproveite consultas ilimitadas sem anúncios.</p>
          <div className="w-6 h-6 border-2 border-mercosul border-t-transparent rounded-full animate-spin mx-auto" />
        </div>
      </div>
    )
  }

  if (isPremium) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="bg-white rounded-2xl shadow-xl p-10 max-w-sm w-full text-center">
          <Crown className="w-12 h-12 text-yellow-500 mx-auto mb-4" />
          <h2 className="text-2xl font-black text-gray-900 mb-2">Você já é Premium!</h2>
          <p className="text-gray-500 mb-6">Aproveite consultas ilimitadas e sem anúncios.</p>
          <button onClick={() => navigate('/')} className="w-full bg-mercosul text-white font-bold py-3 rounded-xl hover:bg-mercosul-light transition-colors">
            Fazer uma Consulta
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero */}
      <section className="bg-gradient-to-br from-gray-900 to-gray-800 text-white py-12 px-4 text-center">
        <Crown className="w-10 h-10 text-yellow-400 mx-auto mb-3" />
        <h1 className="text-3xl md:text-4xl font-black mb-3">Planos e Preços</h1>
        <p className="text-gray-300 max-w-xl mx-auto">
          Consulte placas gratuitamente com anúncios, ou assine o Premium por apenas R$9,90/mês e use sem limites e sem anúncios.
        </p>
      </section>

      <div className="max-w-4xl mx-auto px-4 py-10">
        {/* Cards de plano */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          {/* Gratuito */}
          <div className="bg-white rounded-2xl border-2 border-gray-200 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-gray-100">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Plano</p>
              <h2 className="text-2xl font-black text-gray-900 mb-1">Gratuito</h2>
              <div className="flex items-end gap-1 mb-3">
                <span className="text-4xl font-black text-gray-900">R$0</span>
                <span className="text-gray-400 mb-1">/sempre</span>
              </div>
              <p className="text-gray-500 text-sm">Consulte placas sem pagar nada. Com anúncios e limite diário.</p>
            </div>
            <div className="p-6 space-y-2.5">
              {FREE_FEATURES.map(({ text, ok }) => (
                <div key={text} className={`flex items-center gap-2.5 text-sm ${ok ? 'text-gray-700' : 'text-gray-400 line-through'}`}>
                  {ok
                    ? <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                    : <XCircle className="w-4 h-4 text-gray-300 flex-shrink-0" />
                  }
                  {text}
                </div>
              ))}
            </div>
            <div className="px-6 pb-6">
              <button
                onClick={() => navigate('/')}
                className="w-full py-3 rounded-xl border-2 border-gray-200 text-gray-700 font-bold hover:bg-gray-50 transition-colors"
              >
                Continuar Grátis
              </button>
            </div>
          </div>

          {/* Premium */}
          <div className="relative bg-white rounded-2xl border-2 shadow-xl overflow-hidden" style={{ borderColor: '#7C3AED' }}>
            {/* Badge popular */}
            <div className="absolute top-4 right-4 bg-yellow-400 text-gray-900 text-xs font-black px-3 py-1 rounded-full flex items-center gap-1">
              <Star className="w-3 h-3 fill-gray-900" /> MAIS POPULAR
            </div>

            <div className="p-6 border-b border-purple-100" style={{ background: 'linear-gradient(135deg, #4C1D95 0%, #7C3AED 100%)' }}>
              <p className="text-xs font-bold text-purple-200 uppercase tracking-widest mb-1">Plano</p>
              <h2 className="text-2xl font-black text-white mb-1 flex items-center gap-2">
                <Crown className="w-6 h-6 text-yellow-400" /> Premium
              </h2>
              <div className="flex items-end gap-1 mb-1">
                <span className="text-4xl font-black text-white">R$9</span>
                <span className="text-2xl font-black text-white">,90</span>
                <span className="text-purple-200 mb-1">/mês</span>
              </div>
              <p className="text-purple-200 text-sm line-through mb-1">De R$19,90</p>
              <p className="text-yellow-300 text-sm font-semibold">🎉 50% de desconto no lançamento!</p>
            </div>

            <div className="p-6 space-y-2.5">
              {PREMIUM_FEATURES.map(({ text, ok }) => (
                <div key={text} className="flex items-center gap-2.5 text-sm text-gray-700">
                  <CheckCircle className="w-4 h-4 text-purple-600 flex-shrink-0" />
                  {text}
                </div>
              ))}
            </div>

            <div className="px-6 pb-6">
              <button
                onClick={handleActivatePremium}
                disabled={activating}
                className="w-full py-3.5 rounded-xl font-black text-gray-900 flex items-center justify-center gap-2 transition-all shadow-lg hover:shadow-xl disabled:opacity-70"
                style={{ background: activating ? '#D1D5DB' : 'linear-gradient(135deg, #FFB800 0%, #FF8C00 100%)' }}
              >
                {activating ? (
                  <>
                    <div className="w-4 h-4 border-2 border-gray-500 border-t-transparent rounded-full animate-spin" />
                    Processando...
                  </>
                ) : (
                  <>
                    <Zap className="w-5 h-5" /> Assinar Premium
                    <ChevronRight className="w-4 h-4" />
                  </>
                )}
              </button>
              <div className="flex items-center justify-center gap-1.5 mt-3 text-xs text-gray-400">
                <Lock className="w-3 h-3" />
                <span>Pagamento seguro • Cancele quando quiser</span>
              </div>
              <div className="flex justify-center gap-4 mt-2">
                {['Pix', 'Cartão', 'Boleto'].map(p => (
                  <span key={p} className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded">{p}</span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Por que assinar */}
        <div className="bg-blue-50 border border-blue-100 rounded-2xl p-6 mb-10">
          <h3 className="font-black text-gray-900 text-lg mb-4 flex items-center gap-2">
            <Shield className="w-5 h-5 text-mercosul" /> Por que vale a pena assinar?
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { icon: '🚗', title: 'Evite golpes de R$30.000+', desc: 'Uma consulta pode evitar que você compre um carro roubado ou com dívidas ocultas.' },
              { icon: '💰', title: 'Pague menos que um café', desc: 'R$9,90 por mês é menos que um café por dia para sua tranquilidade.' },
              { icon: '⚡', title: 'Use quando precisar', desc: 'Sem limite de consultas. Use para pesquisar quantas placas precisar.' },
            ].map(({ icon, title, desc }) => (
              <div key={title} className="text-center">
                <div className="text-3xl mb-2">{icon}</div>
                <h4 className="font-bold text-gray-900 text-sm mb-1">{title}</h4>
                <p className="text-xs text-gray-500">{desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* FAQ */}
        <div>
          <h3 className="font-black text-gray-900 text-xl mb-4">Perguntas Frequentes</h3>
          <div className="space-y-2">
            {FAQ.map(({ q, a }, i) => (
              <div key={i} className="bg-white rounded-xl border border-gray-100 overflow-hidden shadow-sm">
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full flex items-center justify-between p-5 text-left hover:bg-gray-50 transition-colors"
                >
                  <span className="font-semibold text-gray-900 text-sm">{q}</span>
                  <ChevronRight className={`w-4 h-4 text-gray-400 flex-shrink-0 transition-transform ${openFaq === i ? 'rotate-90' : ''}`} />
                </button>
                {openFaq === i && (
                  <div className="px-5 pb-5">
                    <p className="text-sm text-gray-600 leading-relaxed">{a}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
