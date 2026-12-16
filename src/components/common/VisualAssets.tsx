import React, { useState } from 'react';
import {
  Apple,
  Atom,
  Award,
  Bed,
  Bike,
  BookOpen,
  Briefcase,
  Building2,
  Bus,
  Calendar,
  Camera,
  Car,
  Cat,
  Clock,
  Coffee,
  Compass,
  Cpu,
  Croissant,
  Dog,
  DoorOpen,
  Droplets,
  Egg,
  Film,
  Flower2,
  Gamepad2,
  Gift,
  Glasses,
  Globe,
  Hand,
  Heart,
  Home,
  Hotel,
  KeyRound,
  Landmark,
  Lamp,
  Leaf,
  Lightbulb,
  Luggage,
  Mail,
  Milk,
  Moon,
  Mountain,
  Music,
  Palette,
  PenTool,
  Phone,
  Pill,
  Plane,
  Recycle,
  Scale,
  School,
  Shield,
  Shirt,
  ShoppingBag,
  Smile,
  Snowflake,
  Soup,
  Stethoscope,
  Sun,
  Target,
  Ticket,
  Train,
  Trees,
  Trophy,
  Umbrella,
  Users,
  Utensils,
  Volume2,
  Wallet,
  Wrench,
  Zap,
} from 'lucide-react';

export const GENERATED_IMAGES = {
  mascot: '/src/assets/images/mascot_owl_teacher_1797244345300.jpg',
  heroBerlin: '/src/assets/images/hero_berlin_learning_1797244345185.jpg',
  vocabCard: '/src/assets/images/game_card_vocabulary_1797244344762.jpg',
  travelCard: '/src/assets/images/game_card_travel_1797244344570.jpg',
  podcastCover: '/src/assets/images/podcast_cover_studio_1797244344665.jpg',
  songCover: '/src/assets/images/song_cover_berlin_1797244347970.jpg',
  villageBanner: '/src/assets/images/village_adventure_banner_1797328626743.jpg',
  villageWorldMap: '/src/assets/images/village_world_map_1797328626799.jpg',
};

