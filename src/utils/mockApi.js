import { normalizePlaca } from './placaUtils'

// Gera hash numérico determinístico da placa
function hash(placa) {
  const clean = normalizePlaca(placa)
  return clean.split('').reduce((acc, c, i) => acc + c.charCodeAt(0) * (i + 1) * 31, 0)
}

function pick(arr, h, offset = 0) {
  return arr[(h + offset) % arr.length]
}

// ─── Dados para geração ──────────────────────────────────────────────
const MARCAS_MODELOS = {
  Volkswagen: ['Gol', 'Polo', 'T-Cross', 'Virtus', 'Nivus', 'Saveiro', 'Fox'],
  Fiat: ['Uno', 'Palio', 'Strada', 'Toro', 'Cronos', 'Pulse', 'Mobi'],
  Chevrolet: ['Onix', 'Onix Plus', 'S10', 'Tracker', 'Spin', 'Montana'],
  Ford: ['Ka', 'EcoSport', 'Ranger', 'Territory', 'Maverick'],
  Toyota: ['Corolla', 'Hilux', 'RAV4', 'Yaris', 'SW4', 'Corolla Cross'],
  Honda: ['Civic', 'HR-V', 'City', 'Fit', 'CR-V', 'WR-V'],
  Hyundai: ['HB20', 'Creta', 'Tucson', 'i30', 'Santa Fe'],
  Renault: ['Kwid', 'Sandero', 'Logan', 'Duster', 'Captur', 'Oroch'],
  Jeep: ['Renegade', 'Compass', 'Commander', 'Wrangler'],
  Nissan: ['Kicks', 'Versa', 'Frontier', 'March'],
}

const MARCAS = Object.keys(MARCAS_MODELOS)
const CORES = ['Branco', 'Prata', 'Preto', 'Cinza', 'Vermelho', 'Azul', 'Bege', 'Marrom', 'Verde', 'Laranja']
const COMBUSTIVEIS = ['Flex', 'Flex', 'Flex', 'Gasolina', 'Etanol', 'Diesel', 'Híbrido']
const CATEGORIAS = ['Particular', 'Particular', 'Particular', 'Comercial', 'Táxi', 'Aluguel']
const ESTADOS = ['SP', 'RJ', 'MG', 'RS', 'PR', 'SC', 'BA', 'GO', 'PE', 'CE']
const CIDADES = {
  SP: ['São Paulo', 'Campinas', 'Santos', 'Sorocaba', 'Ribeirão Preto'],
  RJ: ['Rio de Janeiro', 'Niterói', 'Nova Iguaçu', 'Duque de Caxias'],
  MG: ['Belo Horizonte', 'Uberlândia', 'Contagem', 'Juiz de Fora'],
  RS: ['Porto Alegre', 'Caxias do Sul', 'Pelotas', 'Canoas'],
  PR: ['Curitiba', 'Londrina', 'Maringá', 'Foz do Iguaçu'],
  SC: ['Florianópolis', 'Joinville', 'Blumenau', 'Chapecó'],
  BA: ['Salvador', 'Feira de Santana', 'Vitória da Conquista'],
  GO: ['Goiânia', 'Aparecida de Goiânia', 'Anápolis'],
  PE: ['Recife', 'Caruaru', 'Petrolina', 'Olinda'],
  CE: ['Fortaleza', 'Caucaia', 'Juazeiro do Norte'],
}

const TIPOS_RESTRICAO = [
  'Restrição Financeira',
  'Restrição Judicial',
  'Restrição Administrativa',
  'Alienação Fiduciária',
]

const TIPOS_MULTA = [
  'Excesso de velocidade (leve)',
  'Excesso de velocidade (grave)',
  'Estacionamento irregular',
  'Avanço de sinal vermelho',
  'Uso de celular ao volante',
  'Não uso do cinto de segurança',
  'Ultrapassagem em local proibido',
]

