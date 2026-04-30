import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import {
  Car, Shield, AlertTriangle, XCircle, CheckCircle, Clock,
  Wrench, Users, ChevronRight, Search, Crown,
  Gavel, Bell, DollarSign, Zap, Info, Copy, TrendingUp
} from 'lucide-react'
import { consultarPlaca } from '../utils/api'
import { addToHistorico, getPremiumStatus, canConsult, incrementDailyCount } from '../utils/storage'
import { isValidPlaca, displayPlaca } from '../utils/placaUtils'
import PlacaVisual from '../components/PlacaVisual'

function StatusBadge({ ok, text, size = 'md' }) {
  const cls = ok
    ? 'bg-green-100 text-green-800 border-green-200'
    : 'bg-red-100 text-red-800 border-red-200'
  const dot = ok ? 'bg-green-500' : 'bg-red-500'
  const s = size === 'sm' ? 'text-xs px-2 py-0.5' : 'text-sm px-3 py-1'
  return (
    <span className={`inline-flex items-center gap-1.5 border rounded-full font-semibold ${cls} ${s}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${dot}`} />
      {text}
    </span>
  )
}

function InfoRow({ label, value, highlight }) {
  return (
    <div className="flex items-center justify-between py-2.5 border-b border-gray-100 last:border-0">
      <span className="text-sm text-gray-500">{label}</span>
      <span className={`text-sm font-semibold text-right ${highlight || 'text-gray-900'}`}>{value}</span>
    </div>
  )
}

