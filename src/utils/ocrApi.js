const OCR_URL = import.meta.env.DEV
  ? '/simplesapi/v1/ocr/plate'
  : 'https://api.simplesapi.com.br/v1/ocr/plate'

const OCR_TOKEN = import.meta.env.VITE_SIMPLESAPI_TOKEN

const IGNORAR = new Set(['BRASIL','BRAZIL','MERCOSUL','MERCOSUR','DETRAN','DENATRAN','SENATRAN'])

function processarImagem(file) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    const url = URL.createObjectURL(file)
    img.onload = () => {
      URL.revokeObjectURL(url)
      const canvas = document.createElement('canvas')
      let { width, height } = img
      if (width > 1600) { height = Math.round(height * 1600 / width); width = 1600 }
      canvas.width = width
      canvas.height = height
      canvas.getContext('2d').drawImage(img, 0, 0, width, height)
      resolve(canvas.toDataURL('image/jpeg', 0.92).split(',')[1])
    }
    img.onerror = () => reject(new Error('Erro ao carregar imagem'))
    img.src = url
  })
}

export async function detectarPlacaPorFoto(imageFile) {
  if (!imageFile) throw new Error('Nenhuma imagem fornecida')
  if (!OCR_TOKEN || OCR_TOKEN.includes('SEU_TOKEN')) throw new Error('Token OCR não configurado')

  const base64 = await processarImagem(imageFile)

  const res = await fetch(OCR_URL, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${OCR_TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ image: base64 }),
  })

  const json = await res.json().catch(() => null)
  console.log('[OCR] status:', res.status, 'body:', JSON.stringify(json))

  if (!res.ok) {
    throw new Error(json?.message || json?.detail || `Erro ${res.status}`)
  }

  // Retorna TODOS os textos detectados para o chamador decidir
  return json
}

// Pega o melhor candidato de placa da resposta — mais permissivo possível
export function escolherMelhorPlaca(json) {
  if (!json) return null

  const plates = json?.plates || []

  // Ordena por confiança
  const sorted = [...plates].sort((a, b) => (b.confidence || 0) - (a.confidence || 0))

  for (const item of sorted) {
    const raw = (item?.plate || '').toUpperCase().replace(/[^A-Z0-9]/g, '')
    if (!raw || raw.length < 6 || IGNORAR.has(raw)) continue
    return raw
  }

  return null
}
