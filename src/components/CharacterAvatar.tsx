import React from 'react';
import type { CharacterId } from '../types/game';

interface CharacterAvatarProps {
  character: CharacterId;
  size?: number;
  className?: string;
  animated?: boolean;
}

export const CharacterAvatar: React.FC<CharacterAvatarProps> = ({
  character,
  size = 96,
  className = '',
  animated = true,
}) => {
  const uid = React.useId().replace(/:/g, '');

  return (
    <div
      className={`relative inline-flex items-center justify-center select-none ${
        animated ? 'animate-float-slow' : ''
      } ${className}`}
      style={{ width: size, height: size }}
    >
      <svg
        viewBox="0 0 140 140"
        width={size}
        height={size}
        className="overflow-visible drop-shadow-[0_12px_16px_rgba(0,0,0,0.55)]"
      >
        <defs>
          <radialGradient id={`bg-${uid}`} cx="35%" cy="28%" r="70%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.28)" />
            <stop offset="100%" stopColor="rgba(15,23,42,0.75)" />
          </radialGradient>
          <linearGradient id={`skin-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#ffe5d0" />
            <stop offset="100%" stopColor="#f3b89b" />
          </linearGradient>
          <linearGradient id={`gold-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="45%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#b45309" />
          </linearGradient>
          <filter id={`glow-${uid}`} x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="2.5" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {character === 'alice' && (
          <g>
            {/* Bakgrundsglöd */}
            <circle cx="70" cy="72" r="56" fill="rgba(56,189,248,0.18)" stroke="rgba(125,211,252,0.45)" strokeWidth="2" />
            {/* Svävande guldnycklar */}
            <g transform="translate(15,30) rotate(-20)" filter={`url(#glow-${uid})`}>
              <circle cx="8" cy="8" r="5" fill="none" stroke={`url(#gold-${uid})`} strokeWidth="2.5" />
              <path d="M12 8 L24 8 M20 8 L20 13 M23 8 L23 12" stroke={`url(#gold-${uid})`} strokeWidth="2.5" strokeLinecap="round" />
            </g>
            <g transform="translate(103,26) rotate(22)" filter={`url(#glow-${uid})`}>
              <circle cx="8" cy="8" r="4.5" fill="none" stroke={`url(#gold-${uid})`} strokeWidth="2.2" />
              <path d="M12 8 L22 8 M19 8 L19 12" stroke={`url(#gold-${uid})`} strokeWidth="2.2" strokeLinecap="round" />
            </g>

            {/* Långt blont hår bakom */}
            <path d="M36 56 C32 82 34 106 42 115 L98 115 C106 106 108 82 104 56 C100 32 86 24 70 24 C54 24 40 32 36 56 Z" fill="#facc15" />
            <path d="M40 58 C37 82 39 102 46 112 L94 112 C101 102 103 82 100 58 Z" fill="#fde047" opacity="0.6" />

            {/* Himmelsblå klänning */}
            <path d="M42 96 C46 84 56 80 70 80 C84 80 94 84 98 96 L104 122 C86 128 54 128 36 122 Z" fill="#0ea5e9" />
            <path d="M46 96 C50 86 58 83 70 83 C82 83 90 86 94 96 L98 120 C84 125 56 125 42 120 Z" fill="#38bdf8" />
            {/* Krispigt vitt förkläde */}
            <path d="M55 85 L85 85 L89 123 C78 126 62 126 51 123 Z" fill="#ffffff" />
            <path d="M59 85 L64 96 L76 96 L81 85" fill="none" stroke="#bae6fd" strokeWidth="1.5" />

            {/* Ansikte */}
            <circle cx="70" cy="58" r="23" fill={`url(#skin-${uid})`} />
            {/* Kinder */}
            <ellipse cx="55" cy="64" rx="4.5" ry="2.5" fill="#fb7185" opacity="0.45" />
            <ellipse cx="85" cy="64" rx="4.5" ry="2.5" fill="#fb7185" opacity="0.45" />
            {/* Stora nyfikna ögon */}
            <ellipse cx="61" cy="57" rx="4.8" ry="5.5" fill="#0f172a" />
            <ellipse cx="79" cy="57" rx="4.8" ry="5.5" fill="#0f172a" />
            <circle cx="61" cy="57" r="2.6" fill="#0284c7" />
            <circle cx="79" cy="57" r="2.6" fill="#0284c7" />
            <circle cx="62.5" cy="55" r="1.6" fill="#ffffff" />
            <circle cx="80.5" cy="55" r="1.6" fill="#ffffff" />
            {/* Leende */}
            <path d="M64 68 Q70 73 76 68" fill="none" stroke="#9f1239" strokeWidth="2.2" strokeLinecap="round" />

            {/* Lugg & hårband */}
            <path d="M46 52 C48 34 62 28 70 28 C78 28 92 34 94 52 C86 43 76 41 70 46 C64 41 54 43 46 52 Z" fill="#fde047" />
            <path d="M46 47 C52 30 88 30 94 47" fill="none" stroke="#0f172a" strokeWidth="5.5" strokeLinecap="round" />
            {/* Rosett på hårbandet */}
            <path d="M70 33 L60 25 L62 36 Z M70 33 L80 25 L78 36 Z" fill="#1e293b" />
            <circle cx="70" cy="33" r="3" fill="#38bdf8" />
          </g>
        )}

        {character === 'hatter' && (
          <g>
            <circle cx="70" cy="72" r="56" fill="rgba(16,185,129,0.18)" stroke="rgba(52,211,153,0.45)" strokeWidth="2" />
            {/* Svävande tekoppar */}
            <g transform="translate(12,62) rotate(-14)">
              <path d="M2 6 L16 6 C16 14 13 17 9 17 C5 17 2 14 2 6 Z" fill="#a855f7" stroke="#e9d5ff" strokeWidth="1.2" />
              <path d="M16 8 C20 8 20 13 15 13" fill="none" stroke="#e9d5ff" strokeWidth="1.5" />
              <ellipse cx="9" cy="6" rx="7" ry="2" fill="#f3e8ff" />
            </g>
            <g transform="translate(106,52) rotate(16)">
              <path d="M2 6 L16 6 C16 14 13 17 9 17 C5 17 2 14 2 6 Z" fill="#10b981" stroke="#a7f3d0" strokeWidth="1.2" />
              <path d="M16 8 C20 8 20 13 15 13" fill="none" stroke="#a7f3d0" strokeWidth="1.5" />
              <ellipse cx="9" cy="6" rx="7" ry="2" fill="#ecfdf5" />
            </g>

            {/* Rock & färgglad fluga */}
            <path d="M40 122 L46 92 C54 84 86 84 94 92 L100 122 Z" fill="#065f46" />
            <path d="M58 88 L70 112 L82 88 Z" fill="#fef3c7" />
            {/* Stor färgglad fluga */}
            <path d="M70 94 L52 86 L54 102 Z M70 94 L88 86 L86 102 Z" fill="#f97316" stroke="#fde047" strokeWidth="1.2" />
            <circle cx="70" cy="94" r="4.5" fill="#a855f7" />

            {/* Rufsigt koppar/orange hår */}
            <path d="M36 62 C30 52 38 44 46 48 C46 38 56 36 62 44 L78 44 C84 36 94 38 94 48 C102 44 110 52 104 62 C108 72 98 80 92 74 L48 74 C42 80 32 72 36 62 Z" fill="#ea580c" />

            {/* Ansikte */}
            <circle cx="70" cy="66" r="21" fill={`url(#skin-${uid})`} />
            {/* Busiga ögonbryn & ögon */}
            <path d="M55 56 Q61 52 66 56" fill="none" stroke="#9a3412" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M74 56 Q79 52 85 56" fill="none" stroke="#9a3412" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="61" cy="63" r="4" fill="#10b981" />
            <circle cx="79" cy="63" r="4" fill="#10b981" />
            <circle cx="61" cy="63" r="2" fill="#0f172a" />
            <circle cx="79" cy="63" r="2" fill="#0f172a" />
            <circle cx="62" cy="61.5" r="1.2" fill="#ffffff" />
            <circle cx="80" cy="61.5" r="1.2" fill="#ffffff" />
            <path d="M61 74 Q70 81 79 74" fill="none" stroke="#9a3412" strokeWidth="2.3" strokeLinecap="round" />

            {/* Stor lutande grön/lila cylinderhatt */}
            <g transform="translate(70,36) rotate(-10) translate(-70,-36)">
              <path d="M44 46 L48 12 C56 8 84 8 92 12 L96 46 Z" fill="#059669" stroke="#34d399" strokeWidth="1.5" />
              {/* Lila sidoband */}
              <path d="M45 36 L95 36 L96 45 L44 45 Z" fill="#9333ea" />
              {/* Brätte */}
              <ellipse cx="70" cy="46" rx="34" ry="7" fill="#047857" stroke="#6ee7b7" strokeWidth="1.5" />
              {/* Prislappen "10/6" */}
              <g transform="translate(78,19) rotate(8)">
                <rect x="0" y="0" width="21" height="15" rx="2.5" fill="#fefce8" stroke="#ca8a04" strokeWidth="1.2" />
                <text x="10.5" y="10.5" textAnchor="middle" fontSize="8" fontWeight="800" fill="#1e293b" fontFamily="Outfit, sans-serif">
                  10/6
                </text>
              </g>
            </g>
          </g>
        )}

        {character === 'rabbit' && (
          <g>
            <circle cx="70" cy="72" r="56" fill="rgba(244,63,94,0.16)" stroke="rgba(253,164,175,0.45)" strokeWidth="2" />
            {/* Långa kaninöron (ett lite böjt) */}
            <g>
              <ellipse cx="56" cy="28" rx="8" ry="22" transform="rotate(-10 56 28)" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.2" />
              <ellipse cx="56" cy="29" rx="4" ry="15" transform="rotate(-10 56 29)" fill="#fda4af" />
              {/* Böjt högeröra */}
              <path d="M78 46 C76 24 84 10 95 14 C103 17 104 28 96 34 C91 38 87 43 85 48 Z" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.2" />
              <path d="M81 42 C81 26 86 17 93 19 C97 21 96 27 91 31 C87 34 85 38 83 43 Z" fill="#fda4af" />
            </g>

            {/* Röd väst & blå fluga */}
            <path d="M41 122 L47 91 C56 85 84 85 93 91 L99 122 Z" fill="#dc2626" />
            <path d="M60 88 L70 116 L80 88 Z" fill="#ffffff" />
            <path d="M70 92 L58 87 L59 97 Z M70 92 L82 87 L81 97 Z" fill="#2563eb" />
            <circle cx="70" cy="92" r="3.2" fill="#60a5fa" />

            {/* Vitt huvud */}
            <ellipse cx="70" cy="64" rx="23" ry="21" fill="#ffffff" stroke="#e2e8f0" strokeWidth="1.5" />
            {/* Stressad blick */}
            <ellipse cx="60" cy="60" rx="5.2" ry="6" fill="#ffffff" stroke="#334155" strokeWidth="1.3" />
            <ellipse cx="80" cy="60" rx="5.2" ry="6" fill="#ffffff" stroke="#334155" strokeWidth="1.3" />
            <circle cx="61" cy="61" r="2.6" fill="#dc2626" />
            <circle cx="81" cy="61" r="2.6" fill="#dc2626" />
            <circle cx="62" cy="59.5" r="1" fill="#ffffff" />
            <circle cx="82" cy="59.5" r="1" fill="#ffffff" />
            <path d="M54 52 L64 54" stroke="#64748b" strokeWidth="1.8" strokeLinecap="round" />
            <path d="M86 52 L76 54" stroke="#64748b" strokeWidth="1.8" strokeLinecap="round" />
            {/* Rosa nos & stressad mun */}
            <polygon points="70,69 66,65 74,65" fill="#fb7185" />
            <ellipse cx="70" cy="75" rx="3.5" ry="2.5" fill="#fecdd3" stroke="#9f1239" strokeWidth="1.2" />

            {/* Stort glänsande guldfickur */}
            <g transform="translate(92,82)" filter={`url(#glow-${uid})`}>
              <circle cx="15" cy="18" r="14" fill={`url(#gold-${uid})`} stroke="#fef08a" strokeWidth="1.5" />
              <circle cx="15" cy="18" r="10" fill="#fffbeb" />
              <line x1="15" y1="18" x2="15" y2="11" stroke="#0f172a" strokeWidth="2" strokeLinecap="round" />
              <line x1="15" y1="18" x2="21" y2="18" stroke="#dc2626" strokeWidth="1.8" strokeLinecap="round" />
              <rect x="12.5" y="1" width="5" height="4" rx="1" fill="#f59e0b" />
            </g>
          </g>
        )}

        {character === 'cheshire' && (
          <g>
            <circle cx="70" cy="72" r="56" fill="rgba(168,85,247,0.22)" stroke="rgba(232,121,249,0.5)" strokeWidth="2" />
            {/* Kattöron */}
            <polygon points="44,50 38,24 60,38" fill="#7e22ce" stroke="#e879f9" strokeWidth="1.5" />
            <polygon points="96,50 102,24 80,38" fill="#7e22ce" stroke="#e879f9" strokeWidth="1.5" />
            <polygon points="46,45 42,30 56,39" fill="#ec4899" />
            <polygon points="94,45 98,30 84,39" fill="#ec4899" />

            {/* Randig kropp & svans */}
            <path d="M92 104 C112 102 118 82 108 74" fill="none" stroke="#9333ea" strokeWidth="9" strokeLinecap="round" />
            <path d="M98 102 C108 99 114 91 112 84" fill="none" stroke="#ec4899" strokeWidth="9" strokeDasharray="5 6" strokeLinecap="round" />

            {/* Kattansikte i djup lila & neonrosa ränder */}
            <ellipse cx="70" cy="68" rx="31" ry="26" fill="#6b21a8" stroke="#d946ef" strokeWidth="1.8" />
            <path d="M44 58 Q52 60 48 66" fill="none" stroke="#ec4899" strokeWidth="4" strokeLinecap="round" />
            <path d="M96 58 Q88 60 92 66" fill="none" stroke="#ec4899" strokeWidth="4" strokeLinecap="round" />
            <path d="M64 43 L70 51 L76 43" fill="none" stroke="#ec4899" strokeWidth="3.5" strokeLinecap="round" />

            {/* Stora skarpa gulgröna ögon */}
            <g filter={`url(#glow-${uid})`}>
              <ellipse cx="56" cy="57" rx="7" ry="6" fill="#d9f99d" stroke="#84cc16" strokeWidth="1.4" />
              <ellipse cx="84" cy="57" rx="7" ry="6" fill="#d9f99d" stroke="#84cc16" strokeWidth="1.4" />
              <ellipse cx="56" cy="57" rx="2.2" ry="5" fill="#0f172a" />
              <ellipse cx="84" cy="57" rx="2.2" ry="5" fill="#0f172a" />
            </g>

            {/* Enormt självlysande leende */}
            <g filter={`url(#glow-${uid})`}>
              <path d="M43 72 Q70 94 97 72 Q70 81 43 72 Z" fill="#fef9c3" stroke="#d9f99d" strokeWidth="1.2" />
              <line x1="53" y1="76" x2="53" y2="82" stroke="#581c87" strokeWidth="1.4" />
              <line x1="61" y1="78" x2="61" y2="85" stroke="#581c87" strokeWidth="1.4" />
              <line x1="70" y1="79" x2="70" y2="86" stroke="#581c87" strokeWidth="1.4" />
              <line x1="79" y1="78" x2="79" y2="85" stroke="#581c87" strokeWidth="1.4" />
              <line x1="87" y1="76" x2="87" y2="82" stroke="#581c87" strokeWidth="1.4" />
            </g>
          </g>
        )}

        {character === 'queen' && (
          <g>
            <circle cx="70" cy="72" r="56" fill="rgba(220,38,38,0.2)" stroke="rgba(248,113,113,0.5)" strokeWidth="2" />
            {/* Kunglig svart & karmosinröd krage */}
            <path d="M38 122 L44 88 C52 80 88 80 96 88 L102 122 Z" fill="#18181b" />
            <path d="M40 86 L54 74 L70 86 L86 74 L100 86 L92 104 L48 104 Z" fill="#b91c1c" stroke="#facc15" strokeWidth="1.4" />
            {/* Hjärta på bröstet */}
            <path d="M70 112 C62 105 58 99 63 95 C66 93 70 96 70 98 C70 96 74 93 77 95 C82 99 78 105 70 112 Z" fill="#ef4444" stroke="#fde047" strokeWidth="1" />

            {/* Rött hår i dramatisk hjärtformad frisyr */}
            <path d="M70 30 C54 16 32 28 38 52 C42 66 56 76 70 82 C84 76 98 66 102 52 C108 28 86 16 70 30 Z" fill="#b91c1c" />
            <path d="M70 33 C57 22 40 31 44 50 C48 61 58 68 70 74 C82 68 92 61 96 50 C100 31 83 22 70 33 Z" fill="#dc2626" />

            {/* Ansikte */}
            <circle cx="70" cy="60" r="20" fill={`url(#skin-${uid})`} />
            {/* Bestämd & självsäker blick */}
            <path d="M54 51 L65 54" stroke="#450a0a" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M86 51 L75 54" stroke="#450a0a" strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="61" cy="57" r="3.6" fill="#18181b" />
            <circle cx="79" cy="57" r="3.6" fill="#18181b" />
            <circle cx="62" cy="56" r="1.3" fill="#ffffff" />
            <circle cx="80" cy="56" r="1.3" fill="#ffffff" />
            {/* Läppar */}
            <path d="M64 69 Q70 71 76 69" fill="none" stroke="#991b1b" strokeWidth="2.6" strokeLinecap="round" />

            {/* Liten vass guldkrona på sned */}
            <g transform="translate(74,23) rotate(12)" filter={`url(#glow-${uid})`}>
              <polygon points="-13,12 -15,-2 -6,5 0,-6 6,5 15,-2 13,12" fill={`url(#gold-${uid})`} stroke="#fef08a" strokeWidth="1.2" />
              <circle cx="0" cy="6" r="2.2" fill="#dc2626" />
            </g>
          </g>
        )}

        {character === 'caterpillar' && (
          <g>
            <circle cx="70" cy="72" r="56" fill="rgba(6,182,212,0.18)" stroke="rgba(34,211,238,0.45)" strokeWidth="2" />
            {/* Svamp-piedestal */}
            <path d="M40 116 C44 102 96 102 100 116 Z" fill="#e11d48" stroke="#fda4af" strokeWidth="1.5" />
            <circle cx="54" cy="110" r="3" fill="#fff1f2" />
            <circle cx="72" cy="107" r="2.5" fill="#fff1f2" />
            <circle cx="86" cy="111" r="2.8" fill="#fff1f2" />

            {/* Glänsande larvkropp i segment */}
            <ellipse cx="86" cy="96" rx="14" ry="11" fill="#4338ca" stroke="#818cf8" strokeWidth="1.5" />
            <ellipse cx="70" cy="89" rx="16" ry="13" fill="#0284c7" stroke="#38bdf8" strokeWidth="1.5" />
            <ellipse cx="58" cy="77" rx="18" ry="15" fill="#06b6d4" stroke="#67e8f9" strokeWidth="1.5" />

            {/* Huvud */}
            <circle cx="62" cy="56" r="21" fill="#0891b2" stroke="#67e8f9" strokeWidth="1.8" />
            {/* Antenner */}
            <path d="M52 38 Q46 24 39 26" fill="none" stroke="#a5f3fc" strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="38" cy="26" r="3" fill="#fde047" />
            <path d="M70 36 Q76 22 83 25" fill="none" stroke="#a5f3fc" strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="84" cy="25" r="3" fill="#fde047" />

            {/* Kloka ögon */}
            <ellipse cx="54" cy="55" rx="4.5" ry="5" fill="#ecfeff" />
            <ellipse cx="71" cy="55" rx="4.5" ry="5" fill="#ecfeff" />
            <circle cx="54" cy="55" r="2.4" fill="#312e81" />
            <circle cx="71" cy="55" r="2.4" fill="#312e81" />
            <circle cx="55" cy="53.5" r="1.2" fill="#ffffff" />
            <circle cx="72" cy="53.5" r="1.2" fill="#ffffff" />
            <path d="M56 66 Q63 70 70 66" fill="none" stroke="#cffafe" strokeWidth="2" strokeLinecap="round" />

            {/* Svävande fjärilsvinge-gnista (symbol för att växa) */}
            <g transform="translate(100,38)" filter={`url(#glow-${uid})`}>
              <path d="M0 10 C-8 0 -14 6 -6 14 C-12 18 -4 24 0 16 C4 24 12 18 6 14 C14 6 8 0 0 10 Z" fill="#a7f3d0" opacity="0.9" />
            </g>
          </g>
        )}

        {character === 'hare' && (
          <g>
            <circle cx="70" cy="72" r="56" fill="rgba(245,158,11,0.18)" stroke="rgba(251,191,36,0.45)" strokeWidth="2" />
            {/* Långa livliga haröron */}
            <ellipse cx="52" cy="27" rx="8" ry="22" transform="rotate(-18 52 27)" fill="#d97706" stroke="#fbbf24" strokeWidth="1.2" />
            <ellipse cx="52" cy="28" rx="4" ry="15" transform="rotate(-18 52 28)" fill="#fde68a" />
            <ellipse cx="88" cy="27" rx="8" ry="22" transform="rotate(18 88 27)" fill="#d97706" stroke="#fbbf24" strokeWidth="1.2" />
            <ellipse cx="88" cy="28" rx="4" ry="15" transform="rotate(18 88 28)" fill="#fde68a" />

            {/* Festlig turkos väst & guldfluga */}
            <path d="M41 122 L47 91 C56 85 84 85 93 91 L99 122 Z" fill="#0d9488" />
            <path d="M60 88 L70 116 L80 88 Z" fill="#fef3c7" />
            <path d="M70 92 L58 87 L59 97 Z M70 92 L82 87 L81 97 Z" fill="#f59e0b" />
            <circle cx="70" cy="92" r="3.2" fill="#fde047" />

            {/* Varmt bärnstensfärgat huvud */}
            <ellipse cx="70" cy="64" rx="23" ry="21" fill="#f59e0b" stroke="#fde68a" strokeWidth="1.5" />
            <ellipse cx="70" cy="70" rx="14" ry="11" fill="#fef3c7" />
            {/* Glada välkomnande ögon */}
            <circle cx="60" cy="58" r="4.3" fill="#1e293b" />
            <circle cx="80" cy="58" r="4.3" fill="#1e293b" />
            <circle cx="61.5" cy="56.5" r="1.5" fill="#ffffff" />
            <circle cx="81.5" cy="56.5" r="1.5" fill="#ffffff" />
            <polygon points="70,68 66,64 74,64" fill="#ea580c" />
            <path d="M63 74 Q70 80 77 74" fill="none" stroke="#9a3412" strokeWidth="2.2" strokeLinecap="round" />

            {/* Välkomnande tekopp */}
            <g transform="translate(96,82)" filter={`url(#glow-${uid})`}>
              <path d="M2 6 L18 6 C18 16 14 20 10 20 C6 20 2 16 2 6 Z" fill="#14b8a6" stroke="#99f6e4" strokeWidth="1.4" />
              <path d="M18 9 C22 9 22 14 17 14" fill="none" stroke="#99f6e4" strokeWidth="1.6" />
              <ellipse cx="10" cy="6" rx="8" ry="2.2" fill="#fef08a" />
            </g>
          </g>
        )}

        {character === 'dormouse' && (
          <g>
            <circle cx="70" cy="72" r="56" fill="rgba(139,92,246,0.2)" stroke="rgba(167,139,250,0.45)" strokeWidth="2" />
            {/* Runda mjuka musöron */}
            <circle cx="45" cy="44" r="14" fill="#7c3aed" stroke="#c4b5fd" strokeWidth="1.5" />
            <circle cx="45" cy="44" r="8" fill="#ddd6fe" />
            <circle cx="95" cy="44" r="14" fill="#7c3aed" stroke="#c4b5fd" strokeWidth="1.5" />
            <circle cx="95" cy="44" r="8" fill="#ddd6fe" />

            {/* Mysig blå/violett tröja */}
            <path d="M42 122 L48 92 C56 85 84 85 92 92 L98 122 Z" fill="#4f46e5" />
            <path d="M56 90 Q70 98 84 90" fill="none" stroke="#fcd34d" strokeWidth="2.5" strokeLinecap="round" />

            {/* Lugnt ansikte */}
            <ellipse cx="70" cy="66" rx="23" ry="21" fill="#a78bfa" stroke="#ddd6fe" strokeWidth="1.5" />
            <ellipse cx="70" cy="72" rx="13" ry="10" fill="#ede9fe" />
            {/* Lugna, vänliga ögon */}
            <path d="M55 60 Q60 56 65 60" fill="none" stroke="#1e1b4b" strokeWidth="2.8" strokeLinecap="round" />
            <path d="M75 60 Q80 56 85 60" fill="none" stroke="#1e1b4b" strokeWidth="2.8" strokeLinecap="round" />
            <ellipse cx="53" cy="66" rx="4" ry="2.2" fill="#f472b6" opacity="0.45" />
            <ellipse cx="87" cy="66" rx="4" ry="2.2" fill="#f472b6" opacity="0.45" />
            <circle cx="70" cy="67" r="2.8" fill="#ec4899" />
            <path d="M64 74 Q70 78 76 74" fill="none" stroke="#312e81" strokeWidth="2" strokeLinecap="round" />

            {/* Varm gyllene lykta/stjärna */}
            <g transform="translate(97,78)" filter={`url(#glow-${uid})`}>
              <circle cx="12" cy="14" r="10" fill="#fde68a" opacity="0.35" />
              <path d="M12 4 L14.5 11 L21 13.5 L14.5 16 L12 23 L9.5 16 L3 13.5 L9.5 11 Z" fill="#fcd34d" />
            </g>
          </g>
        )}
      </svg>
    </div>
  );
};