export async function consultarPlaca(placa) {
  // Simula delay de rede
  await new Promise(r => setTimeout(r, 1200 + Math.random() * 800))

  const h = hash(placa)
  const marca = pick(MARCAS, h)
  const modelos = MARCAS_MODELOS[marca]
  const modelo = pick(modelos, h, 1)
  const anoFabricacao = 2008 + (h % 17)
  const anoModelo = anoFabricacao + (h % 2)
  const cor = pick(CORES, h, 2)
  const combustivel = pick(COMBUSTIVEIS, h, 3)
  const categoria = pick(CATEGORIAS, h, 4)
  const uf = pick(ESTADOS, h, 5)
  const cidade = pick(CIDADES[uf], h, 6)

  // Situação (maioria dos veículos OK)
  const roubadoFurtado = h % 25 === 0
  const leilao = h % 18 === 0
  const recallPendente = h % 7 === 0
  const restricoes = h % 9 === 0
    ? [pick(TIPOS_RESTRICAO, h, 7)]
    : h % 14 === 0
    ? [pick(TIPOS_RESTRICAO, h, 7), pick(TIPOS_RESTRICAO, h, 8)]
    : []

  // Débitos
  const ipvaPendente = h % 5 === 0
  const ipvaValor = ipvaPendente ? 500 + (h % 4000) : 0
  const licencPendente = h % 6 === 0
  const licencValor = licencPendente ? 150 + (h % 350) : 0
  const dpvatPendente = h % 8 === 0
  const dpvatValor = dpvatPendente ? 120 + (h % 200) : 0

  const qtdMultas = h % 4 === 0 ? (h % 3) + 1 : 0
  const multas = Array.from({ length: qtdMultas }, (_, i) => {
    const v = 130 + ((h * (i + 1)) % 800)
    const mes = ((h + i) % 12) + 1
    const ano = 2023 + (i % 2)
    return {
      id: i + 1,
      data: `${String(mes).padStart(2, '0')}/${ano}`,
      descricao: pick(TIPOS_MULTA, h, i + 9),
      valor: v.toFixed(2),
      situacao: i === 0 ? 'pendente' : 'paga',
      pontos: v > 500 ? 7 : v > 300 ? 5 : 3,
    }
  })

  // Dados técnicos
  const cleanPlaca = normalizePlaca(placa)
  const chassiSuffix = String(h).padStart(8, '0').slice(0, 8)
  const chassi = `9BW${cleanPlaca}${chassiSuffix}`.slice(0, 17).toUpperCase()
  const renavam = String(h % 100000000000).padStart(11, '0')
  const potencia = 60 + (h % 220)
  const cilindrada = Math.round((potencia / 100) * 1000)

  // Recall info
  const recallDescricao = recallPendente
    ? pick([
        'Risco de falha no airbag do passageiro — substituição gratuita pelo fabricante',
        'Problema no sistema de freios ABS em condições molhadas',
        'Falha no travamento do banco traseiro',
        'Risco de curto-circuito no sistema elétrico',
        'Vazamento no sistema de combustível',
      ], h, 10)
    : null

  // Histórico de proprietários
  const qtdProprietarios = 1 + (h % 4)
  const historicoProp = Array.from({ length: qtdProprietarios }, (_, i) => ({
    numero: i + 1,
    uf: pick(ESTADOS, h, i + 11),
    ano: anoFabricacao + Math.floor((2024 - anoFabricacao) / qtdProprietarios) * i,
  }))

  const totalDebitos =
    (ipvaPendente ? ipvaValor : 0) +
    (licencPendente ? licencValor : 0) +
    (dpvatPendente ? dpvatValor : 0) +
    multas.filter(m => m.situacao === 'pendente').reduce((a, m) => a + parseFloat(m.valor), 0)

  return {
    placa: normalizePlaca(placa),
    marca,
    modelo,
    versao: `${modelo} ${1 + (h % 3)}.${h % 6}`,
    anoFabricacao,
    anoModelo,
    cor,
    combustivel,
    categoria,
    uf,
    cidade,
    situacao: {
      roubadoFurtado,
      leilao,
      recallPendente,
      recallDescricao,
      restricoes,
      chassiRemarcado: h % 40 === 0,
    },
    debitos: {
      ipva: { pendente: ipvaPendente, valor: ipvaValor, ano: 2024 },
      licenciamento: { pendente: licencPendente, valor: licencValor, ano: 2024 },
      dpvat: { pendente: dpvatPendente, valor: dpvatValor, ano: 2024 },
      multas,
      totalPendente: totalDebitos,
    },
    tecnico: {
      chassi,
      renavam,
      motor: `${(cilindrada / 1000).toFixed(1)}`,
      cilindrada: `${cilindrada} cc`,
      potencia: `${potencia} cv`,
      portas: 2 + (h % 3 === 0 ? 0 : 2),
      passageiros: 5,
      carga: categoria === 'Comercial' ? `${500 + (h % 1500)} kg` : null,
    },
    historicoProp,
    consultadoEm: new Date().toISOString(),
  }
}
