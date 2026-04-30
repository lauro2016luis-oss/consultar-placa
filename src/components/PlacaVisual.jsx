import { isMercosul, displayPlaca } from '../utils/placaUtils'

export default function PlacaVisual({ placa, size = 'md' }) {
  const display = displayPlaca(placa)
  const mercosul = isMercosul(placa)

  const sizes = {
    sm: { plate: 'w-40 h-20', stripe: 'h-5 text-[8px]', number: 'text-2xl tracking-widest', city: 'text-[7px]', br: 'text-xs' },
    md: { plate: 'w-56 h-28', stripe: 'h-7 text-[10px]', number: 'text-3xl tracking-widest', city: 'text-[9px]', br: 'text-sm' },
    lg: { plate: 'w-72 h-36', stripe: 'h-9 text-xs', number: 'text-4xl tracking-widest', city: 'text-[10px]', br: 'text-base' },
  }
  const s = sizes[size] || sizes.md

  return (
    <div
      className={`${s.plate} relative rounded-lg overflow-hidden shadow-2xl select-none`}
      style={{
        background: 'linear-gradient(135deg, #C8C8C8 0%, #EBEBEB 40%, #F5F5F5 50%, #EBEBEB 60%, #C8C8C8 100%)',
        border: '3px solid #999',
      }}
    >
      {/* Faixa azul Mercosul */}
      <div
        className={`${s.stripe} w-full flex items-center justify-between px-2`}
        style={{ background: '#003399' }}
      >
        {/* Símbolo Brasil */}
        <div className="flex items-center gap-0.5">
          <div className="w-3 h-3 rounded-full flex items-center justify-center overflow-hidden border border-yellow-400" style={{ background: '#009c3b' }}>
            <div className="w-2 h-1.5 bg-yellow-400 rotate-45 rounded-sm" />
          </div>
        </div>
        <span className={`${s.br} font-black text-white tracking-widest`}>BRASIL</span>
        {/* Estrelas Mercosul */}
        <div className="flex gap-0.5">
          {['★', '★', '★', '★'].map((s2, i) => (
            <span key={i} className="text-yellow-400" style={{ fontSize: '6px' }}>★</span>
          ))}
        </div>
      </div>

      {/* Número da placa */}
      <div className="flex-1 flex items-center justify-center h-[calc(100%-2.25rem-1.25rem)]">
        <span
          className={`${s.number} font-black text-gray-900`}
          style={{ fontFamily: '"Arial Black", Impact, sans-serif', letterSpacing: mercosul ? '0.15em' : '0.12em' }}
        >
          {display}
        </span>
      </div>

      {/* Rodapé */}
      <div className="absolute bottom-0 w-full flex items-center justify-center pb-1">
        {mercosul && (
          <span className={`${s.city} text-gray-500 font-semibold tracking-widest uppercase`}>
            MERCOSUL
          </span>
        )}
      </div>

      {/* Brilho metálico */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'linear-gradient(135deg, rgba(255,255,255,0.3) 0%, transparent 50%, rgba(0,0,0,0.05) 100%)',
        }}
      />
    </div>
  )
}
