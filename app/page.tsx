"use client";

import { useMemo, useRef, useState } from "react";

import { toPng } from "html-to-image";

type Lang = "en" | "es";
type Mode = "normal" | "degen" | "speedrun";
type ModeStyle = {
  border: string;
  text: string;
  bg: string;
  glow: string;
};

type Trade = {
  coin: string;
  direction: string;
  leverage: string;
  tp: string;
  sl: string;
  phrase: string;
  excuse: string;
  confidence: number;
  painLevel: number;
  mode: Mode;
};

const coins = [
  "BTC", "ETH", "SOL", "XRP", "DOGE", "WIF", "PEPE", "BNB", "AVAX", "LINK",
  "SUI", "ARB", "OP", "HYPE", "TIA", "SEI", "INJ", "APT", "NEAR", "FET"
];

const directions = ["LONG", "SHORT"];

const modeOrder: Mode[] = ["normal", "degen", "speedrun"];

const modeVisuals: Record<
  Mode,
  {
    icon: string;
    level: string;
    description: Record<Lang, string>;
  }
> = {
  normal: {
    icon: "N",
    level: "x2-x10",
    description: {
      en: "Bad ideas, survivable damage.",
      es: "Malas ideas, daño sobrevivible.",
    },
  },
  degen: {
    icon: "D",
    level: "x10-x50",
    description: {
      en: "Higher leverage. Lower judgment.",
      es: "Más apalancamiento. Menos juicio.",
    },
  },
  speedrun: {
    icon: "L",
    level: "x50-max",
    description: {
      en: "Account deletion any% run.",
      es: "Speedrun any% de borrar cuenta.",
    },
  },
};

const config = {
  normal: {
    leverages: ["x2", "x3", "x5", "x10"],
    tps: ["+5%", "+10%", "+15%", "+25%"],
    sls: ["-3%", "-5%", "-8%", "-10%"],
  },
  degen: {
    leverages: ["x10", "x20", "x25", "x50"],
    tps: ["+25%", "+50%", "+100%", "Moon or McDonald's"],
    sls: ["-10%", "-20%", "No SL. Pray mode.", "Liquidation is the SL"],
  },
  speedrun: {
    leverages: ["x50", "x75", "x100", "max leverage"],
    tps: ["+100%", "+250%", "Retire or get liquidated"],
    sls: ["No SL", "Full liquidation speedrun", "Close app and hope"],
  },
};

const text = {
  en: {
    badge: "NOT FINANCIAL ADVICE",
    title: "Worst Trader Roulette",
    subtitle: "A parody trading roulette for degens who already ignored every reasonable warning.",
    spin: "SPIN",
    mainCta: "SPIN THE DEGEN WHEEL",
    cursed: "Your cursed trade",
    tp: "TP",
    sl: "SL",
    confidence: "Confidence",
    pain: "Pain level",
    mode: "Risk mode",
    normal: "NORMAL",
    degen: "DEGEN",
    speedrun: "LIQUIDATION",
    shareX: "Share on X",
    copy: "Copy",
    image: "Image",
    donate: "Donate",
    donations: "Crypto Donations",
    donationsText: "If this terrible roulette somehow makes you money, donations will appear here.",
    leaderboard: "Hall of Shame",
    leaderboardText: "Soon: users upload wins, losses, liquidations and screenshots of emotional damage.",
    live: "Live Degens",
    liveText: "Soon: public wallet tracking, PnL ranking, best degens and worst disasters.",
    roadmap: "Roadmap",
    disclaimer: "Parody game. Not financial advice. Leveraged trading can liquidate you. No crying in the casino.",
    copied: "Copied. Now go make terrible decisions.",
    comingSoon: "Coming soon",
    futureExcuse: "Future excuse",
    language: "Language",
    howItWorks: "How it works",
    how1: "Choose risk mode",
    how2: "Spin the wheel",
    how3: "Receive financial nonsense",
    how4: "Do whatever you want. It is your liquidation.",
    walletTitle: "Donation wallets",
    walletText: "SOL / ETH / XRP / USDT placeholders ready for later.",
    imageSoon: "Shareable image generator coming soon.",
    footer: "Built with no alpha, no edge and absolutely no shame.",
  },
  es: {
    badge: "NO ES CONSEJO FINANCIERO",
    title: "Worst Trader Roulette",
    subtitle: "Una ruleta trading parodia para degens que ya ignoraron cualquier aviso razonable.",
    spin: "GIRAR",
    mainCta: "GIRAR LA RULETA DEGEN",
    cursed: "Tu operación maldita",
    tp: "TP",
    sl: "SL",
    confidence: "Confianza",
    pain: "Nivel de dolor",
    mode: "Modo de riesgo",
    normal: "NORMAL",
    degen: "DEGEN",
    speedrun: "LIQUIDACIÓN",
    shareX: "Twittearlo",
    copy: "Copiar",
    image: "Imagen",
    donate: "Donar",
    donations: "Donaciones Crypto",
    donationsText: "Si esta ruleta horrible te hace ganar dinero de alguna forma, aquí irán las donaciones.",
    leaderboard: "Muro de la Vergüenza",
    leaderboardText: "Pronto: usuarios subiendo ganancias, pérdidas, liquidaciones y capturas de daño emocional.",
    live: "Degens en Directo",
    liveText: "Pronto: seguimiento de wallets públicas, ranking PnL, mejores degens y peores desastres.",
    roadmap: "Roadmap",
    disclaimer: "Juego parodia. No es consejo financiero. El apalancamiento te puede liquidar. Prohibido llorar en el casino.",
    copied: "Copiado. Ahora ve a tomar decisiones horribles.",
    comingSoon: "Próximamente",
    futureExcuse: "Excusa futura",
    language: "Idioma",
    howItWorks: "Cómo funciona",
    how1: "Elige modo de riesgo",
    how2: "Gira la ruleta",
    how3: "Recibe basura financiera",
    how4: "Haz lo que quieras. Es tu liquidación.",
    walletTitle: "Wallets de donación",
    walletText: "Preparado para meter SOL / ETH / XRP / USDT más adelante.",
    imageSoon: "Generador de imagen compartible próximamente.",
    footer: "Creado sin alpha, sin edge y absolutamente sin vergüenza.",
  },
};

