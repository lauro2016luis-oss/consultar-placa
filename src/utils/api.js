import { normalizePlaca } from './placaUtils'
import { consultarPlaca as consultarPlacaMock } from './mockApi'

// Endpoint APiBrasil — confirmado pela documentação oficial (Placa FIPE com Chassi)
const API_URL = import.meta.env.DEV
  ? '/apibrasil/api/v2/consulta/veiculos/credits'
  : 'https://gateway.apibrasil.io/api/v2/consulta/veiculos/credits'

const TOKEN = import.meta.env.VITE_APIBRASIL_TOKEN

function tokenConfigurado() {
  return !(!TOKEN || TOKEN.includes('SEU_') || TOKEN === '')
}

// Mapeia resposta da APiBrasil (data.resultados[]) para o formato interno do app
function mapResponse(raw, placa) {
  // Pega o array de resultados
  const resultados = raw?.data?.resultados || []

  // Usa o item marcado como principal, ou o primeiro
  const r = resultados.find(i => i.principal) || resultados[0] || {}

  const marca       = (r.marca       || r.MARCA       || '').trim()
  const modelo      = (r.modelo      || r.MODELO      || '').trim()
  const anoFab      = parseInt(r.anoFabricacao || r.ANOFABRICACAO || 0) || 0
  const anoModelo   = parseInt(r.anoModelo     || r.ANOMODELO     || anoFab) || 0
  const cor         = (r.cor         || r.COR         || '').trim()
  const chassi      = (r.chassi      || r.CHASSI      || '').trim()
  const combustivel = (r.combustivel || r.COMBUSTIVEL || '').trim()
  const categoria   = (r.categoria   || r.extra?.categoria?.sintetico || 'Particular').trim()

  // Campos que aparecem em produção (homolog não inclui)
  const uf          = (r.uf          || r.UF          || '').trim()
  const municipio   = (r.municipio   || r.MUNICIPIO   || r.cidade || '').trim()
  const renavam     = (r.renavam     || r.RENAVAM      || '').trim()
  const logo        = r.logo         || null
  const tipoVeiculo = (r.tipoVeiculo || r.extra?.categoria?.descricao || categoria).trim()

  // Final do chassi (últimos 4 caracteres)
  const chassiFinal = chassi.length >= 4 ? chassi.slice(-4) : chassi

  // FIPE
  const codigoFipe  = r.codigoFipe  || r.CODIGOFIPE  || null
  const mesRef      = r.mesReferencia || r.MESREFERENCIA || null
  const valorFipe   = parseFloat(r.valor || 0) || null

  // Histórico de preços FIPE
  const historicoFipe = (r.historico || []).map(h => ({
    mes: h.mes,
    valor: parseFloat(h.valor || 0),
  }))

  return {
    placa: normalizePlaca(r.placa || r.PLACA || placa),
    marca,
    modelo,
    versao: `${modelo} ${anoModelo}`.trim(),
    anoFabricacao: anoFab,
    anoModelo,
    cor,
    combustivel,
    categoria,
    uf,
    cidade: municipio,
    logo,
    tipoVeiculo,
    fipe: codigoFipe ? {
      codigo: codigoFipe,
      valor: valorFipe,
      mesReferencia: mesRef,
      historico: historicoFipe,
    } : null,
    situacao: {
      roubadoFurtado:  false,
      leilao:          false,
      recallPendente:  false,
      recallDescricao: null,
      restricoes:      [],
      chassiRemarcado: false,
    },
    debitos: {
      ipva:          { pendente: false, valor: 0, ano: new Date().getFullYear() },
      licenciamento: { pendente: false, valor: 0, ano: new Date().getFullYear() },
      dpvat:         { pendente: false, valor: 0, ano: new Date().getFullYear() },
      multas:        [],
      totalPendente: 0,
    },
    tecnico: {
      chassi,
      chassiFinal,
      chassiMascara: chassi ? `***${chassiFinal}` : '',
      renavam,
      motor:       r.motor       || r.MOTOR       || '',
      cilindrada:  r.cilindradas || r.CILINDRADAS  || '',
      potencia:    r.potencia    || r.POTENCIA     || '',
      portas:      parseInt(r.portas       || 4),
      passageiros: parseInt(r.passageiros  || 5),
      carga:       null,
    },
    historicoProp: [],
    consultadoEm: new Date().toISOString(),
  }
}

export async function consultarPlaca(placa) {
  const cleanPlaca = normalizePlaca(placa)

  if (!tokenConfigurado()) {
    console.info('[ConsultaPlaca] Token não configurado — modo demonstração')
    return consultarPlacaMock(cleanPlaca)
  }

  const res = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type':  'application/json',
      'Authorization': `Bearer ${TOKEN}`,
    },
    body: JSON.stringify({ tipo: 'fipe-chassi', placa: cleanPlaca }),
  })

  const json = await res.json().catch(() => null)
  console.log('[APiBrasil] status:', res.status, 'body:', JSON.stringify(json))

  if (!res.ok) {
    throw new Error(json?.message || json?.error || json?.detail || `Erro ${res.status}`)
  }

  if (json?.success === false || json?.status === false) {
    throw new Error(json?.message || 'Placa não encontrada na base de dados')
  }

  return mapResponse(json, cleanPlaca)
}