function SectionCard({ icon: Icon, title, iconBg = 'bg-blue-100 text-blue-600', children, alert }) {
  return (
    <div className={`bg-white rounded-xl border shadow-sm overflow-hidden ${alert === 'danger' ? 'border-red-200' : alert === 'warn' ? 'border-yellow-200' : 'border-gray-100'}`}>
      <div className={`flex items-center gap-3 px-5 py-4 border-b ${alert === 'danger' ? 'bg-red-50 border-red-100' : alert === 'warn' ? 'bg-yellow-50 border-yellow-100' : 'border-gray-100'}`}>
        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${iconBg}`}>
          <Icon className="w-4 h-4" />
        </div>
        <h3 className="font-bold text-gray-900">{title}</h3>
        {alert === 'danger' && <AlertTriangle className="w-4 h-4 text-red-600 ml-auto" />}
        {alert === 'warn' && <Bell className="w-4 h-4 text-yellow-600 ml-auto" />}
      </div>
      <div className="px-5 py-3">{children}</div>
    </div>
  )
}

function Skeleton() {
  return (
    <div className="animate-pulse space-y-4">
      <div className="h-8 bg-gray-200 rounded w-48 mx-auto" />
      <div className="h-32 bg-gray-200 rounded-xl" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-40 bg-gray-200 rounded-xl" />
        ))}
      </div>
    </div>
  )
}

export default function Resultado() {
  const { placa } = useParams()
  const navigate = useNavigate()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)
  const isPremium = getPremiumStatus()

  useEffect(() => {
    if (!placa || !isValidPlaca(placa)) {
      navigate('/')
      return
    }
    if (!canConsult()) {
      setError('Limite diário atingido. Assine o Premium para consultas ilimitadas!')
      setLoading(false)
      return
    }

    setLoading(true)
    setError('')
    incrementDailyCount()

    consultarPlaca(placa)
      .then(result => {
        setData(result)
        addToHistorico({
          placa: result.placa,
          marca: result.marca,
          modelo: result.modelo,
          anoModelo: result.anoModelo,
          cor: result.cor,
        })
      })
      .catch(() => setError('Erro ao consultar. Tente novamente.'))
      .finally(() => setLoading(false))
  }, [placa])

  function copyPlaca() {
    navigator.clipboard.writeText(displayPlaca(placa)).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    })
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="flex flex-col items-center mb-8">
            <div className="w-12 h-12 border-4 border-mercosul border-t-transparent rounded-full animate-spin mb-4" />
            <p className="text-gray-600 font-medium">Consultando placa <span className="font-black text-mercosul">{displayPlaca(placa)}</span>...</p>
            <p className="text-gray-400 text-sm mt-1">Buscando informações nos registros</p>
          </div>
          <Skeleton />
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="bg-white rounded-2xl shadow-lg p-8 max-w-md w-full text-center">
          <XCircle className="w-14 h-14 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-black text-gray-900 mb-2">Ops!</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <div className="flex flex-col gap-3">
            <button onClick={() => navigate('/')} className="w-full bg-mercosul text-white font-bold py-3 rounded-xl">
              Voltar ao início
            </button>
            {!isPremium && (
              <Link to="/planos" className="w-full bg-premium text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2">
                <Crown className="w-4 h-4" /> Assinar Premium
              </Link>
            )}
          </div>
        </div>
      </div>
    )
  }

  if (!data) return null

  const { situacao, debitos } = data
  const hasAlert = situacao.roubadoFurtado || situacao.leilao || situacao.chassiRemarcado || situacao.restricoes.length > 0
  const hasWarn = situacao.recallPendente || debitos.totalPendente > 0
  const allClear = !hasAlert && !hasWarn

  const overallStatus = hasAlert ? 'danger' : hasWarn ? 'warn' : 'ok'
  const statusConfig = {
    ok: { bg: 'bg-green-600', text: 'Situação Regular', icon: CheckCircle, label: 'Nenhum problema encontrado' },
    warn: { bg: 'bg-yellow-500', text: 'Atenção Necessária', icon: AlertTriangle, label: 'Há pendências que precisam de atenção' },
    danger: { bg: 'bg-red-600', text: 'Irregularidades Graves', icon: XCircle, label: 'Veículo com problemas sérios!' },
  }
  const sc = statusConfig[overallStatus]
  const StatusIcon = sc.icon

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top bar */}
      <div className={`${sc.bg} text-white py-3 px-4`}>
        <div className="max-w-4xl mx-auto flex items-center justify-center gap-2 text-sm font-semibold">
          <StatusIcon className="w-4 h-4" />
          {sc.text} — {sc.label}
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6 space-y-5">
        {/* Header Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-6 flex flex-col md:flex-row items-center gap-6">
            <PlacaVisual placa={data.placa} size="lg" />
            <div className="flex-1 text-center md:text-left">
              <div className="flex items-center justify-center md:justify-start gap-2 mb-1">
                <h1 className="text-2xl font-black text-gray-900">{displayPlaca(data.placa)}</h1>
                <button onClick={copyPlaca} className="text-gray-400 hover:text-gray-600 transition-colors" title="Copiar placa">
                  {copied ? <CheckCircle className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
              <p className="text-xl font-bold text-gray-800 mb-1">{data.marca} {data.modelo}</p>
              <p className="text-gray-500 mb-3">{data.versao} • {data.anoFabricacao}/{data.anoModelo} • {data.cor}</p>
              <div className="flex flex-wrap gap-2 justify-center md:justify-start">
                <StatusBadge ok={!situacao.roubadoFurtado} text={situacao.roubadoFurtado ? 'Roubado/Furtado' : 'Não roubado'} />
                <StatusBadge ok={!situacao.leilao} text={situacao.leilao ? 'Em Leilão' : 'Sem histórico de leilão'} />
                <StatusBadge ok={debitos.totalPendente === 0} text={debitos.totalPendente > 0 ? `R$ ${debitos.totalPendente.toFixed(2)} em débitos` : 'Sem débitos'} />
              </div>
            </div>
          </div>

          {/* Ficha rápida — campos principais */}
          <div className="grid grid-cols-3 sm:grid-cols-6 border-t border-gray-100 divide-x divide-gray-100">
            <div className="py-3 px-3 text-center">
              <p className="text-xs text-gray-400 mb-0.5">Ano fab.</p>
              <p className="text-sm font-black text-gray-900">{data.anoFabricacao || '—'}</p>
            </div>
            <div className="py-3 px-3 text-center">
              <p className="text-xs text-gray-400 mb-0.5">Ano mod.</p>
              <p className="text-sm font-black text-gray-900">{data.anoModelo || '—'}</p>
            </div>
            <div className="py-3 px-3 text-center">
              <p className="text-xs text-gray-400 mb-0.5">Tipo</p>
              <p className="text-sm font-black text-gray-900 capitalize">{data.tipoVeiculo || data.categoria || '—'}</p>
            </div>
            <div className="py-3 px-3 text-center">
              <p className="text-xs text-gray-400 mb-0.5">Marca</p>
              <p className="text-sm font-black text-gray-900 truncate">{data.marca || '—'}</p>
            </div>
            <div className="py-3 px-3 text-center">
              <p className="text-xs text-gray-400 mb-0.5">Chassi final</p>
              <p className="text-sm font-black text-gray-900 font-mono">
                {data.tecnico?.chassiFinal ? `***${data.tecnico.chassiFinal}` : '—'}
              </p>
            </div>
            <div className="py-3 px-3 text-center">
              <p className="text-xs text-gray-400 mb-0.5">Combustível</p>
              <p className="text-sm font-black text-gray-900 capitalize">{data.combustivel || '—'}</p>
            </div>
          </div>
        </div>


        {/* Card Valor FIPE — só aparece quando a API retorna o dado */}
        {data.fipe && (
          <div className="bg-white rounded-xl border border-green-200 shadow-sm overflow-hidden">
            <div className="flex items-center gap-3 px-5 py-3 bg-green-50 border-b border-green-100">
              <div className="w-8 h-8 rounded-lg bg-green-100 flex items-center justify-center">
                <TrendingUp className="w-4 h-4 text-green-600" />
              </div>
              <h3 className="font-bold text-gray-900">Valor FIPE</h3>
              {data.fipe.mesReferencia && (
                <span className="ml-auto text-xs text-gray-400">Ref: {data.fipe.mesReferencia}</span>
              )}
            </div>
            <div className="px-5 py-4 flex flex-col sm:flex-row items-center gap-4">
              <div className="text-center sm:text-left">
                <p className="text-xs text-gray-400 mb-1">Valor de mercado (tabela FIPE)</p>
                <p className="text-3xl font-black text-green-700">
                  {data.fipe.valor
                    ? `R$ ${data.fipe.valor.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`
                    : 'Indisponível'}
                </p>
              </div>
              {data.fipe.codigo && (
                <div className="sm:ml-auto text-center sm:text-right">
                  <p className="text-xs text-gray-400 mb-1">Código FIPE</p>
                  <span className="bg-gray-100 text-gray-700 font-mono font-bold px-3 py-1 rounded-lg text-sm">
                    {data.fipe.codigo}
                  </span>
                </div>
              )}
            {/* Histórico de preços FIPE */}
            {data.fipe.historico?.length > 0 && (
              <div className="w-full mt-3 border-t border-gray-100 pt-3">
                <p className="text-xs text-gray-400 mb-2 font-semibold">Histórico de preços (últimos meses)</p>
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {data.fipe.historico.slice(0, 4).map((h, i) => (
                    <div key={i} className="flex-shrink-0 bg-gray-50 rounded-lg px-3 py-2 text-center min-w-[80px]">
                      <p className="text-xs text-gray-400">{h.mes?.replace('-', '/')}</p>
                      <p className="text-xs font-bold text-gray-800">
                        R$ {(h.valor / 1000).toFixed(0)}k
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
            </div>
          </div>
        )}

        {/* Grid de informações */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

          {/* Situação */}
          <SectionCard
            icon={Shield}
            title="Situação do Veículo"
            iconBg={hasAlert ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'}
            alert={hasAlert ? 'danger' : undefined}
          >
            <div className="space-y-2 py-1">
              {[
                { label: 'Roubo / Furto', ok: !situacao.roubadoFurtado, okText: 'Não consta', badText: '⚠️ Consta como roubado/furtado' },
                { label: 'Leilão', ok: !situacao.leilao, okText: 'Sem histórico', badText: '⚠️ Histórico de leilão' },
                { label: 'Chassi', ok: !situacao.chassiRemarcado, okText: 'Íntegro', badText: '⚠️ Chassi remarcado' },
                { label: 'Recall', ok: !situacao.recallPendente, okText: 'Sem recall', badText: '🔧 Recall pendente' },
              ].map(({ label, ok, okText, badText }) => (
                <div key={label} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                  <span className="text-sm text-gray-500">{label}</span>
                  <span className={`text-sm font-semibold ${ok ? 'text-green-700' : 'text-red-700'}`}>
                    {ok ? okText : badText}
                  </span>
                </div>
              ))}

              {situacao.restricoes.length > 0 && (
                <div className="mt-2 p-3 bg-red-50 rounded-lg border border-red-200">
                  <p className="text-xs font-bold text-red-700 mb-1">Restrições Encontradas:</p>
                  {situacao.restricoes.map((r, i) => (
                    <p key={i} className="text-xs text-red-600">• {r}</p>
                  ))}
                </div>
              )}

              {situacao.recallPendente && situacao.recallDescricao && (
                <div className="mt-2 p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                  <p className="text-xs font-bold text-yellow-800 mb-1">Detalhes do Recall:</p>
                  <p className="text-xs text-yellow-700">{situacao.recallDescricao}</p>
                </div>
              )}

              {allClear && (
                <div className="mt-2 flex items-center gap-2 text-green-700 bg-green-50 rounded-lg p-3">
                  <CheckCircle className="w-4 h-4 flex-shrink-0" />
                  <p className="text-sm font-medium">Nenhuma irregularidade encontrada!</p>
                </div>
              )}
            </div>
          </SectionCard>

          {/* Débitos */}
          <SectionCard
            icon={DollarSign}
            title="Débitos e Pendências"
            iconBg={debitos.totalPendente > 0 ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'}
            alert={debitos.totalPendente > 0 ? 'warn' : undefined}
          >
            <InfoRow label="IPVA 2024" value={debitos.ipva.pendente ? `⚠️ R$ ${debitos.ipva.valor.toFixed(2)} pendente` : '✅ Pago'} highlight={debitos.ipva.pendente ? 'text-red-600' : 'text-green-700'} />
            <InfoRow label="Licenciamento" value={debitos.licenciamento.pendente ? `⚠️ R$ ${debitos.licenciamento.valor.toFixed(2)} pendente` : '✅ Regular'} highlight={debitos.licenciamento.pendente ? 'text-red-600' : 'text-green-700'} />
            <InfoRow label="DPVAT" value={debitos.dpvat.pendente ? `⚠️ R$ ${debitos.dpvat.valor.toFixed(2)} pendente` : '✅ Regular'} highlight={debitos.dpvat.pendente ? 'text-red-600' : 'text-green-700'} />

            {debitos.multas.length > 0 && (
              <div className="mt-3">
                <p className="text-xs font-bold text-gray-600 mb-2">Multas ({debitos.multas.length})</p>
                {debitos.multas.map(m => (
                  <div key={m.id} className={`mb-2 p-2.5 rounded-lg border text-xs ${m.situacao === 'pendente' ? 'bg-red-50 border-red-200' : 'bg-gray-50 border-gray-200'}`}>
                    <div className="flex justify-between mb-0.5">
                      <span className="font-semibold text-gray-800">{m.descricao}</span>
                      <span className={`font-bold ${m.situacao === 'pendente' ? 'text-red-600' : 'text-gray-500'}`}>R$ {m.valor}</span>
                    </div>
                    <div className="flex justify-between text-gray-500">
                      <span>{m.data} • {m.pontos} pontos</span>
                      <span className={m.situacao === 'pendente' ? 'text-red-600 font-semibold' : 'text-gray-400'}>
                        {m.situacao === 'pendente' ? 'Pendente' : 'Paga'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {debitos.totalPendente > 0 && (
              <div className="mt-3 p-3 bg-red-600 rounded-lg text-white flex items-center justify-between">
                <span className="text-sm font-bold">Total pendente:</span>
                <span className="text-lg font-black">R$ {debitos.totalPendente.toFixed(2)}</span>
              </div>
            )}
            {debitos.totalPendente === 0 && (
              <div className="mt-3 flex items-center gap-2 text-green-700 bg-green-50 rounded-lg p-3">
                <CheckCircle className="w-4 h-4 flex-shrink-0" />
                <p className="text-sm font-medium">Nenhum débito encontrado!</p>
              </div>
            )}
          </SectionCard>

          {/* Dados Técnicos */}
          <SectionCard icon={Wrench} title="Dados Técnicos" iconBg="bg-purple-100 text-purple-600">
            <InfoRow label="Chassi" value={data.tecnico.chassi} />
            <InfoRow label="RENAVAM" value={data.tecnico.renavam} />
            <InfoRow label="Motor" value={`${data.tecnico.motor} — ${data.combustivel}`} />
            <InfoRow label="Cilindrada" value={data.tecnico.cilindrada} />
            <InfoRow label="Potência" value={data.tecnico.potencia} />
            <InfoRow label="Portas" value={`${data.tecnico.portas} portas`} />
            <InfoRow label="Passageiros" value={`${data.tecnico.passageiros} pessoas`} />
            {data.tecnico.carga && <InfoRow label="Carga" value={data.tecnico.carga} />}
          </SectionCard>

          {/* Histórico de Proprietários */}
          <SectionCard icon={Users} title="Histórico de Proprietários" iconBg="bg-blue-100 text-blue-600">
            <div className="space-y-3 py-1">
              <div className="flex items-center gap-2 mb-3">
                <span className="text-sm text-gray-600">Total de proprietários:</span>
                <span className="font-black text-gray-900 text-lg">{data.historicoProp.length}</span>
              </div>
              <div className="relative">
                <div className="absolute left-3 top-0 bottom-0 w-0.5 bg-gray-200" />
                {data.historicoProp.map((p, i) => (
                  <div key={i} className="relative flex gap-4 pb-4 last:pb-0">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center z-10 flex-shrink-0 border-2 ${i === data.historicoProp.length - 1 ? 'bg-mercosul border-mercosul' : 'bg-white border-gray-300'}`}>
                      <span className={`text-xs font-black ${i === data.historicoProp.length - 1 ? 'text-white' : 'text-gray-500'}`}>{p.numero}</span>
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-gray-800">
                        {i === 0 ? 'Primeiro proprietário' : `${p.numero}º proprietário`}
                        {i === data.historicoProp.length - 1 && <span className="ml-2 text-xs bg-mercosul text-white px-2 py-0.5 rounded-full">Atual</span>}
                      </p>
                      <p className="text-xs text-gray-500">Desde {p.ano} • {p.uf}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </SectionCard>
        </div>


        {/* Upsell consulta completa */}
        <div className="rounded-2xl overflow-hidden border-2 border-red-200" style={{ background: 'linear-gradient(135deg, #1a0a0a 0%, #7f1d1d 100%)' }}>
          <div className="p-5">
            {/* Topo */}
            <div className="flex items-center gap-2 mb-3">
              <span className="bg-red-500 text-white text-xs font-black px-2 py-0.5 rounded-full animate-pulse">⚠️ ATENÇÃO</span>
              <span className="text-red-300 text-xs font-semibold">Você pode estar correndo risco!</span>
            </div>

            <h3 className="text-white font-black text-xl mb-1 leading-tight">
              Evite prejuízo com a<br />
              <span className="text-yellow-400">consulta completa</span>
            </h3>
            <p className="text-red-200 text-sm mb-4">
              O resultado acima é parcial. Acesse o relatório completo e proteja seu investimento:
            </p>

            {/* Itens */}
            <div className="grid grid-cols-2 gap-2 mb-5">
              {[
                { icon: '🚨', text: 'Alertas de roubo e furto' },
                { icon: '⚖️', text: 'Restrições judiciais' },
                { icon: '💸', text: 'Multas e débitos pendentes' },
                { icon: '🔨', text: 'Passagem por leilão' },
                { icon: '👥', text: 'Histórico de proprietários' },
                { icon: '📍', text: 'Município e estado' },
              ].map(({ icon, text }) => (
                <div key={text} className="flex items-center gap-2">
                  <span className="text-base">{icon}</span>
                  <span className="text-white/90 text-xs font-medium">{text}</span>
                </div>
              ))}
            </div>

            {/* CTA */}
            <div className="flex flex-col sm:flex-row items-center gap-3">
              <a
                href="/planos"
                className="w-full sm:w-auto flex-1 bg-yellow-400 hover:bg-yellow-300 text-gray-900 font-black py-3.5 px-6 rounded-xl text-center text-lg transition-all shadow-xl active:scale-95"
              >
                🔍 Ver relatório completo
              </a>
              <div className="text-center sm:text-left">
                <p className="text-white font-black text-2xl">R$ 49,90</p>
                <p className="text-red-300 text-xs">acesso completo</p>
              </div>
            </div>
          </div>
        </div>

        {/* Aviso importante */}
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex gap-3">
          <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-bold text-blue-800 mb-1">Informação importante</p>
            <p className="text-xs text-blue-700 leading-relaxed">
              Os dados são obtidos de bases públicas e podem não refletir atualizações em tempo real.
              Consulte também o Detran do estado e os órgãos de trânsito antes de finalizar a compra.
              Esta consulta é de caráter informativo.
            </p>
          </div>
        </div>

        {/* Premium upsell */}
        {!isPremium && (
          <div className="rounded-xl overflow-hidden" style={{ background: 'linear-gradient(135deg, #4C1D95 0%, #7C3AED 100%)' }}>
            <div className="p-5 flex flex-col sm:flex-row items-center gap-4">
              <Crown className="w-10 h-10 text-yellow-400 flex-shrink-0" />
              <div className="flex-1 text-center sm:text-left">
                <p className="text-white font-black text-lg">Quer consultas ilimitadas e sem anúncios?</p>
                <p className="text-purple-200 text-sm">Assine o Premium por apenas R$9,90/mês</p>
              </div>
              <Link to="/planos" className="bg-accent hover:bg-yellow-400 text-gray-900 font-black px-6 py-2.5 rounded-xl flex items-center gap-2 transition-colors whitespace-nowrap">
                <Zap className="w-4 h-4" /> Ver Planos
              </Link>
            </div>
          </div>
        )}

        {/* Nova consulta */}
        <div className="flex flex-col sm:flex-row gap-3">
          <Link to="/" className="flex-1 bg-mercosul hover:bg-mercosul-light text-white font-bold py-3 px-5 rounded-xl flex items-center justify-center gap-2 transition-colors">
            <Search className="w-4 h-4" /> Nova Consulta
          </Link>
          <Link to="/historico" className="flex-1 bg-white hover:bg-gray-50 text-gray-700 font-bold py-3 px-5 rounded-xl flex items-center justify-center gap-2 border border-gray-200 transition-colors">
            <Clock className="w-4 h-4" /> Ver Histórico
          </Link>
        </div>

        <p className="text-center text-xs text-gray-400 pb-4">
          Consultado em {new Date(data.consultadoEm).toLocaleString('pt-BR')}
        </p>
      </div>
    </div>
  )
}