const phrases = {
  en: [
    "No alpha. No edge. Just vibes.",
    "The worst trader alive has spoken.",
    "If it wins, skill. If it loses, manipulation.",
    "Your strategy was trash anyway.",
    "Casino is open. No crying allowed.",
    "You open positions faster than you open your mouth.",
    "Technical analysis said maybe. Gambling said yes.",
    "This is not a signal. It's a cry for help.",
    "Your stop loss left the chat.",
    "Risk management has been permanently disabled.",
    "The chart looked at you and chose violence.",
    "Congratulations, you have discovered random stupidity.",
  ],
  es: [
    "Sin alpha. Sin edge. Solo vibes.",
    "Ha hablado el peor trader vivo.",
    "Si gana, skill. Si pierde, manipulación.",
    "Tu estrategia ya era basura de todos modos.",
    "El casino está abierto. Prohibido llorar.",
    "Abres posiciones igual de rápido y eficaz que abres la boca.",
    "El análisis técnico dijo quizás. El ludópata dijo sí.",
    "Esto no es una señal. Es una petición de ayuda.",
    "Tu stop loss abandonó el chat.",
    "La gestión de riesgo ha sido desactivada permanentemente.",
    "El gráfico te miró y eligió violencia.",
    "Enhorabuena, has descubierto estupidez aleatoria.",
  ],
};

const excuses = {
  en: [
    "Market makers hunted me.",
    "Fake breakout. Obviously.",
    "My analysis was correct, timing was wrong.",
    "Whales manipulated the chart.",
    "I was early, not wrong.",
    "Liquidity grab. Classic.",
    "The candle was paid actor.",
    "I was front-run by destiny.",
  ],
  es: [
    "Me cazaron los market makers.",
    "Ruptura falsa. Obviamente.",
    "Mi análisis estaba bien, falló el timing.",
    "Las ballenas manipularon el gráfico.",
    "Estaba pronto, no equivocado.",
    "Barrida de liquidez. Clásico.",
    "La vela era un actor pagado.",
    "Me hizo front-run el destino.",
  ],
};

function randomItem<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function getModeStyles(selectedMode: Mode): ModeStyle {
  if (selectedMode === "normal") {
    return {
      border: "border-emerald-500",
      text: "text-emerald-300",
      bg: "from-emerald-600 to-emerald-900",
      glow: "shadow-emerald-900/40",
    };
  }

  if (selectedMode === "degen") {
    return {
      border: "border-orange-500",
      text: "text-orange-300",
      bg: "from-orange-600 to-red-800",
      glow: "shadow-orange-900/40",
    };
  }

  return {
    border: "border-red-500",
    text: "text-red-300",
    bg: "from-red-700 to-fuchsia-900",
    glow: "shadow-red-900/40",
  };
}

function getInitialLang(): Lang {
  if (typeof window === "undefined") return "en";

  const savedLang = localStorage.getItem("wtr-lang") as Lang | null;

  if (savedLang === "en" || savedLang === "es") {
    return savedLang;
  }

  return navigator.language.startsWith("es") ? "es" : "en";
}

