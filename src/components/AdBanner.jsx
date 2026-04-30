import { getPremiumStatus } from '../utils/storage'

// Substitua pelo código real do Google AdSense:
// <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-XXXXXXXXXXXXXXXX" crossOrigin="anonymous"></script>
// <ins class="adsbygoogle" data-ad-client="ca-pub-XXXXXXXXXXXXXXXX" data-ad-slot="XXXXXXXXXX" ...></ins>

export default function AdBanner({ slot = 'leaderboard', className = '' }) {
  if (getPremiumStatus()) return null

  const configs = {
    leaderboard: { label: 'Anúncio 728×90', height: 'h-20', width: 'w-full max-w-[728px]' },
    rectangle: { label: 'Anúncio 300×250', height: 'h-[250px]', width: 'w-full max-w-[300px]' },
    banner: { label: 'Anúncio 320×50', height: 'h-14', width: 'w-full max-w-sm' },
  }

  const cfg = configs[slot] || configs.leaderboard

  return (
    <div className={`flex justify-center my-4 ${className}`}>
      <div
        className={`${cfg.height} ${cfg.width} bg-gray-100 border border-dashed border-gray-300 rounded flex flex-col items-center justify-center text-gray-400 text-xs gap-1`}
      >
        <span className="font-medium text-gray-500">Publicidade</span>
        <span>{cfg.label}</span>
        {/* Cole aqui o código do Google AdSense */}
      </div>
    </div>
  )
}