export const SafeImage: React.FC<{
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}> = ({ src, alt, className = '', fallbackTitle }) => {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-slate-100 to-amber-50 dark:from-slate-800 dark:to-slate-900 text-slate-600 dark:text-slate-300 p-4 ${className}`}
      >
        <BookOpen className="w-8 h-8 text-amber-600 mb-2" />
        <span className="text-xs font-medium text-center">{fallbackTitle || alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const CUSTOM_SCENES: Record<string, { bg: string; render: () => React.ReactNode }> = {
  horse: {
    bg: 'from-sky-100 via-emerald-50 to-amber-100 dark:from-slate-900 dark:via-emerald-950/40 dark:to-slate-800',
    render: () => (
      <svg viewBox="0 0 240 160" className="w-48 h-32" aria-hidden="true">
        <rect x="0" y="112" width="240" height="48" rx="12" fill="#86efac" opacity="0.65" />
        <circle cx="195" cy="34" r="16" fill="#fde047" />
        <path d="M40 112 Q120 98 200 112" stroke="#4ade80" strokeWidth="4" fill="none" />
        <g transform="translate(54,32)">
          <rect x="34" y="54" width="66" height="34" rx="14" fill="#92400e" />
          <rect x="38" y="80" width="9" height="28" rx="4" fill="#78350f" />
          <rect x="54" y="80" width="9" height="28" rx="4" fill="#78350f" />
          <rect x="76" y="80" width="9" height="28" rx="4" fill="#78350f" />
          <rect x="89" y="80" width="9" height="28" rx="4" fill="#78350f" />
          <path d="M88 60 L108 24 L124 28 L106 72 Z" fill="#92400e" />
          <ellipse cx="122" cy="30" rx="16" ry="10" transform="rotate(20 122 30)" fill="#b45309" />
          <polygon points="109,18 114,4 120,16" fill="#78350f" />
          <path d="M86 38 Q94 20 105 26" stroke="#451a03" strokeWidth="7" strokeLinecap="round" fill="none" />
          <path d="M35 60 Q14 72 20 94" stroke="#451a03" strokeWidth="7" strokeLinecap="round" fill="none" />
          <circle cx="122" cy="27" r="2.2" fill="#0f172a" />
        </g>
      </svg>
    ),
  },
  bird: {
    bg: 'from-sky-100 via-cyan-50 to-amber-50 dark:from-slate-900 dark:via-sky-950/40 dark:to-slate-800',
    render: () => (
      <svg viewBox="0 0 240 160" className="w-48 h-32" aria-hidden="true">
        <path d="M18 128 Q90 96 198 118" stroke="#78350f" strokeWidth="7" strokeLinecap="round" fill="none" />
        <ellipse cx="155" cy="108" rx="12" ry="6" fill="#22c55e" transform="rotate(-20 155 108)" />
        <ellipse cx="178" cy="116" rx="10" ry="5" fill="#16a34a" transform="rotate(15 178 116)" />
        <g transform="translate(68,36)">
          <ellipse cx="48" cy="52" rx="30" ry="22" fill="#0284c7" />
          <ellipse cx="44" cy="58" rx="18" ry="13" fill="#bae6fd" />
          <circle cx="72" cy="34" r="16" fill="#0284c7" />
          <polygon points="86,32 102,37 86,42" fill="#f59e0b" />
          <circle cx="76" cy="31" r="3" fill="#0f172a" />
          <circle cx="77" cy="30" r="1" fill="#ffffff" />
          <path d="M18 48 L2 36 L6 58 Z" fill="#0369a1" />
          <path d="M38 44 Q52 34 62 50 Q48 60 36 52 Z" fill="#38bdf8" />
          <line x1="44" y1="72" x2="42" y2="85" stroke="#f59e0b" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="56" y1="72" x2="58" y2="85" stroke="#f59e0b" strokeWidth="3.5" strokeLinecap="round" />
        </g>
      </svg>
    ),
  },
  sheep: {
    bg: 'from-lime-100 via-emerald-50 to-sky-100 dark:from-slate-900 dark:via-emerald-950/40 dark:to-slate-800',
    render: () => (
      <svg viewBox="0 0 240 160" className="w-48 h-32" aria-hidden="true">
        <rect x="0" y="114" width="240" height="46" rx="12" fill="#86efac" opacity="0.6" />
        <g transform="translate(56,34)">
          <rect x="34" y="72" width="8" height="28" rx="4" fill="#334155" />
          <rect x="48" y="72" width="8" height="28" rx="4" fill="#334155" />
          <rect x="74" y="72" width="8" height="28" rx="4" fill="#334155" />
          <rect x="88" y="72" width="8" height="28" rx="4" fill="#334155" />
          <circle cx="44" cy="52" r="22" fill="#ffffff" stroke="#cbd5e1" strokeWidth="2" />
          <circle cx="64" cy="40" r="22" fill="#ffffff" stroke="#cbd5e1" strokeWidth="2" />
          <circle cx="84" cy="52" r="22" fill="#ffffff" stroke="#cbd5e1" strokeWidth="2" />
          <circle cx="64" cy="60" r="22" fill="#ffffff" />
          <ellipse cx="102" cy="52" rx="17" ry="15" fill="#1e293b" />
          <ellipse cx="90" cy="44" rx="8" ry="4" transform="rotate(-30 90 44)" fill="#334155" />
          <ellipse cx="114" cy="44" rx="8" ry="4" transform="rotate(30 114 44)" fill="#334155" />
          <circle cx="98" cy="48" r="2.6" fill="#ffffff" />
          <circle cx="108" cy="48" r="2.6" fill="#ffffff" />
          <circle cx="66" cy="32" r="10" fill="#ffffff" />
        </g>
      </svg>
    ),
  },
  rabbit: {
    bg: 'from-amber-50 via-emerald-50 to-rose-50 dark:from-slate-900 dark:via-slate-800 dark:to-amber-950/30',
    render: () => (
      <svg viewBox="0 0 240 160" className="w-48 h-32" aria-hidden="true">
        <rect x="0" y="118" width="240" height="42" rx="12" fill="#bbf7d0" opacity="0.65" />
        <g transform="translate(72,22)">
          <ellipse cx="38" cy="24" rx="7" ry="22" transform="rotate(-10 38 24)" fill="#d6d3d1" />
          <ellipse cx="38" cy="24" rx="3.5" ry="15" transform="rotate(-10 38 24)" fill="#fda4af" />
          <ellipse cx="56" cy="24" rx="7" ry="22" transform="rotate(10 56 24)" fill="#d6d3d1" />
          <ellipse cx="56" cy="24" rx="3.5" ry="15" transform="rotate(10 56 24)" fill="#fda4af" />
          <circle cx="24" cy="86" r="11" fill="#f5f5f4" />
          <ellipse cx="48" cy="84" rx="24" ry="22" fill="#e7e5e4" />
          <circle cx="52" cy="52" r="18" fill="#e7e5e4" />
          <circle cx="58" cy="49" r="2.6" fill="#0f172a" />
          <circle cx="67" cy="55" r="3" fill="#fb7185" />
          <polygon points="82,92 108,84 108,100" fill="#f97316" />
          <path d="M108 90 L118 84 M108 92 L120 92 M108 94 L118 100" stroke="#16a34a" strokeWidth="3" strokeLinecap="round" />
        </g>
      </svg>
    ),
  },
  apple: {
    bg: 'from-rose-50 via-amber-50 to-emerald-50 dark:from-slate-900 dark:via-rose-950/30 dark:to-slate-800',
    render: () => (
      <svg viewBox="0 0 240 160" className="w-48 h-32" aria-hidden="true">
        <ellipse cx="120" cy="132" rx="48" ry="8" fill="#cbd5e1" opacity="0.5" />
        <path d="M120 42 Q122 24 134 20" stroke="#78350f" strokeWidth="5" strokeLinecap="round" fill="none" />
        <ellipse cx="136" cy="30" rx="14" ry="7" transform="rotate(-24 136 30)" fill="#22c55e" />
        <path d="M120 46 C92 34 68 60 72 92 C76 122 98 134 120 128 C142 134 164 122 168 92 C172 60 148 34 120 46 Z" fill="#ef4444" />
        <ellipse cx="96" cy="74" rx="8" ry="18" transform="rotate(-18 96 74)" fill="#fca5a5" opacity="0.55" />
      </svg>
    ),
  },
  banana: {
    bg: 'from-yellow-50 via-amber-50 to-orange-50 dark:from-slate-900 dark:via-amber-950/30 dark:to-slate-800',
    render: () => (
      <svg viewBox="0 0 240 160" className="w-48 h-32" aria-hidden="true">
        <path d="M62 108 C88 128 148 118 176 54 C180 44 172 34 166 42 C146 84 102 98 66 96 C58 96 54 102 62 108 Z" fill="#facc15" stroke="#eab308" strokeWidth="3" />
        <path d="M74 114 C104 134 160 122 186 64 C190 54 182 46 176 54 C156 96 112 108 78 104" fill="#fde047" />
        <rect x="167" y="34" width="9" height="11" rx="3" fill="#78350f" transform="rotate(20 167 34)" />
      </svg>
    ),
  },
  bread: {
    bg: 'from-amber-100 via-orange-50 to-yellow-50 dark:from-slate-900 dark:via-amber-950/40 dark:to-slate-800',
    render: () => (
      <svg viewBox="0 0 240 160" className="w-48 h-32" aria-hidden="true">
        <ellipse cx="120" cy="128" rx="70" ry="10" fill="#d97706" opacity="0.2" />
        <path d="M52 108 C52 64 82 46 120 46 C158 46 188 64 188 108 Z" fill="#d97706" />
        <path d="M58 108 C58 72 86 54 120 54 C154 54 182 72 182 108 Z" fill="#f59e0b" />
        <line x1="88" y1="62" x2="100" y2="82" stroke="#92400e" strokeWidth="5" strokeLinecap="round" />
        <line x1="115" y1="58" x2="127" y2="78" stroke="#92400e" strokeWidth="5" strokeLinecap="round" />
        <line x1="142" y1="62" x2="154" y2="82" stroke="#92400e" strokeWidth="5" strokeLinecap="round" />
      </svg>
    ),
  },
  coffee: {
    bg: 'from-amber-50 via-stone-100 to-orange-50 dark:from-slate-900 dark:via-amber-950/30 dark:to-slate-800',
    render: () => (
      <svg viewBox="0 0 240 160" className="w-48 h-32" aria-hidden="true">
        <ellipse cx="116" cy="126" rx="58" ry="10" fill="#e2e8f0" />
        <path d="M74 62 L158 62 L148 116 C146 122 86 122 84 116 Z" fill="#ffffff" stroke="#cbd5e1" strokeWidth="3" />
        <path d="M156 72 C176 72 176 102 152 104" stroke="#cbd5e1" strokeWidth="7" fill="none" strokeLinecap="round" />
        <ellipse cx="116" cy="64" rx="38" ry="8" fill="#78350f" />
        <path d="M98 46 Q92 34 102 24" stroke="#94a3b8" strokeWidth="3.5" fill="none" strokeLinecap="round" />
        <path d="M118 46 Q112 34 122 24" stroke="#94a3b8" strokeWidth="3.5" fill="none" strokeLinecap="round" />
        <path d="M136 46 Q130 34 140 24" stroke="#94a3b8" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      </svg>
    ),
  },
  house: {
    bg: 'from-sky-100 via-amber-50 to-emerald-100 dark:from-slate-900 dark:via-slate-800 dark:to-emerald-950/30',
    render: () => (
      <svg viewBox="0 0 240 160" className="w-48 h-32" aria-hidden="true">
        <rect x="0" y="122" width="240" height="38" rx="10" fill="#86efac" opacity="0.65" />
        <rect x="148" y="34" width="16" height="30" fill="#94a3b8" />
        <rect x="66" y="72" width="108" height="58" rx="4" fill="#fef3c7" stroke="#f59e0b" strokeWidth="2.5" />
        <polygon points="54,76 120,26 186,76" fill="#dc2626" />
        <rect x="106" y="92" width="28" height="38" rx="3" fill="#78350f" />
        <circle cx="128" cy="112" r="2.5" fill="#fbbf24" />
        <rect x="76" y="86" width="20" height="20" rx="2" fill="#7dd3fc" stroke="#92400e" strokeWidth="2.5" />
        <rect x="144" y="86" width="20" height="20" rx="2" fill="#7dd3fc" stroke="#92400e" strokeWidth="2.5" />
      </svg>
    ),
  },
  car: {
    bg: 'from-sky-100 via-slate-50 to-amber-50 dark:from-slate-900 dark:via-slate-800 dark:to-sky-950/30',
    render: () => (
      <svg viewBox="0 0 240 160" className="w-48 h-32" aria-hidden="true">
        <rect x="16" y="118" width="208" height="12" rx="6" fill="#64748b" opacity="0.4" />
        <path d="M46 96 L64 62 C68 56 76 52 84 52 L148 52 C158 52 166 56 172 64 L190 88 C198 90 202 96 202 104 L202 114 L40 114 L40 102 C40 98 42 96 46 96 Z" fill="#ef4444" />
        <path d="M72 62 L114 62 L114 84 L58 84 Z" fill="#bae6fd" />
        <path d="M122 62 L158 62 L172 84 L122 84 Z" fill="#bae6fd" />
        <circle cx="76" cy="114" r="16" fill="#0f172a" />
        <circle cx="76" cy="114" r="7" fill="#cbd5e1" />
        <circle cx="166" cy="114" r="16" fill="#0f172a" />
        <circle cx="166" cy="114" r="7" fill="#cbd5e1" />
        <rect x="192" y="94" width="10" height="8" rx="3" fill="#fde047" />
      </svg>
    ),
  },
  train: {
    bg: 'from-indigo-50 via-sky-50 to-slate-100 dark:from-slate-900 dark:via-indigo-950/30 dark:to-slate-800',
    render: () => (
      <svg viewBox="0 0 240 160" className="w-48 h-32" aria-hidden="true">
        <line x1="20" y1="126" x2="220" y2="126" stroke="#475569" strokeWidth="6" strokeLinecap="round" />
        <rect x="44" y="54" width="152" height="58" rx="14" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="3" />
        <rect x="44" y="88" width="152" height="10" fill="#dc2626" />
        <rect x="60" y="64" width="26" height="18" rx="4" fill="#38bdf8" />
        <rect x="96" y="64" width="26" height="18" rx="4" fill="#38bdf8" />
        <rect x="132" y="64" width="26" height="18" rx="4" fill="#38bdf8" />
        <path d="M168 62 L188 68 L188 84 L168 84 Z" fill="#0ea5e9" />
        <circle cx="74" cy="116" r="10" fill="#1e293b" />
        <circle cx="114" cy="116" r="10" fill="#1e293b" />
        <circle cx="164" cy="116" r="10" fill="#1e293b" />
      </svg>
    ),
  },
  sun: {
    bg: 'from-sky-100 via-amber-100 to-yellow-50 dark:from-slate-900 dark:via-amber-950/30 dark:to-slate-800',
    render: () => (
      <svg viewBox="0 0 240 160" className="w-48 h-32" aria-hidden="true">
        <circle cx="120" cy="80" r="34" fill="#facc15" />
        <circle cx="120" cy="80" r="24" fill="#fde047" />
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
          <line
            key={deg}
            x1="120"
            y1="26"
            x2="120"
            y2="38"
            stroke="#f59e0b"
            strokeWidth="6"
            strokeLinecap="round"
            transform={`rotate(${deg} 120 80)`}
          />
        ))}
      </svg>
    ),
  },
  flower: {
    bg: 'from-emerald-50 via-pink-50 to-amber-50 dark:from-slate-900 dark:via-emerald-950/30 dark:to-slate-800',
    render: () => (
      <svg viewBox="0 0 240 160" className="w-48 h-32" aria-hidden="true">
        <path d="M120 138 Q124 102 120 74" stroke="#16a34a" strokeWidth="6" strokeLinecap="round" fill="none" />
        <ellipse cx="136" cy="108" rx="14" ry="7" transform="rotate(-28 136 108)" fill="#22c55e" />
        <ellipse cx="104" cy="116" rx="14" ry="7" transform="rotate(28 104 116)" fill="#22c55e" />
        {[0, 60, 120, 180, 240, 300].map((deg) => (
          <circle
            key={deg}
            cx="120"
            cy="44"
            r="16"
            fill="#f43f5e"
            transform={`rotate(${deg} 120 64)`}
          />
        ))}
        <circle cx="120" cy="64" r="14" fill="#facc15" />
      </svg>
    ),
  },
  book: {
    bg: 'from-indigo-50 via-amber-50 to-slate-100 dark:from-slate-900 dark:via-indigo-950/30 dark:to-slate-800',
    render: () => (
      <svg viewBox="0 0 240 160" className="w-48 h-32" aria-hidden="true">
        <path d="M46 42 Q82 32 120 48 L120 124 Q82 108 46 118 Z" fill="#ffffff" stroke="#334155" strokeWidth="4" />
        <path d="M194 42 Q158 32 120 48 L120 124 Q158 108 194 118 Z" fill="#f8fafc" stroke="#334155" strokeWidth="4" />
        <line x1="62" y1="64" x2="104" y2="68" stroke="#94a3b8" strokeWidth="4" strokeLinecap="round" />
        <line x1="62" y1="80" x2="104" y2="84" stroke="#94a3b8" strokeWidth="4" strokeLinecap="round" />
        <line x1="136" y1="68" x2="178" y2="64" stroke="#f59e0b" strokeWidth="4" strokeLinecap="round" />
        <line x1="136" y1="84" x2="178" y2="80" stroke="#94a3b8" strokeWidth="4" strokeLinecap="round" />
      </svg>
    ),
  },
  tree: {
    bg: 'from-emerald-100 via-sky-50 to-lime-50 dark:from-slate-900 dark:via-emerald-950/30 dark:to-slate-800',
    render: () => (
      <svg viewBox="0 0 240 160" className="w-48 h-32" aria-hidden="true">
        <rect x="0" y="124" width="240" height="36" rx="10" fill="#86efac" opacity="0.65" />
        <rect x="110" y="84" width="20" height="46" rx="4" fill="#78350f" />
        <circle cx="96" cy="70" r="28" fill="#16a34a" />
        <circle cx="144" cy="70" r="28" fill="#15803d" />
        <circle cx="120" cy="46" r="32" fill="#22c55e" />
        <circle cx="106" cy="54" r="4" fill="#ef4444" />
        <circle cx="136" cy="64" r="4" fill="#ef4444" />
      </svg>
    ),
  },
  clock: {
    bg: 'from-slate-100 via-amber-50 to-sky-50 dark:from-slate-900 dark:via-slate-800 dark:to-amber-950/30',
    render: () => (
      <svg viewBox="0 0 240 160" className="w-48 h-32" aria-hidden="true">
        <circle cx="120" cy="80" r="48" fill="#1e293b" />
        <circle cx="120" cy="80" r="40" fill="#ffffff" />
        <line x1="120" y1="80" x2="120" y2="52" stroke="#0f172a" strokeWidth="5" strokeLinecap="round" />
        <line x1="120" y1="80" x2="144" y2="88" stroke="#d97706" strokeWidth="4.5" strokeLinecap="round" />
        <circle cx="120" cy="80" r="4.5" fill="#d97706" />
      </svg>
    ),
  },
  key: {
    bg: 'from-amber-50 via-yellow-50 to-slate-100 dark:from-slate-900 dark:via-amber-950/30 dark:to-slate-800',
    render: () => (
      <svg viewBox="0 0 240 160" className="w-48 h-32" aria-hidden="true">
        <circle cx="80" cy="80" r="24" fill="none" stroke="#d97706" strokeWidth="10" />
        <rect x="102" y="75" width="76" height="10" rx="5" fill="#d97706" />
        <rect x="146" y="85" width="8" height="16" rx="3" fill="#b45309" />
        <rect x="164" y="85" width="8" height="22" rx="3" fill="#b45309" />
      </svg>
    ),
  },
  bike: {
    bg: 'from-sky-50 via-emerald-50 to-amber-50 dark:from-slate-900 dark:via-emerald-950/30 dark:to-slate-800',
    render: () => (
      <svg viewBox="0 0 240 160" className="w-48 h-32" aria-hidden="true">
        <circle cx="72" cy="102" r="26" fill="none" stroke="#0f172a" strokeWidth="6" />
        <circle cx="168" cy="102" r="26" fill="none" stroke="#0f172a" strokeWidth="6" />
        <path d="M72 102 L108 62 L148 62 L168 102 M108 62 L120 102 L72 102 M148 62 L120 102" stroke="#0284c7" strokeWidth="5.5" strokeLinejoin="round" strokeLinecap="round" fill="none" />
        <line x1="98" y1="56" x2="116" y2="56" stroke="#334155" strokeWidth="6" strokeLinecap="round" />
        <line x1="146" y1="50" x2="162" y2="50" stroke="#334155" strokeWidth="5" strokeLinecap="round" />
      </svg>
    ),
  },
  plane: {
    bg: 'from-sky-100 via-indigo-50 to-cyan-50 dark:from-slate-900 dark:via-sky-950/40 dark:to-slate-800',
    render: () => (
      <svg viewBox="0 0 240 160" className="w-48 h-32" aria-hidden="true">
        <ellipse cx="64" cy="46" rx="24" ry="10" fill="#ffffff" opacity="0.85" />
        <ellipse cx="184" cy="116" rx="28" ry="11" fill="#ffffff" opacity="0.85" />
        <g transform="rotate(-12 120 80)">
          <path d="M48 80 L172 72 C192 72 198 84 176 88 L48 90 Z" fill="#0284c7" />
          <polygon points="104,76 132,36 144,38 128,76" fill="#38bdf8" />
          <polygon points="106,86 128,120 140,118 126,86" fill="#0369a1" />
          <polygon points="48,78 36,54 52,54 64,78" fill="#0ea5e9" />
        </g>
      </svg>
    ),
  },
  moon: {
    bg: 'from-indigo-950 via-slate-900 to-slate-800',
    render: () => (
      <svg viewBox="0 0 240 160" className="w-48 h-32" aria-hidden="true">
        <circle cx="52" cy="36" r="2.5" fill="#fde047" />
        <circle cx="182" cy="42" r="3" fill="#fde047" />
        <circle cx="196" cy="96" r="2" fill="#fde047" />
        <circle cx="64" cy="112" r="2" fill="#fde047" />
        <path d="M132 34 A46 46 0 1 0 168 106 A36 36 0 1 1 132 34 Z" fill="#fde047" />
      </svg>
    ),
  },
  rain: {
    bg: 'from-slate-200 via-sky-100 to-indigo-100 dark:from-slate-900 dark:via-sky-950/40 dark:to-slate-800',
    render: () => (
      <svg viewBox="0 0 240 160" className="w-48 h-32" aria-hidden="true">
        <path d="M68 84 C54 84 46 72 52 58 C56 46 72 42 84 46 C94 30 122 28 136 44 C150 38 168 48 168 64 C178 68 176 84 162 84 Z" fill="#64748b" />
        <line x1="82" y1="98" x2="74" y2="122" stroke="#0284c7" strokeWidth="5" strokeLinecap="round" />
        <line x1="112" y1="98" x2="104" y2="122" stroke="#0284c7" strokeWidth="5" strokeLinecap="round" />
        <line x1="142" y1="98" x2="134" y2="122" stroke="#0284c7" strokeWidth="5" strokeLinecap="round" />
      </svg>
    ),
  },
  cheese: {
    bg: 'from-amber-50 via-yellow-100 to-orange-50 dark:from-slate-900 dark:via-amber-950/30 dark:to-slate-800',
    render: () => (
      <svg viewBox="0 0 240 160" className="w-48 h-32" aria-hidden="true">
        <polygon points="50,114 184,114 162,48" fill="#facc15" />
        <polygon points="50,114 184,114 184,96 50,96" fill="#eab308" />
        <circle cx="110" cy="88" r="8" fill="#ca8a04" />
        <circle cx="144" cy="96" r="10" fill="#ca8a04" />
        <circle cx="152" cy="70" r="5" fill="#ca8a04" />
      </svg>
    ),
  },
  cake: {
    bg: 'from-rose-50 via-amber-50 to-pink-50 dark:from-slate-900 dark:via-rose-950/30 dark:to-slate-800',
    render: () => (
      <svg viewBox="0 0 240 160" className="w-48 h-32" aria-hidden="true">
        <rect x="64" y="74" width="112" height="50" rx="10" fill="#f59e0b" />
        <path d="M64 82 Q82 96 100 82 Q120 96 140 82 Q158 96 176 82 L176 74 L64 74 Z" fill="#f43f5e" />
        <rect x="116" y="42" width="8" height="32" rx="3" fill="#38bdf8" />
        <ellipse cx="120" cy="34" rx="5" ry="9" fill="#facc15" />
      </svg>
    ),
  },
  water: {
    bg: 'from-cyan-50 via-sky-100 to-blue-50 dark:from-slate-900 dark:via-sky-950/40 dark:to-slate-800',
    render: () => (
      <svg viewBox="0 0 240 160" className="w-48 h-32" aria-hidden="true">
        <path d="M120 26 C144 64 162 84 162 104 C162 126 144 138 120 138 C96 138 78 126 78 104 C78 84 96 64 120 26 Z" fill="#0ea5e9" />
        <path d="M102 98 C102 114 112 122 122 122" stroke="#bae6fd" strokeWidth="6" strokeLinecap="round" fill="none" />
      </svg>
    ),
  },
  table: {
    bg: 'from-amber-50 via-orange-50 to-stone-100 dark:from-slate-900 dark:via-amber-950/30 dark:to-slate-800',
    render: () => (
      <svg viewBox="0 0 240 160" className="w-48 h-32" aria-hidden="true">
        <rect x="44" y="64" width="152" height="14" rx="5" fill="#b45309" />
        <rect x="52" y="54" width="136" height="12" rx="4" fill="#d97706" />
        <rect x="60" y="78" width="12" height="54" rx="3" fill="#92400e" />
        <rect x="168" y="78" width="12" height="54" rx="3" fill="#92400e" />
        <rect x="108" y="40" width="24" height="14" rx="4" fill="#ef4444" />
        <ellipse cx="120" cy="34" rx="8" ry="6" fill="#22c55e" />
      </svg>
    ),
  },
  chair: {
    bg: 'from-amber-50 via-stone-100 to-sky-50 dark:from-slate-900 dark:via-amber-950/30 dark:to-slate-800',
    render: () => (
      <svg viewBox="0 0 240 160" className="w-48 h-32" aria-hidden="true">
        <rect x="86" y="34" width="68" height="46" rx="8" fill="#d97706" />
        <rect x="94" y="44" width="52" height="26" rx="4" fill="#f59e0b" />
        <rect x="80" y="80" width="80" height="14" rx="5" fill="#b45309" />
        <rect x="86" y="94" width="12" height="42" rx="3" fill="#78350f" />
        <rect x="142" y="94" width="12" height="42" rx="3" fill="#78350f" />
      </svg>
    ),
  },
  pen: {
    bg: 'from-sky-50 via-indigo-50 to-amber-50 dark:from-slate-900 dark:via-indigo-950/30 dark:to-slate-800',
    render: () => (
      <svg viewBox="0 0 240 160" className="w-48 h-32" aria-hidden="true">
        <path d="M56 120 Q92 106 132 120 Q168 132 192 114" stroke="#94a3b8" strokeWidth="3.5" strokeDasharray="6 6" fill="none" />
        <g transform="rotate(-32 120 74)">
          <rect x="64" y="64" width="96" height="18" rx="4" fill="#2563eb" />
          <rect x="142" y="64" width="18" height="18" rx="3" fill="#f59e0b" />
          <polygon points="64,64 42,73 64,82" fill="#fed7aa" />
          <polygon points="48,70 40,73 48,76" fill="#0f172a" />
        </g>
      </svg>
    ),
  },
  apartment: {
    bg: 'from-sky-100 via-indigo-50 to-slate-100 dark:from-slate-900 dark:via-indigo-950/30 dark:to-slate-800',
    render: () => (
      <svg viewBox="0 0 240 160" className="w-48 h-32" aria-hidden="true">
        <rect x="74" y="24" width="92" height="110" rx="6" fill="#e2e8f0" stroke="#64748b" strokeWidth="3" />
        {[40, 68, 96].map((y) => (
          <g key={y}>
            <rect x="88" y={y} width="22" height="18" rx="2" fill="#38bdf8" />
            <rect x="130" y={y} width="22" height="18" rx="2" fill="#fde047" />
          </g>
        ))}
        <rect x="110" y="114" width="20" height="20" rx="2" fill="#78350f" />
      </svg>
    ),
  },
  room: {
    bg: 'from-amber-50 via-emerald-50 to-sky-50 dark:from-slate-900 dark:via-slate-800 dark:to-amber-950/30',
    render: () => (
      <svg viewBox="0 0 240 160" className="w-48 h-32" aria-hidden="true">
        <rect x="44" y="28" width="152" height="104" rx="8" fill="#fef3c7" stroke="#cbd5e1" strokeWidth="3" />
        <rect x="64" y="44" width="38" height="30" rx="3" fill="#bae6fd" stroke="#92400e" strokeWidth="3" />
        <rect x="128" y="84" width="54" height="34" rx="6" fill="#3b82f6" />
        <rect x="134" y="76" width="20" height="12" rx="4" fill="#ffffff" />
        <rect x="60" y="102" width="44" height="18" rx="4" fill="#d97706" />
      </svg>
    ),
  },
  kitchen: {
    bg: 'from-orange-50 via-amber-50 to-stone-100 dark:from-slate-900 dark:via-amber-950/30 dark:to-slate-800',
    render: () => (
      <svg viewBox="0 0 240 160" className="w-48 h-32" aria-hidden="true">
        <rect x="44" y="82" width="152" height="50" rx="6" fill="#cbd5e1" />
        <rect x="44" y="76" width="152" height="10" rx="3" fill="#475569" />
        <rect x="62" y="92" width="36" height="32" rx="4" fill="#1e293b" />
        <rect x="68" y="98" width="24" height="14" rx="2" fill="#f97316" />
        <rect x="124" y="54" width="40" height="22" rx="4" fill="#ef4444" />
        <path d="M136 46 Q142 36 148 46" stroke="#94a3b8" strokeWidth="3" fill="none" />
      </svg>
    ),
  },
  bed: {
    bg: 'from-indigo-50 via-sky-50 to-amber-50 dark:from-slate-900 dark:via-indigo-950/30 dark:to-slate-800',
    render: () => (
      <svg viewBox="0 0 240 160" className="w-48 h-32" aria-hidden="true">
        <rect x="44" y="50" width="14" height="78" rx="4" fill="#78350f" />
        <rect x="182" y="72" width="14" height="56" rx="4" fill="#78350f" />
        <rect x="56" y="82" width="128" height="28" rx="6" fill="#3b82f6" />
        <rect x="62" y="68" width="34" height="16" rx="6" fill="#ffffff" stroke="#cbd5e1" strokeWidth="2" />
        <rect x="56" y="106" width="128" height="14" rx="3" fill="#92400e" />
      </svg>
    ),
  },
  door: {
    bg: 'from-amber-50 via-stone-100 to-orange-50 dark:from-slate-900 dark:via-amber-950/30 dark:to-slate-800',
    render: () => (
      <svg viewBox="0 0 240 160" className="w-48 h-32" aria-hidden="true">
        <rect x="84" y="24" width="72" height="110" rx="6" fill="#78350f" />
        <rect x="92" y="32" width="56" height="98" rx="4" fill="#b45309" />
        <rect x="102" y="42" width="36" height="32" rx="3" fill="#92400e" />
        <rect x="102" y="84" width="36" height="32" rx="3" fill="#92400e" />
        <circle cx="138" cy="80" r="5" fill="#fbbf24" />
      </svg>
    ),
  },
  window: {
    bg: 'from-sky-100 via-cyan-50 to-amber-50 dark:from-slate-900 dark:via-sky-950/40 dark:to-slate-800',
    render: () => (
      <svg viewBox="0 0 240 160" className="w-48 h-32" aria-hidden="true">
        <rect x="68" y="28" width="104" height="104" rx="6" fill="#78350f" />
        <rect x="78" y="38" width="38" height="38" rx="2" fill="#7dd3fc" />
        <rect x="124" y="38" width="38" height="38" rx="2" fill="#7dd3fc" />
        <rect x="78" y="84" width="38" height="38" rx="2" fill="#38bdf8" />
        <rect x="124" y="84" width="38" height="38" rx="2" fill="#38bdf8" />
        <circle cx="148" cy="52" r="8" fill="#fde047" />
      </svg>
    ),
  },
  lamp: {
    bg: 'from-amber-100 via-yellow-50 to-slate-100 dark:from-slate-900 dark:via-amber-950/40 dark:to-slate-800',
    render: () => (
      <svg viewBox="0 0 240 160" className="w-48 h-32" aria-hidden="true">
        <polygon points="84,80 156,80 140,34 100,34" fill="#f59e0b" />
        <polygon points="74,116 166,116 150,80 90,80" fill="#fde047" opacity="0.45" />
        <rect x="116" y="80" width="8" height="44" fill="#334155" />
        <ellipse cx="120" cy="126" rx="28" ry="7" fill="#1e293b" />
      </svg>
    ),
  },
  phone: {
    bg: 'from-indigo-50 via-sky-50 to-slate-100 dark:from-slate-900 dark:via-indigo-950/30 dark:to-slate-800',
    render: () => (
      <svg viewBox="0 0 240 160" className="w-48 h-32" aria-hidden="true">
        <rect x="90" y="22" width="60" height="114" rx="12" fill="#0f172a" />
        <rect x="96" y="32" width="48" height="88" rx="6" fill="#38bdf8" />
        <rect x="104" y="44" width="32" height="16" rx="4" fill="#ffffff" />
        <rect x="104" y="68" width="24" height="14" rx="4" fill="#fde047" />
        <circle cx="120" cy="128" r="4" fill="#64748b" />
      </svg>
    ),
  },
  computer: {
    bg: 'from-slate-100 via-sky-50 to-indigo-50 dark:from-slate-900 dark:via-sky-950/30 dark:to-slate-800',
    render: () => (
      <svg viewBox="0 0 240 160" className="w-48 h-32" aria-hidden="true">
        <rect x="64" y="32" width="112" height="72" rx="8" fill="#1e293b" />
        <rect x="72" y="40" width="96" height="56" rx="4" fill="#38bdf8" />
        <rect x="108" y="104" width="24" height="16" fill="#475569" />
        <rect x="86" y="120" width="68" height="8" rx="4" fill="#334155" />
        <rect x="82" y="50" width="52" height="10" rx="3" fill="#ffffff" opacity="0.85" />
      </svg>
    ),
  },
  bag: {
    bg: 'from-rose-50 via-amber-50 to-orange-50 dark:from-slate-900 dark:via-rose-950/30 dark:to-slate-800',
    render: () => (
      <svg viewBox="0 0 240 160" className="w-48 h-32" aria-hidden="true">
        <path d="M96 58 C96 34 144 34 144 58" stroke="#78350f" strokeWidth="7" fill="none" strokeLinecap="round" />
        <rect x="70" y="56" width="100" height="74" rx="12" fill="#e11d48" />
        <rect x="86" y="76" width="68" height="28" rx="6" fill="#fb7185" />
        <circle cx="120" cy="90" r="6" fill="#fde047" />
      </svg>
    ),
  },
  money: {
    bg: 'from-emerald-100 via-lime-50 to-amber-50 dark:from-slate-900 dark:via-emerald-950/40 dark:to-slate-800',
    render: () => (
      <svg viewBox="0 0 240 160" className="w-48 h-32" aria-hidden="true">
        <rect x="48" y="48" width="122" height="62" rx="8" fill="#16a34a" />
        <rect x="58" y="56" width="102" height="46" rx="5" fill="#4ade80" />
        <circle cx="109" cy="79" r="14" fill="#15803d" />
        <circle cx="170" cy="98" r="22" fill="#facc15" stroke="#ca8a04" strokeWidth="3" />
        <text x="163" y="106" fontSize="22" fontWeight="bold" fill="#78350f">€</text>
      </svg>
    ),
  },
  coin: {
    bg: 'from-amber-100 via-yellow-50 to-orange-50 dark:from-slate-900 dark:via-amber-950/40 dark:to-slate-800',
    render: () => (
      <svg viewBox="0 0 240 160" className="w-48 h-32" aria-hidden="true">
        <circle cx="120" cy="80" r="44" fill="#eab308" />
        <circle cx="120" cy="80" r="34" fill="#fde047" stroke="#ca8a04" strokeWidth="3" />
        <text x="104" y="94" fontSize="40" fontWeight="bold" fill="#854d0e">€</text>
      </svg>
    ),
  },
  tea: {
    bg: 'from-emerald-50 via-amber-50 to-lime-50 dark:from-slate-900 dark:via-emerald-950/30 dark:to-slate-800',
    render: () => (
      <svg viewBox="0 0 240 160" className="w-48 h-32" aria-hidden="true">
        <ellipse cx="116" cy="126" rx="58" ry="10" fill="#cbd5e1" />
        <path d="M74 62 L158 62 L148 116 C146 122 86 122 84 116 Z" fill="#fef3c7" stroke="#d97706" strokeWidth="3" />
        <path d="M156 72 C176 72 176 102 152 104" stroke="#d97706" strokeWidth="7" fill="none" strokeLinecap="round" />
        <ellipse cx="116" cy="64" rx="38" ry="8" fill="#16a34a" />
        <line x1="132" y1="64" x2="146" y2="90" stroke="#92400e" strokeWidth="2.5" />
        <rect x="140" y="88" width="12" height="14" rx="2" fill="#ef4444" />
      </svg>
    ),
  },
  milk: {
    bg: 'from-sky-50 via-slate-50 to-cyan-50 dark:from-slate-900 dark:via-sky-950/30 dark:to-slate-800',
    render: () => (
      <svg viewBox="0 0 240 160" className="w-48 h-32" aria-hidden="true">
        <polygon points="88,48 152,48 140,28 100,28" fill="#38bdf8" />
        <rect x="88" y="48" width="64" height="82" rx="6" fill="#ffffff" stroke="#94a3b8" strokeWidth="3" />
        <rect x="88" y="76" width="64" height="32" fill="#0ea5e9" opacity="0.25" />
        <circle cx="120" cy="92" r="10" fill="#0284c7" />
      </svg>
    ),
  },
  egg: {
    bg: 'from-amber-50 via-orange-50 to-yellow-50 dark:from-slate-900 dark:via-amber-950/30 dark:to-slate-800',
    render: () => (
      <svg viewBox="0 0 240 160" className="w-48 h-32" aria-hidden="true">
        <ellipse cx="120" cy="130" rx="44" ry="8" fill="#cbd5e1" opacity="0.6" />
        <path d="M120 30 C148 30 164 68 164 94 C164 118 144 132 120 132 C96 132 76 118 76 94 C76 68 92 30 120 30 Z" fill="#fef3c7" stroke="#f59e0b" strokeWidth="3" />
        <ellipse cx="104" cy="68" rx="8" ry="16" transform="rotate(-18 104 68)" fill="#ffffff" opacity="0.7" />
      </svg>
    ),
  },
  soup: {
    bg: 'from-orange-50 via-amber-50 to-rose-50 dark:from-slate-900 dark:via-amber-950/30 dark:to-slate-800',
    render: () => (
      <svg viewBox="0 0 240 160" className="w-48 h-32" aria-hidden="true">
        <path d="M62 76 L178 76 C174 114 150 128 120 128 C90 128 66 114 62 76 Z" fill="#dc2626" />
        <ellipse cx="120" cy="76" rx="58" ry="12" fill="#f97316" stroke="#ffffff" strokeWidth="4" />
        <circle cx="104" cy="76" r="5" fill="#fde047" />
        <circle cx="132" cy="78" r="5" fill="#22c55e" />
        <path d="M98 50 Q92 38 102 28 M120 50 Q114 38 124 28 M142 50 Q136 38 146 28" stroke="#94a3b8" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      </svg>
    ),
  },
  salad: {
    bg: 'from-emerald-100 via-lime-50 to-amber-50 dark:from-slate-900 dark:via-emerald-950/40 dark:to-slate-800',
    render: () => (
      <svg viewBox="0 0 240 160" className="w-48 h-32" aria-hidden="true">
        <circle cx="96" cy="68" r="22" fill="#22c55e" />
        <circle cx="144" cy="68" r="22" fill="#16a34a" />
        <circle cx="120" cy="58" r="22" fill="#4ade80" />
        <circle cx="108" cy="64" r="7" fill="#ef4444" />
        <circle cx="134" cy="68" r="6" fill="#facc15" />
        <path d="M60 76 L180 76 C174 116 150 130 120 130 C90 130 66 116 60 76 Z" fill="#ffffff" stroke="#cbd5e1" strokeWidth="3" />
      </svg>
    ),
  },
  restaurant: {
    bg: 'from-rose-50 via-amber-50 to-stone-100 dark:from-slate-900 dark:via-rose-950/30 dark:to-slate-800',
    render: () => (
      <svg viewBox="0 0 240 160" className="w-48 h-32" aria-hidden="true">
        <circle cx="120" cy="80" r="42" fill="#ffffff" stroke="#cbd5e1" strokeWidth="4" />
        <circle cx="120" cy="80" r="28" fill="#f8fafc" stroke="#e2e8f0" strokeWidth="2" />
        <rect x="58" y="42" width="7" height="76" rx="3" fill="#64748b" />
        <rect x="52" y="40" width="19" height="22" rx="4" fill="#64748b" />
        <rect x="176" y="42" width="7" height="76" rx="3" fill="#64748b" />
        <path d="M174 40 C186 42 186 72 176 74 Z" fill="#475569" />
      </svg>
    ),
  },
  cafe: {
    bg: 'from-amber-100 via-orange-50 to-stone-100 dark:from-slate-900 dark:via-amber-950/30 dark:to-slate-800',
    render: () => (
      <svg viewBox="0 0 240 160" className="w-48 h-32" aria-hidden="true">
        <rect x="54" y="54" width="132" height="78" rx="6" fill="#fef3c7" stroke="#92400e" strokeWidth="3" />
        <path d="M46 58 L66 34 L174 34 L194 58 Z" fill="#dc2626" />
        <rect x="78" y="76" width="38" height="32" rx="4" fill="#7dd3fc" />
        <rect x="132" y="76" width="30" height="56" rx="3" fill="#78350f" />
      </svg>
    ),
  },
  person: {
    bg: 'from-sky-100 via-indigo-50 to-amber-50 dark:from-slate-900 dark:via-sky-950/30 dark:to-slate-800',
    render: () => (
      <svg viewBox="0 0 240 160" className="w-48 h-32" aria-hidden="true">
        <circle cx="120" cy="52" r="24" fill="#fdba74" />
        <path d="M96 48 C98 28 142 28 144 48" fill="#78350f" />
        <path d="M74 132 C74 96 166 96 166 132 Z" fill="#2563eb" />
        <circle cx="112" cy="52" r="2.5" fill="#0f172a" />
        <circle cx="128" cy="52" r="2.5" fill="#0f172a" />
        <path d="M112 62 Q120 68 128 62" stroke="#7c2d12" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      </svg>
    ),
  },
  child: {
    bg: 'from-amber-100 via-sky-50 to-rose-50 dark:from-slate-900 dark:via-amber-950/30 dark:to-slate-800',
    render: () => (
      <svg viewBox="0 0 240 160" className="w-48 h-32" aria-hidden="true">
        <circle cx="120" cy="60" r="22" fill="#fed7aa" />
        <path d="M84 132 C84 100 156 100 156 132 Z" fill="#f59e0b" />
        <circle cx="112" cy="58" r="2.5" fill="#0f172a" />
        <circle cx="128" cy="58" r="2.5" fill="#0f172a" />
        <path d="M112 67 Q120 74 128 67" stroke="#9a3412" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        <circle cx="168" cy="48" r="14" fill="#ef4444" />
        <line x1="168" y1="62" x2="152" y2="104" stroke="#64748b" strokeWidth="2" />
      </svg>
    ),
  },
  friends: {
    bg: 'from-emerald-50 via-sky-50 to-amber-50 dark:from-slate-900 dark:via-emerald-950/30 dark:to-slate-800',
    render: () => (
      <svg viewBox="0 0 240 160" className="w-48 h-32" aria-hidden="true">
        <circle cx="88" cy="54" r="20" fill="#fdba74" />
        <path d="M54 132 C54 96 122 96 122 132 Z" fill="#0ea5e9" />
        <circle cx="152" cy="54" r="20" fill="#fed7aa" />
        <path d="M118 132 C118 96 186 96 186 132 Z" fill="#f59e0b" />
      </svg>
    ),
  },
  family: {
    bg: 'from-rose-50 via-amber-50 to-sky-50 dark:from-slate-900 dark:via-rose-950/30 dark:to-slate-800',
    render: () => (
      <svg viewBox="0 0 240 160" className="w-48 h-32" aria-hidden="true">
        <circle cx="76" cy="54" r="18" fill="#fdba74" />
        <path d="M46 132 C46 96 106 96 106 132 Z" fill="#2563eb" />
        <circle cx="164" cy="54" r="18" fill="#fed7aa" />
        <path d="M134 132 C134 96 194 96 194 132 Z" fill="#e11d48" />
        <circle cx="120" cy="76" r="14" fill="#fde68a" />
        <path d="M96 132 C96 106 144 106 144 132 Z" fill="#16a34a" />
      </svg>
    ),
  },
  teacher: {
    bg: 'from-emerald-100 via-teal-50 to-amber-50 dark:from-slate-900 dark:via-emerald-950/40 dark:to-slate-800',
    render: () => (
      <svg viewBox="0 0 240 160" className="w-48 h-32" aria-hidden="true">
        <rect x="40" y="28" width="160" height="90" rx="6" fill="#065f46" stroke="#92400e" strokeWidth="6" />
        <text x="72" y="76" fontSize="22" fontWeight="bold" fill="#fde047">A B C</text>
        <line x1="68" y1="94" x2="170" y2="94" stroke="#ffffff" strokeWidth="3" strokeDasharray="8 6" />
      </svg>
    ),
  },
  student: {
    bg: 'from-sky-50 via-indigo-50 to-amber-50 dark:from-slate-900 dark:via-indigo-950/30 dark:to-slate-800',
    render: () => (
      <svg viewBox="0 0 240 160" className="w-48 h-32" aria-hidden="true">
        <polygon points="120,30 174,52 120,74 66,52" fill="#1e293b" />
        <rect x="92" y="64" width="56" height="18" rx="4" fill="#334155" />
        <line x1="168" y1="54" x2="168" y2="86" stroke="#f59e0b" strokeWidth="4" />
        <circle cx="120" cy="108" r="22" fill="#fdba74" />
      </svg>
    ),
  },
  school: {
    bg: 'from-amber-100 via-rose-50 to-sky-50 dark:from-slate-900 dark:via-amber-950/30 dark:to-slate-800',
    render: () => (
      <svg viewBox="0 0 240 160" className="w-48 h-32" aria-hidden="true">
        <rect x="48" y="64" width="144" height="68" rx="4" fill="#fef3c7" stroke="#d97706" strokeWidth="3" />
        <polygon points="40,66 120,26 200,66" fill="#dc2626" />
        <circle cx="120" cy="50" r="10" fill="#ffffff" stroke="#1e293b" strokeWidth="2" />
        <rect x="106" y="96" width="28" height="36" fill="#78350f" />
        <rect x="64" y="82" width="24" height="20" fill="#38bdf8" />
        <rect x="152" y="82" width="24" height="20" fill="#38bdf8" />
      </svg>
    ),
  },
  city: {
    bg: 'from-sky-100 via-slate-100 to-indigo-50 dark:from-slate-900 dark:via-slate-800 dark:to-indigo-950/30',
    render: () => (
      <svg viewBox="0 0 240 160" className="w-48 h-32" aria-hidden="true">
        <rect x="44" y="56" width="38" height="78" rx="3" fill="#475569" />
        <rect x="90" y="30" width="50" height="104" rx="3" fill="#334155" />
        <rect x="148" y="48" width="46" height="86" rx="3" fill="#64748b" />
        <rect x="102" y="44" width="10" height="12" fill="#fde047" />
        <rect x="120" y="44" width="10" height="12" fill="#fde047" />
        <rect x="102" y="66" width="10" height="12" fill="#38bdf8" />
        <rect x="160" y="62" width="10" height="12" fill="#fde047" />
      </svg>
    ),
  },
  street: {
    bg: 'from-emerald-50 via-slate-100 to-sky-50 dark:from-slate-900 dark:via-slate-800 dark:to-emerald-950/30',
    render: () => (
      <svg viewBox="0 0 240 160" className="w-48 h-32" aria-hidden="true">
        <rect x="0" y="32" width="240" height="104" rx="8" fill="#86efac" opacity="0.45" />
        <polygon points="96,32 144,32 192,136 48,136" fill="#334155" />
        <line x1="120" y1="44" x2="120" y2="126" stroke="#fde047" strokeWidth="5" strokeDasharray="12 10" />
      </svg>
    ),
  },
  bus: {
    bg: 'from-amber-100 via-yellow-50 to-sky-50 dark:from-slate-900 dark:via-amber-950/30 dark:to-slate-800',
    render: () => (
      <svg viewBox="0 0 240 160" className="w-48 h-32" aria-hidden="true">
        <rect x="38" y="46" width="164" height="68" rx="14" fill="#eab308" />
        <rect x="52" y="58" width="32" height="24" rx="4" fill="#bae6fd" />
        <rect x="92" y="58" width="32" height="24" rx="4" fill="#bae6fd" />
        <rect x="132" y="58" width="32" height="24" rx="4" fill="#bae6fd" />
        <rect x="172" y="58" width="20" height="32" rx="4" fill="#38bdf8" />
        <circle cx="78" cy="116" r="14" fill="#0f172a" />
        <circle cx="164" cy="116" r="14" fill="#0f172a" />
      </svg>
    ),
  },
  ticket: {
    bg: 'from-amber-50 via-rose-50 to-indigo-50 dark:from-slate-900 dark:via-rose-950/30 dark:to-slate-800',
    render: () => (
      <svg viewBox="0 0 240 160" className="w-48 h-32" aria-hidden="true">
        <rect x="44" y="48" width="152" height="64" rx="10" fill="#f59e0b" />
        <circle cx="44" cy="80" r="12" fill="#ffffff" />
        <circle cx="196" cy="80" r="12" fill="#ffffff" />
        <line x1="152" y1="54" x2="152" y2="106" stroke="#ffffff" strokeWidth="3" strokeDasharray="6 5" />
        <rect x="64" y="68" width="70" height="10" rx="3" fill="#ffffff" />
        <rect x="64" y="86" width="44" height="8" rx="3" fill="#fef3c7" />
      </svg>
    ),
  },
  shop: {
    bg: 'from-emerald-50 via-amber-50 to-rose-50 dark:from-slate-900 dark:via-emerald-950/30 dark:to-slate-800',
    render: () => (
      <svg viewBox="0 0 240 160" className="w-48 h-32" aria-hidden="true">
        <path d="M58 58 L70 120 L178 120 L190 58 Z" fill="#16a34a" opacity="0.85" />
        <path d="M40 44 L58 58 L190 58" stroke="#1e293b" strokeWidth="6" fill="none" strokeLinecap="round" />
        <circle cx="90" cy="128" r="10" fill="#0f172a" />
        <circle cx="162" cy="128" r="10" fill="#0f172a" />
        <circle cx="110" cy="54" r="12" fill="#ef4444" />
        <circle cx="136" cy="52" r="12" fill="#facc15" />
      </svg>
    ),
  },
  pharmacy: {
    bg: 'from-emerald-100 via-teal-50 to-slate-50 dark:from-slate-900 dark:via-emerald-950/40 dark:to-slate-800',
    render: () => (
      <svg viewBox="0 0 240 160" className="w-48 h-32" aria-hidden="true">
        <rect x="72" y="34" width="96" height="96" rx="18" fill="#16a34a" />
        <rect x="108" y="50" width="24" height="64" rx="4" fill="#ffffff" />
        <rect x="88" y="70" width="64" height="24" rx="4" fill="#ffffff" />
      </svg>
    ),
  },
  doctor: {
    bg: 'from-sky-50 via-rose-50 to-slate-100 dark:from-slate-900 dark:via-sky-950/30 dark:to-slate-800',
    render: () => (
      <svg viewBox="0 0 240 160" className="w-48 h-32" aria-hidden="true">
        <path d="M84 36 L84 76 C84 102 156 102 156 76 L156 36" stroke="#0284c7" strokeWidth="8" fill="none" strokeLinecap="round" />
        <line x1="120" y1="96" x2="120" y2="124" stroke="#334155" strokeWidth="6" />
        <circle cx="120" cy="126" r="12" fill="#e11d48" />
        <circle cx="120" cy="126" r="5" fill="#ffffff" />
      </svg>
    ),
  },
  hospital: {
    bg: 'from-rose-50 via-sky-50 to-slate-100 dark:from-slate-900 dark:via-rose-950/30 dark:to-slate-800',
    render: () => (
      <svg viewBox="0 0 240 160" className="w-48 h-32" aria-hidden="true">
        <rect x="64" y="34" width="112" height="98" rx="8" fill="#ffffff" stroke="#cbd5e1" strokeWidth="3" />
        <rect x="112" y="46" width="16" height="36" rx="3" fill="#ef4444" />
        <rect x="102" y="56" width="36" height="16" rx="3" fill="#ef4444" />
        <rect x="104" y="96" width="32" height="36" rx="3" fill="#38bdf8" />
      </svg>
    ),
  },
  calendar: {
    bg: 'from-rose-50 via-amber-50 to-slate-50 dark:from-slate-900 dark:via-rose-950/30 dark:to-slate-800',
    render: () => (
      <svg viewBox="0 0 240 160" className="w-48 h-32" aria-hidden="true">
        <rect x="68" y="36" width="104" height="92" rx="12" fill="#ffffff" stroke="#cbd5e1" strokeWidth="3" />
        <rect x="68" y="36" width="104" height="28" rx="10" fill="#e11d48" />
        <text x="100" y="106" fontSize="34" fontWeight="bold" fill="#0f172a">15</text>
      </svg>
    ),
  },
  badge: {
    bg: 'from-amber-100 via-yellow-50 to-slate-50 dark:from-slate-900 dark:via-amber-950/30 dark:to-slate-800',
    render: () => (
      <svg viewBox="0 0 240 160" className="w-48 h-32" aria-hidden="true">
        <rect x="56" y="44" width="128" height="74" rx="10" fill="#ffffff" stroke="#0284c7" strokeWidth="4" />
        <circle cx="88" cy="80" r="14" fill="#38bdf8" />
        <rect x="114" y="68" width="54" height="10" rx="3" fill="#1e293b" />
        <rect x="114" y="86" width="38" height="8" rx="3" fill="#94a3b8" />
      </svg>
    ),
  },
  globe: {
    bg: 'from-sky-100 via-emerald-50 to-cyan-50 dark:from-slate-900 dark:via-sky-950/40 dark:to-slate-800',
    render: () => (
      <svg viewBox="0 0 240 160" className="w-48 h-32" aria-hidden="true">
        <circle cx="120" cy="80" r="46" fill="#0284c7" />
        <path d="M96 48 C114 44 128 60 116 74 C104 88 86 78 96 48 Z" fill="#22c55e" />
        <path d="M134 62 C154 64 158 94 142 108 C126 116 122 92 134 62 Z" fill="#16a34a" />
      </svg>
    ),
  },
  speech: {
    bg: 'from-indigo-50 via-sky-50 to-amber-50 dark:from-slate-900 dark:via-indigo-950/30 dark:to-slate-800',
    render: () => (
      <svg viewBox="0 0 240 160" className="w-48 h-32" aria-hidden="true">
        <rect x="44" y="34" width="96" height="54" rx="14" fill="#2563eb" />
        <polygon points="66,86 66,104 88,86" fill="#2563eb" />
        <rect x="104" y="66" width="96" height="52" rx="14" fill="#f59e0b" />
        <polygon points="174,116 174,132 152,116" fill="#f59e0b" />
      </svg>
    ),
  },
  question: {
    bg: 'from-amber-100 via-orange-50 to-indigo-50 dark:from-slate-900 dark:via-amber-950/30 dark:to-slate-800',
    render: () => (
      <svg viewBox="0 0 240 160" className="w-48 h-32" aria-hidden="true">
        <circle cx="120" cy="80" r="46" fill="#f59e0b" />
        <text x="104" y="100" fontSize="58" fontWeight="bold" fill="#ffffff">?</text>
      </svg>
    ),
  },
  answer: {
    bg: 'from-emerald-100 via-teal-50 to-sky-50 dark:from-slate-900 dark:via-emerald-950/40 dark:to-slate-800',
    render: () => (
      <svg viewBox="0 0 240 160" className="w-48 h-32" aria-hidden="true">
        <circle cx="120" cy="80" r="46" fill="#16a34a" />
        <path d="M98 82 L114 98 L146 62" stroke="#ffffff" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </svg>
    ),
  },
  mail: {
    bg: 'from-sky-50 via-amber-50 to-rose-50 dark:from-slate-900 dark:via-sky-950/30 dark:to-slate-800',
    render: () => (
      <svg viewBox="0 0 240 160" className="w-48 h-32" aria-hidden="true">
        <rect x="52" y="44" width="136" height="76" rx="8" fill="#ffffff" stroke="#0284c7" strokeWidth="4" />
        <polyline points="54,48 120,90 186,48" fill="none" stroke="#0284c7" strokeWidth="4" />
      </svg>
    ),
  },
  camera: {
    bg: 'from-slate-100 via-sky-50 to-indigo-50 dark:from-slate-900 dark:via-slate-800 dark:to-sky-950/30',
    render: () => (
      <svg viewBox="0 0 240 160" className="w-48 h-32" aria-hidden="true">
        <rect x="92" y="34" width="56" height="16" rx="4" fill="#334155" />
        <rect x="56" y="46" width="128" height="78" rx="14" fill="#1e293b" />
        <circle cx="120" cy="86" r="24" fill="#38bdf8" stroke="#e2e8f0" strokeWidth="5" />
        <circle cx="164" cy="62" r="5" fill="#fde047" />
      </svg>
    ),
  },
  music: {
    bg: 'from-violet-100 via-pink-50 to-amber-50 dark:from-slate-900 dark:via-violet-950/40 dark:to-slate-800',
    render: () => (
      <svg viewBox="0 0 240 160" className="w-48 h-32" aria-hidden="true">
        <path d="M96 108 L96 42 L160 32 L160 98" stroke="#7c3aed" strokeWidth="9" fill="none" strokeLinejoin="round" />
        <ellipse cx="82" cy="110" rx="18" ry="12" fill="#7c3aed" />
        <ellipse cx="146" cy="100" rx="18" ry="12" fill="#ec4899" />
      </svg>
    ),
  },
  film: {
    bg: 'from-slate-100 via-amber-50 to-rose-50 dark:from-slate-900 dark:via-slate-800 dark:to-rose-950/30',
    render: () => (
      <svg viewBox="0 0 240 160" className="w-48 h-32" aria-hidden="true">
        <rect x="54" y="42" width="132" height="78" rx="10" fill="#1e293b" />
        <polygon points="108,64 146,81 108,98" fill="#f59e0b" />
      </svg>
    ),
  },
  game: {
    bg: 'from-indigo-100 via-sky-50 to-emerald-50 dark:from-slate-900 dark:via-indigo-950/40 dark:to-slate-800',
    render: () => (
      <svg viewBox="0 0 240 160" className="w-48 h-32" aria-hidden="true">
        <rect x="54" y="54" width="132" height="58" rx="26" fill="#4f46e5" />
        <rect x="76" y="78" width="26" height="8" rx="2" fill="#ffffff" />
        <rect x="85" y="69" width="8" height="26" rx="2" fill="#ffffff" />
        <circle cx="150" cy="74" r="6" fill="#fde047" />
        <circle cx="164" cy="86" r="6" fill="#4ade80" />
      </svg>
    ),
  },
  shoe: {
    bg: 'from-sky-50 via-rose-50 to-amber-50 dark:from-slate-900 dark:via-rose-950/30 dark:to-slate-800',
    render: () => (
      <svg viewBox="0 0 240 160" className="w-48 h-32" aria-hidden="true">
        <path d="M56 106 L64 60 L98 60 L122 86 L176 92 C188 94 190 112 178 114 L56 114 Z" fill="#ef4444" />
        <rect x="54" y="108" width="130" height="10" rx="5" fill="#ffffff" stroke="#cbd5e1" strokeWidth="2" />
      </svg>
    ),
  },
  jacket: {
    bg: 'from-indigo-50 via-sky-100 to-slate-100 dark:from-slate-900 dark:via-sky-950/40 dark:to-slate-800',
    render: () => (
      <svg viewBox="0 0 240 160" className="w-48 h-32" aria-hidden="true">
        <path d="M84 40 L156 40 L186 76 L166 92 L152 72 L152 126 L88 126 L88 72 L74 92 L54 76 Z" fill="#0284c7" />
        <line x1="120" y1="44" x2="120" y2="126" stroke="#fde047" strokeWidth="4" />
      </svg>
    ),
  },
};

const PALETTES = [
  {
    bg: 'from-amber-100/90 via-orange-50 to-yellow-50 dark:from-slate-900 dark:via-amber-950/40 dark:to-slate-800',
    chip: 'bg-amber-500 text-slate-950',
  },
  {
    bg: 'from-sky-100/90 via-cyan-50 to-indigo-50 dark:from-slate-900 dark:via-sky-950/40 dark:to-slate-800',
    chip: 'bg-sky-600 text-white',
  },
  {
    bg: 'from-emerald-100/90 via-teal-50 to-lime-50 dark:from-slate-900 dark:via-emerald-950/40 dark:to-slate-800',
    chip: 'bg-emerald-600 text-white',
  },
  {
    bg: 'from-rose-100/90 via-pink-50 to-amber-50 dark:from-slate-900 dark:via-rose-950/40 dark:to-slate-800',
    chip: 'bg-rose-600 text-white',
  },
  {
    bg: 'from-indigo-100/90 via-violet-50 to-sky-50 dark:from-slate-900 dark:via-indigo-950/40 dark:to-slate-800',
    chip: 'bg-indigo-600 text-white',
  },
];

export const SceneIllustration: React.FC<{
  sceneKey?: string;
  imageUrl?: string;
  label?: string;
  size?: 'sm' | 'lg';
  onAudioClick?: () => void;
  audioLabel?: string;
}> = ({
  sceneKey = 'book',
  imageUrl,
  label,
  size = 'lg',
  onAudioClick,
  audioLabel = 'Écouter la prononciation',
}) => {
  const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
    table: Utensils,
    chair: Home,
    book: BookOpen,
    pen: PenTool,
    house: Home,
    apartment: Building2,
    room: Bed,
    kitchen: Utensils,
    bed: Bed,
    door: DoorOpen,
    window: Home,
    lamp: Lamp,
    key: KeyRound,
    clock: Clock,
    phone: Phone,
    computer: Cpu,
    bag: ShoppingBag,
    money: Wallet,
    coin: Wallet,
    bread: Croissant,
    water: Droplets,
    coffee: Coffee,
    tea: Coffee,
    milk: Milk,
    apple: Apple,
    banana: Apple,
    cheese: Croissant,
    egg: Egg,
    soup: Soup,
    salad: Leaf,
    cake: Croissant,
    restaurant: Utensils,
    cafe: Coffee,
    person: Users,
    child: Smile,
    friends: Users,
    family: Users,
    teacher: BookOpen,
    student: School,
    school: School,
    city: Building2,
    street: Compass,
    train: Train,
    bus: Bus,
    car: Car,
    bike: Bike,
    ticket: Ticket,
    shop: ShoppingBag,
    pharmacy: Pill,
    doctor: Stethoscope,
    hospital: Stethoscope,
    dog: Dog,
    cat: Cat,
    bird: Leaf,
    tree: Trees,
    flower: Flower2,
    sun: Sun,
    rain: Umbrella,
    moon: Moon,
    calendar: Calendar,
    badge: Award,
    globe: Globe,
    speech: Users,
    question: Lightbulb,
    answer: Lightbulb,
    mail: Mail,
    camera: Camera,
    music: Music,
    film: Film,
    game: Gamepad2,
    shoe: ShoppingBag,
    jacket: Shirt,
    shirt: Shirt,
    glasses: Glasses,
    hand: Hand,
    plane: Plane,
    luggage: Luggage,
    hotel: Hotel,
    mountain: Mountain,
    heart: Heart,
    thermometer: Stethoscope,
    smile: Smile,
    shield: Shield,
    briefcase: Briefcase,
    gift: Gift,
    leaf: Leaf,
    bolt: Zap,
    recycle: Recycle,
    snow: Snowflake,
    landmark: Landmark,
    museum: Landmark,
    palette: Palette,
    chart: Target,
    trophy: Trophy,
    target: Target,
    compass: Compass,
    lightbulb: Lightbulb,
    handshake: Hand,
    cpu: Cpu,
    wrench: Wrench,
    scale: Scale,
    atom: Atom,
  };

  const resolvedIcon =
    iconMap[sceneKey] ||
    (sceneKey.startsWith('verb_') ? Zap : sceneKey.startsWith('adj_') ? Palette : BookOpen);
  const Icon = resolvedIcon;

  if (size === 'sm') {
    if (imageUrl) {
      return (
        <div className="w-11 h-11 rounded-xl overflow-hidden border border-amber-200 dark:border-amber-800/60 shrink-0">
          <SafeImage src={imageUrl} alt={label || sceneKey} className="w-full h-full object-cover" />
        </div>
      );
    }
    return (
      <div className="w-11 h-11 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800/60 flex items-center justify-center text-amber-700 dark:text-amber-400 shrink-0">
        <Icon className="w-5 h-5" />
      </div>
    );
  }

  const audioButton = onAudioClick ? (
    <button
      type="button"
      onClick={onAudioClick}
      aria-label={audioLabel}
      title={audioLabel}
      className="absolute bottom-3 right-3 z-10 w-11 h-11 rounded-full bg-slate-900/90 dark:bg-amber-500 text-white dark:text-slate-950 shadow-md flex items-center justify-center hover:scale-105 transition border border-white/20"
    >
      <Volume2 className="w-5 h-5" />
    </button>
  ) : null;

  if (imageUrl) {
    return (
      <div className="relative overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900">
        <div className="relative aspect-[16/9] max-h-72 w-full overflow-hidden">
          <SafeImage
            src={imageUrl}
            alt={label || 'Illustration pédagogique'}
            className="w-full h-full object-cover object-center"
          />
          {audioButton}
        </div>
        {label && (
          <div className="px-4 py-2 bg-white/95 dark:bg-slate-900/95 border-t border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-600 dark:text-slate-300 text-center">
            {label}
          </div>
        )}
      </div>
    );
  }

  const custom = CUSTOM_SCENES[sceneKey];
  const palette = PALETTES[hashSeed(sceneKey) % PALETTES.length];

  if (custom) {
    return (
      <div
        className={`relative overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-gradient-to-br ${custom.bg} p-5 flex flex-col items-center justify-center text-center`}
      >
        {custom.render()}
        {label && (
          <p className="mt-2 text-xs font-medium text-slate-700 dark:text-slate-300">{label}</p>
        )}
        {audioButton}
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-gradient-to-br ${palette.bg} p-6 flex flex-col items-center justify-center text-center`}
    >
      <div className={`w-20 h-20 rounded-2xl ${palette.chip} flex items-center justify-center shadow-sm`}>
        <Icon className="w-10 h-10" />
      </div>
      {label && (
        <p className="mt-3 text-xs font-medium text-slate-700 dark:text-slate-300">{label}</p>
      )}
      {audioButton}
    </div>
  );
};