export default function Home() {
  const [lang, setLang] = useState<Lang>(getInitialLang);
  const [mode, setMode] = useState<Mode>("degen");
  const [trade, setTrade] = useState<Trade | null>(null);
  const [copied, setCopied] = useState(false);
  const resultRef = useRef<HTMLDivElement | null>(null);

  function changeLang(newLang: Lang) {
    setLang(newLang);
    localStorage.setItem("wtr-lang", newLang);
  }

  const t = text[lang];

  const modeStyles = useMemo(() => getModeStyles(mode), [mode]);

  function modeLabel(selectedMode: Mode) {
    return t[selectedMode];
  }

  function spin() {
    const modeConfig = config[mode];

    setCopied(false);
    setTrade({
      coin: randomItem(coins),
      direction: randomItem(directions),
      leverage: randomItem(modeConfig.leverages),
      tp: randomItem(modeConfig.tps),
      sl: randomItem(modeConfig.sls),
      phrase: randomItem(phrases[lang]),
      excuse: randomItem(excuses[lang]),
      confidence: Math.floor(Math.random() * 100) + 1,
      painLevel: Math.floor(Math.random() * 100) + 1,
      mode,
    });
  }

  function tradeText() {
    if (!trade) return "";

    return `🎰 Worst Trader Roulette by @WorstTraderApp

${trade.direction} ${trade.coin} ${trade.leverage}

Mode: ${modeLabel(trade.mode)}
TP: ${trade.tp}
SL: ${trade.sl}
Confidence: ${trade.confidence}%
Pain level: ${trade.painLevel}%

"${trade.phrase}"

No alpha. No edge. Just vibes.

Try it: @WorstTraderApp`;

  }

  async function copyTrade() {
    await navigator.clipboard.writeText(tradeText());
    setCopied(true);
  }

  async function downloadImage() {
  if (!resultRef.current) return;

  try {
    const dataUrl = await toPng(resultRef.current, {
      cacheBust: true,
      pixelRatio: 2,
      backgroundColor: "#09090b",
      width: resultRef.current.offsetWidth,
      height: resultRef.current.offsetHeight,
    });

    const link = document.createElement("a");
    link.download = "worst-trader-roulette.png";
    link.href = dataUrl;
    link.click();
  } catch (error) {
    console.error("Error generating image:", error);
  }
}

  const tweetUrl = trade
    ? `https://twitter.com/intent/tweet?text=${encodeURIComponent(tradeText())}`
    : "#";

  return (
    <main className="min-h-screen bg-black text-white overflow-hidden">
      <div className="fixed inset-0 -z-10 bg-[radial-gradient(circle_at_top,rgba(239,68,68,0.22),transparent_35%),radial-gradient(circle_at_bottom_right,rgba(168,85,247,0.16),transparent_35%)]" />

      <section className="mx-auto max-w-6xl px-4 sm:px-6 py-5 sm:py-8">
        <header className="flex items-center justify-between gap-3 mb-8">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-2xl bg-red-600 flex items-center justify-center text-2xl shadow-lg shadow-red-900/40">
              🎰
            </div>
            <div>
              <p className="font-black leading-tight">Worst Trader</p>
              <p className="text-xs text-zinc-500 leading-tight">No alpha. No edge.</p>
            </div>
          </div>

          <div className="bg-zinc-950/90 border border-zinc-800 rounded-2xl p-1 flex gap-1 items-center">
            <button
              onClick={() => changeLang("en")}
              className={`px-3 py-2 rounded-xl font-black text-xs sm:text-sm ${
                lang === "en" ? "bg-white text-black" : "text-zinc-400 hover:bg-zinc-900"
              }`}
            >
              EN
            </button>

            <button
              onClick={() => changeLang("es")}
              className={`px-3 py-2 rounded-xl font-black text-xs sm:text-sm ${
                lang === "es" ? "bg-white text-black" : "text-zinc-400 hover:bg-zinc-900"
              }`}
            >
              ES
            </button>
          </div>
        </header>

        <section className="text-center pt-4 sm:pt-8">
          <p className="inline-flex items-center rounded-full border border-red-900 bg-red-950/40 px-4 py-2 text-red-400 font-black tracking-widest text-xs sm:text-sm mb-5">
            {t.badge}
          </p>

          <h1 className="text-4xl sm:text-6xl md:text-7xl font-black tracking-tight mb-5">
            {t.title}
          </h1>

          <p className="text-zinc-400 max-w-2xl mx-auto mb-8 text-base sm:text-lg">
            {t.subtitle}
          </p>

          <div className="mx-auto max-w-4xl bg-zinc-950/90 border border-zinc-800 rounded-3xl p-3 flex flex-col lg:flex-row gap-3 items-stretch justify-center mb-6">
            <div
              className="grid w-full grid-cols-1 sm:grid-cols-3 gap-2"
              role="radiogroup"
              aria-label={t.mode}
            >
              {modeOrder.map((modeOption) => {
                const optionStyles = getModeStyles(modeOption);
                const selected = mode === modeOption;
                const visual = modeVisuals[modeOption];

                return (
                  <button
                    key={modeOption}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setMode(modeOption)}
                    className={`group relative min-h-32 overflow-hidden rounded-2xl border p-4 text-left shadow-xl transition duration-300 ease-out hover:-translate-y-1 active:scale-[0.98] ${
                      selected
                        ? `${optionStyles.border} bg-zinc-900 ${optionStyles.glow} scale-[1.02]`
                        : "border-zinc-800 bg-black/80 hover:border-zinc-600"
                    }`}
                  >
                    <span
                      className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${optionStyles.bg} transition-opacity duration-300 ${
                        selected ? "opacity-100" : "opacity-40"
                      }`}
                    />
                    <span
                      className={`absolute -right-7 -top-7 h-24 w-24 rounded-full bg-gradient-to-br ${optionStyles.bg} blur-2xl transition duration-500 ${
                        selected ? "opacity-60 scale-125" : "opacity-20 group-hover:opacity-40"
                      }`}
                    />
                    <span className="relative flex items-start justify-between gap-3">
                      <span>
                        <span className={`block text-xs font-black tracking-widest ${optionStyles.text}`}>
                          {visual.level}
                        </span>
                        <span className="mt-2 block text-lg font-black text-white">
                          {modeLabel(modeOption)}
                        </span>
                      </span>
                      <span
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border font-black transition ${
                          selected
                            ? `${optionStyles.border} ${optionStyles.text} bg-white/10`
                            : "border-zinc-800 text-zinc-500 bg-zinc-950"
                        }`}
                      >
                        {visual.icon}
                      </span>
                    </span>
                    <span className="relative mt-4 block text-sm leading-snug text-zinc-400">
                      {visual.description[lang]}
                    </span>
                    <span
                      className={`relative mt-4 block h-1.5 overflow-hidden rounded-full bg-zinc-900 ${
                        selected ? "opacity-100" : "opacity-50"
                      }`}
                    >
                      <span
                        className={`block h-full rounded-full bg-gradient-to-r ${optionStyles.bg} transition-all duration-500 ${
                          selected ? "w-full" : "w-1/3 group-hover:w-2/3"
                        }`}
                      />
                    </span>
                  </button>
                );
              })}
            </div>

            <button
              onClick={spin}
              className={`w-full lg:w-64 text-white font-black text-lg sm:text-xl px-8 py-4 rounded-2xl shadow-2xl ${modeStyles.glow} transition active:scale-95 bg-gradient-to-r border ${modeStyles.bg} ${modeStyles.border}`}
            >
              {t.mainCta}
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 max-w-2xl mx-auto text-xs sm:text-sm text-zinc-500">
            <p className="rounded-xl border border-zinc-900 bg-zinc-950/70 p-3">{t.how1}</p>
            <p className="rounded-xl border border-zinc-900 bg-zinc-950/70 p-3">{t.how2}</p>
            <p className="rounded-xl border border-zinc-900 bg-zinc-950/70 p-3">{t.how3}</p>
            <p className="rounded-xl border border-zinc-900 bg-zinc-950/70 p-3">{t.how4}</p>
          </div>
        </section>

        {trade && (
  <section className="mt-10 max-w-2xl mx-auto">
    <div
      ref={resultRef}
      className={`w-full border ${modeStyles.border} rounded-3xl p-5 sm:p-8 bg-zinc-950 shadow-2xl ${modeStyles.glow} overflow-hidden`}
    >
      <p className="text-zinc-400 text-center mb-3 text-sm sm:text-base">{t.cursed}</p>

      <h2 className="text-4xl sm:text-6xl text-center font-black mb-2">
        {trade.direction}
      </h2>

      <h3 className="text-5xl sm:text-7xl text-center font-black mb-8 bg-gradient-to-r from-white to-zinc-500 bg-clip-text text-transparent">
        {trade.coin} {trade.leverage}
      </h3>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 text-sm sm:text-lg">
        <div className="bg-black rounded-2xl p-4 border border-zinc-800">
          <p className="text-zinc-500 text-xs mb-1">{t.mode}</p>
          <b className={modeStyles.text}>{modeLabel(trade.mode)}</b>
        </div>

        <div className="bg-black rounded-2xl p-4 border border-zinc-800">
          <p className="text-zinc-500 text-xs mb-1">{t.tp}</p>
          <b>{trade.tp}</b>
        </div>

        <div className="bg-black rounded-2xl p-4 border border-zinc-800">
          <p className="text-zinc-500 text-xs mb-1">{t.sl}</p>
          <b>{trade.sl}</b>
        </div>

        <div className="bg-black rounded-2xl p-4 border border-zinc-800">
          <p className="text-zinc-500 text-xs mb-1">{t.confidence}</p>
          <b>{trade.confidence}%</b>
        </div>

        <div className="bg-black rounded-2xl p-4 border border-zinc-800 col-span-2">
          <p className="text-zinc-500 text-xs mb-1">{t.pain}</p>
          <div className="h-3 bg-zinc-900 rounded-full overflow-hidden">
            <div
              className={`h-full bg-gradient-to-r ${modeStyles.bg}`}
              style={{ width: `${trade.painLevel}%` }}
            />
          </div>
          <p className="text-right text-xs text-zinc-500 mt-1">{trade.painLevel}%</p>
        </div>
      </div>

      <p className="mt-8 italic text-zinc-300 text-center text-base sm:text-lg">
        “{trade.phrase}”
      </p>

      <p className="mt-3 text-red-400 text-center text-xs sm:text-sm">
        {t.futureExcuse}: {trade.excuse}
      </p>

      <p className="mt-8 text-center text-xs text-zinc-600">
        @WorstTraderApp · No alpha. No edge. Just vibes.
      </p>
    </div>

    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5">
      <a
        href={tweetUrl}
        target="_blank"
        className="bg-white text-black font-black px-4 py-3 rounded-xl hover:bg-zinc-200 text-center"
      >
        {t.shareX}
      </a>

      <button
        onClick={copyTrade}
        className="bg-zinc-800 text-white font-black px-4 py-3 rounded-xl hover:bg-zinc-700"
      >
        {t.copy}
      </button>

      <button
        onClick={downloadImage}
        className="bg-zinc-800 text-white font-black px-4 py-3 rounded-xl hover:bg-zinc-700"
      >
        {t.image}
      </button>

      <button
        disabled
        className="bg-zinc-900 text-zinc-500 font-black px-4 py-3 rounded-xl border border-zinc-800 cursor-not-allowed"
      >
        {t.donate}
      </button>
    </div>

    {copied && (
      <p className="text-center text-green-400 mt-4 text-sm">
        {t.copied}
      </p>
    )}
  </section>
)}

        <section className="grid md:grid-cols-3 gap-4 mt-12">
          <InfoCard title={t.donations} text={t.donationsText} button={t.comingSoon} />
          <InfoCard title={t.leaderboard} text={t.leaderboardText} button={t.comingSoon} />
          <InfoCard title={t.live} text={t.liveText} button={t.comingSoon} />
        </section>

        <section className="mt-12 border border-zinc-800 rounded-3xl p-5 sm:p-6 bg-zinc-950/90">
          <h3 className="font-black text-2xl mb-4">{t.roadmap}</h3>

          <div className="grid sm:grid-cols-2 gap-3 text-zinc-400 text-sm sm:text-base">
            <p>✅ Random perps roulette</p>
            <p>✅ Mobile-first layout</p>
            <p>✅ English / Spanish selector</p>
            <p>✅ Browser language detection</p>
            <p>✅ Share on X</p>
            <p>✅ Risk modes</p>
            <p>🔜 Generate shareable result image</p>
            <p>🔜 Crypto donation wallets</p>
            <p>🔜 Hall of Shame screenshot uploads</p>
            <p>🔜 Public wallet leaderboard</p>
          </div>
        </section>

        <footer className="py-10 text-center">
          <p className="text-xs text-zinc-600 mb-3">{t.disclaimer}</p>
          <p className="text-xs text-zinc-700">{t.footer}</p>
        </footer>
      </section>
    </main>
  );
}

function InfoCard({ title, text, button }: { title: string; text: string; button: string }) {
  return (
    <div className="border border-zinc-800 rounded-2xl p-5 bg-zinc-950/90 hover:border-zinc-700 transition">
      <h3 className="font-black text-xl mb-2">{title}</h3>
      <p className="text-zinc-400 text-sm mb-4">{text}</p>
      <button disabled className="text-zinc-500 border border-zinc-800 rounded-xl px-4 py-2 cursor-not-allowed">
        {button}
      </button>
    </div>
  );
}
