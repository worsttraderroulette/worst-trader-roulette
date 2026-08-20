"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";

import { toBlob, toPng } from "html-to-image";
import { QRCodeSVG } from "qrcode.react";
import {
  getLeveragesForAsset,
  hyperliquidAssets,
  marketAssets,
  sectorNotes,
  tradeTargets,
  type Lang,
  type MarketSector,
  type Mode,
} from "./market-data";

type ModeStyle = {
  border: string;
  text: string;
  bg: string;
  glow: string;
};

type Trade = {
  coin: string;
  assetName: string;
  sector: MarketSector;
  direction: string;
  hyperliquid: boolean;
  inversed: boolean;
  leverage: string;
  maxLeverage: number;
  marketNote: string;
  tp: string;
  sl: string;
  phrase: string;
  excuse: string;
  confidence: number;
  painLevel: number;
  mode: Mode;
};

type CounterState = {
  date: string;
  spinsToday: number;
  totalTrades: number;
};

type DonationNetwork = "solana" | "evm";
type ShameResult = "WIN" | "LOSS" | "LIQUIDATED";
type ShameFilter = "all" | "winners" | "losers" | "liquidated";
type ShameEntry = {
  id: string;
  username: string;
  coin: string;
  direction: string;
  leverage: string;
  result: ShameResult;
  pnl: string;
  hasScreenshot: boolean;
  votes: number;
};
type LiveDegenEntry = {
  id: string;
  name: string;
  wallet: string;
  pnl: string;
  liquidations: number;
  favoriteLeverage: string;
};
type LiveStat = {
  labelKey: "biggestWinner" | "biggestLoser" | "mostLiquidated" | "mostDegenLeverage";
  name: string;
  value: string;
};

const counterKey = "wtr-counters";
const liveDegensKey = "wtr-live-degens";
const emptySubscribe = () => () => undefined;

const donationAddresses: Record<DonationNetwork, string> = {
  solana: "FwytzgRwq8P1UgUkX6PLYaH4XjNVdqMcdWHCUj5p552k",
  evm: "0x8fD4AA2C2FE75b10180BB9cD79680B62a9F0Bef3",
};

const directions = ["LONG", "SHORT"];

const modeOrder: Mode[] = ["normal", "degen", "speedrun"];
const languages: { code: Lang; label: string }[] = [
  { code: "en", label: "EN" },
  { code: "es", label: "ES" },
  { code: "pt", label: "PT" },
  { code: "fr", label: "FR" },
];
const shameFilters: ShameFilter[] = ["all", "winners", "losers", "liquidated"];

const liveDegenMockEntries: LiveDegenEntry[] = [
  {
    id: "mock-wallet-1",
    name: "LiquidationLarry",
    wallet: "0xA19f8b2C4d5E6F77889900112233445566778890",
    pnl: "+$12,450.80",
    liquidations: 2,
    favoriteLeverage: "x25",
  },
  {
    id: "mock-wallet-2",
    name: "StopLossTourist",
    wallet: "0xBEEf00000000000000000000000000000000C0DE",
    pnl: "-$8,904.12",
    liquidations: 9,
    favoriteLeverage: "x20",
  },
  {
    id: "mock-wallet-3",
    name: "FundingRateEnjoyer",
    wallet: "0xCaFe111122223333444455556666777788889999",
    pnl: "+$3,210.00",
    liquidations: 1,
    favoriteLeverage: "x10",
  },
  {
    id: "mock-wallet-4",
    name: "MaxLevMiguel",
    wallet: "0xDEAD999988887777666655554444333322221111",
    pnl: "-$21,069.69",
    liquidations: 14,
    favoriteLeverage: "x40",
  },
  {
    id: "mock-wallet-5",
    name: "InverseIntern",
    wallet: "0xFACE1234567890abcdef1234567890ABCDEF1234",
    pnl: "+$777.77",
    liquidations: 0,
    favoriteLeverage: "x5",
  },
];

const liveStats: LiveStat[] = [
  {
    labelKey: "biggestWinner",
    name: "LiquidationLarry",
    value: "+$12,450.80",
  },
  {
    labelKey: "biggestLoser",
    name: "MaxLevMiguel",
    value: "-$21,069.69",
  },
  {
    labelKey: "mostLiquidated",
    name: "MaxLevMiguel",
    value: "14",
  },
  {
    labelKey: "mostDegenLeverage",
    name: "MaxLevMiguel",
    value: "x40",
  },
];

const shameEntries: ShameEntry[] = [
  {
    id: "liquidated-sol-100x",
    username: "@CandleVictim",
    coin: "SOL",
    direction: "LONG",
    leverage: "x100",
    result: "LIQUIDATED",
    pnl: "-$4,206.90",
    hasScreenshot: true,
    votes: 420,
  },
  {
    id: "winner-pepe-25x",
    username: "@AccidentalAlpha",
    coin: "PEPE",
    direction: "LONG",
    leverage: "x25",
    result: "WIN",
    pnl: "+$911.00",
    hasScreenshot: true,
    votes: 88,
  },
  {
    id: "loss-btc-20x",
    username: "@SupportIsFake",
    coin: "BTC",
    direction: "SHORT",
    leverage: "x20",
    result: "LOSS",
    pnl: "-$666.00",
    hasScreenshot: false,
    votes: 132,
  },
  {
    id: "liquidated-wif-50x",
    username: "@NoStopLossDad",
    coin: "WIF",
    direction: "SHORT",
    leverage: "x50",
    result: "LIQUIDATED",
    pnl: "-$2,001.00",
    hasScreenshot: true,
    votes: 305,
  },
  {
    id: "liquidated-eth-max",
    username: "@OneMoreEntry",
    coin: "ETH",
    direction: "LONG",
    leverage: "max",
    result: "LIQUIDATED",
    pnl: "-$7,777.77",
    hasScreenshot: false,
    votes: 512,
  },
  {
    id: "loss-doge-10x",
    username: "@ChartEnjoyer",
    coin: "DOGE",
    direction: "LONG",
    leverage: "x10",
    result: "LOSS",
    pnl: "-$123.45",
    hasScreenshot: true,
    votes: 57,
  },
];

const modeVisuals: Record<
  Mode,
  {
    icon: string;
    level: Record<Lang, string>;
    description: Record<Lang, string>;
  }
> = {
  normal: {
    icon: "N",
    level: { en: "x2-x10", es: "x2-x10", pt: "x2-x10", fr: "x2-x10" },
    description: {
      en: "Bad ideas, survivable damage.",
      es: "Malas ideas, daño sobrevivible.",
      pt: "Más ideias, dano sobrevivível.",
      fr: "Mauvaises idées, dégâts survivables.",
    },
  },
  degen: {
    icon: "D",
    level: { en: "x5-x25", es: "x5-x25", pt: "x5-x25", fr: "x5-x25" },
    description: {
      en: "Aggressive, but capped to the asset.",
      es: "Agresivo, pero limitado al activo.",
      pt: "Agressivo, mas limitado ao ativo.",
      fr: "Agressif, mais plafonné selon l’actif.",
    },
  },
  speedrun: {
    icon: "L",
    level: {
      en: "ASSET MAX",
      es: "MÁX. ACTIVO",
      pt: "MÁX. ATIVO",
      fr: "MAX ACTIF",
    },
    description: {
      en: "Account deletion any% run.",
      es: "Speedrun any% de borrar cuenta.",
      pt: "Speedrun any% para apagar a conta.",
      fr: "Speedrun any% pour effacer le compte.",
    },
  },
};

const text = {
  en: {
    badge: "NOT FINANCIAL ADVICE",
    title: "Worst Trader Roulette",
    subtitle: "A parody trade generator with asset-aware leverage, coherent market context and absolutely no edge.",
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
    copyImage: "Copy image",
    donate: "Donate",
    copiedImage: "Image copied. Paste it into X like a tiny disaster poster.",
    donations: "Crypto Donations",
    donationsText:
      "If this roulette somehow makes you money, consider feeding the worst trader alive.",
    donationsOptional: "Totally optional. Only for suspiciously profitable bad decisions.",
    solanaHelper: "Send SOL or Solana SPL tokens only.",
    evmHelper: "Same address for ETH, Base, Arbitrum and Polygon.",
    copyAddress: "Copy full address",
    addressCopied: "Address copied.",
    networkWarning: "Only send assets on the correct network.",
    leaderboard: "Hall of Shame",
    leaderboardText: "Mock entries for now. Real emotional damage database later.",
    hallEyebrow: "Community disasters",
    hallSubtitle: "Wins, losses and liquidations from traders brave enough to admit the roulette was involved.",
    all: "All",
    winners: "Winners",
    losers: "Losers",
    liquidated: "Liquidated",
    win: "WIN",
    loss: "LOSS",
    liquidatedResult: "LIQUIDATED",
    pnl: "PnL",
    screenshot: "Screenshot",
    screenshotPlaceholder: "Screenshot placeholder",
    noScreenshot: "No screenshot. Very convenient.",
    upvote: "Upvote",
    voted: "Voted",
    votes: "votes",
    topLiquidations: "Top liquidations this week",
    submitScreenshot: "Submit screenshot",
    submitSoonTitle: "Screenshot uploads coming soon",
    submitSoonText: "For now this is frontend-only. The shame database is still charging its emotional batteries.",
    close: "Close",
    live: "Live Degens",
    liveText: "Frontend-only preview of public wallet tracking, PnL ranking and disasters.",
    liveEyebrow: "Hyperliquid leaderboard",
    liveNote: "Hyperliquid public wallet tracking coming soon.",
    liveLocalOnly: "Prototype only. Submitted wallets stay in this browser.",
    walletInvalid: "Enter a valid public 0x wallet address (42 characters).",
    displayName: "Display name",
    walletAddress: "Wallet address",
    submitWallet: "Submit your public wallet",
    walletSaved: "Wallet saved locally. Fame pending, risk eternal.",
    biggestWinner: "Biggest winner",
    biggestLoser: "Biggest loser",
    mostLiquidated: "Most liquidated",
    mostDegenLeverage: "Most degen leverage",
    rank: "Rank",
    name: "Name",
    wallet: "Wallet",
    liquidations: "Liquidations",
    favoriteLeverage: "Favorite leverage",
    roadmap: "Roadmap",
    roadmapCore: "Roulette + share tools",
    roadmapDonations: "Donations + QR",
    roadmapHall: "Hall of Shame prototype",
    roadmapLive: "Live Degens prototype",
    roadmapHyperliquid: "Real Hyperliquid tracking",
    roadmapScreenshots: "Screenshot uploads",
    disclaimer: "Parody game. Not financial advice. Leveraged trading can liquidate you. No crying in the casino.",
    copied: "Copied. Now go make terrible decisions.",
    inverseMode: "Inverse Guru Mode",
    trustWorstTrader: "Trust the worst trader",
    inverseWorstTrader: "Inverse the worst trader",
    worstTraderPick: "Worst Trader Pick",
    inversePick: "Inverse Pick",
    inverseChaos: "Nobody knows which one will lose faster.",
    inversed: "INVERSED",
    original: "ORIGINAL",
    comingSoon: "Coming soon",
    futureExcuse: "Future excuse",
    language: "Language",
    howItWorks: "How it works",
    how1: "Choose risk mode",
    how2: "Spin the wheel",
    how3: "Receive financial nonsense",
    how4: "Do whatever you want. It is your liquidation.",
    hyperliquidOnly: "Hyperliquid perps only",
    hyperliquidOnlyHelp: "On: only verified, active symbols from Hyperliquid’s main perp DEX.",
    allMarketsHelp: "Off: the full curated crypto symbol pool, including non-Hyperliquid assets.",
    marketDesk: "What is inside the wheel",
    marketEyebrow: "Market desk",
    marketDeskText: "Symbols are grouped by market narrative, and leverage is capped per asset instead of being invented after the spin.",
    verifiedMarkets: "Verified HL perps",
    allSymbols: "Total symbols",
    symbolsInPool: "symbols in pool",
    leverageEngine: "Asset-capped leverage",
    assetMaxShort: "x2 → asset max",
    venue: "Market universe",
    hyperliquidPerp: "Hyperliquid perp",
    multiMarketSymbol: "All-markets symbol",
    marketContext: "Why this asset matters",
    verifiedMax: "Verified max",
    parodyCap: "Roulette cap",
    dataNote: "Hyperliquid availability and maximum leverage were checked against the public main-DEX metadata endpoint.",
    walletTitle: "Donation wallets",
    walletText: "SOL / ETH / XRP / USDT placeholders ready for later.",
    imageSoon: "Shareable image generator coming soon.",
    footer: "Built with no alpha, no edge and absolutely no shame.",
    footerX: "X / Twitter",
    footerHall: "Hall of Shame",
    footerDonations: "Donations",
    spinsToday: "Spins today",
    totalTrades: "Trades generated",
  },
  es: {
    badge: "NO ES CONSEJO FINANCIERO",
    title: "Worst Trader Roulette",
    subtitle: "Un generador paródico de trades con apalancamiento por activo, contexto coherente y cero edge.",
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
    shareX: "Compartir en X",
    copy: "Copiar",
    image: "Imagen",
    copyImage: "Copiar imagen",
    donate: "Donar",
    copiedImage: "Imagen copiada. Pégala en X como póster de desastre.",
    donations: "Donaciones en cripto",
    donationsText:
      "Si esta ruleta te hace ganar dinero de alguna forma, considera alimentar al peor trader vivo.",
    donationsOptional: "Totalmente opcional. Solo para malas decisiones sospechosamente rentables.",
    solanaHelper: "Envía solo SOL o tokens SPL de Solana.",
    evmHelper: "Misma dirección para ETH, Base, Arbitrum y Polygon.",
    copyAddress: "Copiar dirección completa",
    addressCopied: "Dirección copiada.",
    networkWarning: "Envía activos solo en la red correcta.",
    leaderboard: "Muro de la Vergüenza",
    leaderboardText: "Entradas de ejemplo por ahora. La base de datos del daño emocional vendrá después.",
    hallEyebrow: "Desastres de la comunidad",
    hallSubtitle: "Ganancias, pérdidas y liquidaciones de traders lo bastante valientes para culpar a la ruleta.",
    all: "Todos",
    winners: "Ganadores",
    losers: "Perdedores",
    liquidated: "Liquidados",
    win: "WIN",
    loss: "LOSS",
    liquidatedResult: "LIQUIDADO",
    pnl: "PnL",
    screenshot: "Captura",
    screenshotPlaceholder: "Vista previa de captura",
    noScreenshot: "Sin captura. Muy conveniente.",
    upvote: "Votar",
    voted: "Votado",
    votes: "votos",
    topLiquidations: "Top liquidaciones de la semana",
    submitScreenshot: "Subir captura",
    submitSoonTitle: "Subida de capturas próximamente",
    submitSoonText: "Por ahora esto es solo frontend. La base de datos de la vergüenza sigue cargando baterías emocionales.",
    close: "Cerrar",
    live: "Degens en Directo",
    liveText: "Vista previa local del seguimiento de wallets públicas, la clasificación por PnL y sus desastres.",
    liveEyebrow: "Clasificación de Hyperliquid",
    liveNote: "El seguimiento real de wallets públicas de Hyperliquid llegará pronto.",
    liveLocalOnly: "Solo prototipo. Las wallets enviadas se quedan en este navegador.",
    walletInvalid: "Introduce una wallet pública 0x válida (42 caracteres).",
    displayName: "Nombre visible",
    walletAddress: "Dirección de wallet",
    submitWallet: "Enviar wallet pública",
    walletSaved: "Wallet guardada localmente. La fama pendiente, el riesgo eterno.",
    biggestWinner: "Mayor ganador",
    biggestLoser: "Mayor perdedor",
    mostLiquidated: "Más liquidado",
    mostDegenLeverage: "Mayor apalancamiento degen",
    rank: "Puesto",
    name: "Nombre",
    wallet: "Wallet",
    liquidations: "Liquidaciones",
    favoriteLeverage: "Apalancamiento favorito",
    roadmap: "Hoja de ruta",
    roadmapCore: "Ruleta + herramientas para compartir",
    roadmapDonations: "Donaciones + QR",
    roadmapHall: "Prototipo del Muro de la Vergüenza",
    roadmapLive: "Prototipo de Degens en Directo",
    roadmapHyperliquid: "Tracking real de Hyperliquid",
    roadmapScreenshots: "Subida de capturas",
    disclaimer: "Juego parodia. No es consejo financiero. El apalancamiento te puede liquidar. Prohibido llorar en el casino.",
    copied: "Copiado. Ahora ve a tomar decisiones horribles.",
    inverseMode: "Modo Gurú Inverso",
    trustWorstTrader: "Confiar en el peor trader",
    inverseWorstTrader: "Invertir al peor trader",
    worstTraderPick: "Operación del Peor Trader",
    inversePick: "Operación Inversa",
    inverseChaos: "Nadie sabe cuál perderá más rápido.",
    inversed: "INVERTIDO",
    original: "ORIGINAL",
    comingSoon: "Próximamente",
    futureExcuse: "Excusa futura",
    language: "Idioma",
    howItWorks: "Cómo funciona",
    how1: "Elige modo de riesgo",
    how2: "Gira la ruleta",
    how3: "Recibe basura financiera",
    how4: "Haz lo que quieras. Es tu liquidación.",
    hyperliquidOnly: "Solo perps de Hyperliquid",
    hyperliquidOnlyHelp: "Activado: solo símbolos activos y verificados del DEX principal de perps de Hyperliquid.",
    allMarketsHelp: "Desactivado: todo el pool crypto seleccionado, incluidos activos fuera de Hyperliquid.",
    marketDesk: "Qué hay dentro de la ruleta",
    marketEyebrow: "Mesa de mercados",
    marketDeskText: "Los símbolos se agrupan por narrativa y el apalancamiento se limita por activo en vez de inventarse después del giro.",
    verifiedMarkets: "Perps HL verificados",
    allSymbols: "Símbolos totales",
    symbolsInPool: "símbolos en el pool",
    leverageEngine: "Apalancamiento limitado por activo",
    assetMaxShort: "x2 → máximo del activo",
    venue: "Universo de mercado",
    hyperliquidPerp: "Perp de Hyperliquid",
    multiMarketSymbol: "Símbolo de todos los mercados",
    marketContext: "Por qué importa este activo",
    verifiedMax: "Máximo verificado",
    parodyCap: "Límite de la ruleta",
    dataNote: "La disponibilidad y el apalancamiento máximo de Hyperliquid se comprobaron contra los metadatos públicos de su DEX principal.",
    walletTitle: "Wallets de donación",
    walletText: "Preparado para meter SOL / ETH / XRP / USDT más adelante.",
    imageSoon: "Generador de imagen compartible próximamente.",
    footer: "Creado sin alpha, sin edge y absolutamente sin vergüenza.",
    footerX: "X / Twitter",
    footerHall: "Muro de la Vergüenza",
    footerDonations: "Donaciones",
    spinsToday: "Giros hoy",
    totalTrades: "Trades generados",
  },
  pt: {
    badge: "NÃO É CONSELHO FINANCEIRO",
    title: "Worst Trader Roulette",
    subtitle: "Um gerador paródico de trades com alavancagem por ativo, contexto coerente e zero edge.",
    spin: "GIRAR",
    mainCta: "GIRAR A ROLETA DEGEN",
    cursed: "Sua operação amaldiçoada",
    tp: "TP",
    sl: "SL",
    confidence: "Confiança",
    pain: "Nível de dor",
    mode: "Modo de risco",
    normal: "NORMAL",
    degen: "DEGEN",
    speedrun: "LIQUIDAÇÃO",
    shareX: "Compartilhar no X",
    copy: "Copiar",
    image: "Imagem",
    copyImage: "Copiar imagem",
    donate: "Doar",
    copiedImage: "Imagem copiada. Cole no X como um pôster de desastre.",
    donations: "Doações Crypto",
    donationsText:
      "Se esta roleta te fizer ganhar dinheiro de alguma forma, considere alimentar o pior trader vivo.",
    donationsOptional: "Totalmente opcional. Só para decisões ruins suspeitamente lucrativas.",
    solanaHelper: "Envie apenas SOL ou tokens SPL da Solana.",
    evmHelper: "Mesmo endereço para ETH, Base, Arbitrum e Polygon.",
    copyAddress: "Copiar endereço completo",
    addressCopied: "Endereço copiado.",
    networkWarning: "Envie ativos somente na rede correta.",
    leaderboard: "Hall da Vergonha",
    leaderboardText: "Entradas mock por enquanto. O banco de dano emocional vem depois.",
    hallEyebrow: "Desastres da comunidade",
    hallSubtitle: "Ganhos, perdas e liquidações de traders corajosos o bastante para culpar a roleta.",
    all: "Todos",
    winners: "Vencedores",
    losers: "Perdedores",
    liquidated: "Liquidados",
    win: "WIN",
    loss: "LOSS",
    liquidatedResult: "LIQUIDADO",
    pnl: "PnL",
    screenshot: "Captura",
    screenshotPlaceholder: "Placeholder de captura",
    noScreenshot: "Sem captura. Bem conveniente.",
    upvote: "Votar",
    voted: "Votado",
    votes: "votos",
    topLiquidations: "Top liquidações da semana",
    submitScreenshot: "Enviar captura",
    submitSoonTitle: "Uploads de capturas em breve",
    submitSoonText: "Por enquanto é tudo frontend. O banco da vergonha ainda está carregando as baterias emocionais.",
    close: "Fechar",
    live: "Degens ao Vivo",
    liveText: "Prévia local de wallets públicas, classificação por PnL e desastres.",
    liveEyebrow: "Leaderboard Hyperliquid",
    liveNote: "Tracking de wallets públicas da Hyperliquid em breve.",
    liveLocalOnly: "Protótipo apenas. As wallets enviadas ficam neste navegador.",
    walletInvalid: "Insira uma wallet pública 0x válida (42 caracteres).",
    displayName: "Nome público",
    walletAddress: "Endereço da wallet",
    submitWallet: "Enviar wallet pública",
    walletSaved: "Wallet salva localmente. Fama pendente, risco eterno.",
    biggestWinner: "Maior vencedor",
    biggestLoser: "Maior perdedor",
    mostLiquidated: "Mais liquidado",
    mostDegenLeverage: "Maior alavancagem degen",
    rank: "Posição",
    name: "Nome",
    wallet: "Wallet",
    liquidations: "Liquidações",
    favoriteLeverage: "Alavancagem favorita",
    roadmap: "Roadmap",
    roadmapCore: "Roleta + ferramentas de compartilhamento",
    roadmapDonations: "Doações + QR",
    roadmapHall: "Protótipo do Hall da Vergonha",
    roadmapLive: "Protótipo de Degens ao Vivo",
    roadmapHyperliquid: "Tracking real da Hyperliquid",
    roadmapScreenshots: "Uploads de capturas",
    disclaimer: "Jogo paródico. Não é conselho financeiro. Alavancagem pode te liquidar. Sem choro no cassino.",
    copied: "Copiado. Agora vá tomar decisões horríveis.",
    inverseMode: "Modo Guru Inverso",
    trustWorstTrader: "Confiar no pior trader",
    inverseWorstTrader: "Inverter o pior trader",
    worstTraderPick: "Pick do Pior Trader",
    inversePick: "Pick Inverso",
    inverseChaos: "Ninguém sabe qual vai perder mais rápido.",
    inversed: "INVERTIDO",
    original: "ORIGINAL",
    comingSoon: "Em breve",
    futureExcuse: "Desculpa futura",
    language: "Idioma",
    howItWorks: "Como funciona",
    how1: "Escolha o risco",
    how2: "Gire a roleta",
    how3: "Receba absurdo financeiro",
    how4: "Faça o que quiser. A liquidação é sua.",
    hyperliquidOnly: "Só perps da Hyperliquid",
    hyperliquidOnlyHelp: "Ativado: apenas símbolos ativos e verificados do DEX principal de perps da Hyperliquid.",
    allMarketsHelp: "Desativado: todo o pool cripto selecionado, incluindo ativos fora da Hyperliquid.",
    marketDesk: "O que existe dentro da roleta",
    marketEyebrow: "Mesa de mercados",
    marketDeskText: "Os símbolos são agrupados por narrativa e a alavancagem é limitada por ativo em vez de inventada depois do giro.",
    verifiedMarkets: "Perps HL verificados",
    allSymbols: "Símbolos totais",
    symbolsInPool: "símbolos no pool",
    leverageEngine: "Alavancagem limitada por ativo",
    assetMaxShort: "x2 → máximo do ativo",
    venue: "Universo de mercado",
    hyperliquidPerp: "Perp da Hyperliquid",
    multiMarketSymbol: "Símbolo de todos os mercados",
    marketContext: "Por que este ativo importa",
    verifiedMax: "Máximo verificado",
    parodyCap: "Limite da roleta",
    dataNote: "A disponibilidade e a alavancagem máxima da Hyperliquid foram conferidas nos metadados públicos do DEX principal.",
    walletTitle: "Wallets de doação",
    walletText: "SOL / ETH / XRP / USDT preparados para depois.",
    imageSoon: "Gerador de imagem compartilhável em breve.",
    footer: "Criado sem alpha, sem edge e sem vergonha nenhuma.",
    footerX: "X / Twitter",
    footerHall: "Hall da Vergonha",
    footerDonations: "Doações",
    spinsToday: "Giros hoje",
    totalTrades: "Trades gerados",
  },
  fr: {
    badge: "PAS UN CONSEIL FINANCIER",
    title: "Worst Trader Roulette",
    subtitle: "Un générateur parodique de trades avec levier par actif, contexte cohérent et zéro edge.",
    spin: "TOURNER",
    mainCta: "LANCER LA ROULETTE DEGEN",
    cursed: "Ton trade maudit",
    tp: "TP",
    sl: "SL",
    confidence: "Confiance",
    pain: "Niveau de douleur",
    mode: "Mode de risque",
    normal: "NORMAL",
    degen: "DEGEN",
    speedrun: "LIQUIDATION",
    shareX: "Partager sur X",
    copy: "Copier",
    image: "Image",
    copyImage: "Copier l’image",
    donate: "Donner",
    copiedImage: "Image copiée. Colle-la sur X comme affiche de catastrophe.",
    donations: "Dons Crypto",
    donationsText:
      "Si cette roulette te fait gagner de l’argent par miracle, pense à nourrir le pire trader vivant.",
    donationsOptional: "Totalement optionnel. Seulement pour les mauvaises décisions bizarrement rentables.",
    solanaHelper: "Envoie uniquement SOL ou des tokens SPL Solana.",
    evmHelper: "Même adresse pour ETH, Base, Arbitrum et Polygon.",
    copyAddress: "Copier l’adresse complète",
    addressCopied: "Adresse copiée.",
    networkWarning: "Envoie les actifs uniquement sur le bon réseau.",
    leaderboard: "Hall de la Honte",
    leaderboardText: "Entrées mock pour l’instant. La base de données du dégât émotionnel viendra plus tard.",
    hallEyebrow: "Désastres de la communauté",
    hallSubtitle: "Gains, pertes et liquidations de traders assez courageux pour accuser la roulette.",
    all: "Tout",
    winners: "Gagnants",
    losers: "Perdants",
    liquidated: "Liquidés",
    win: "WIN",
    loss: "LOSS",
    liquidatedResult: "LIQUIDÉ",
    pnl: "PnL",
    screenshot: "Capture",
    screenshotPlaceholder: "Placeholder de capture",
    noScreenshot: "Pas de capture. Très pratique.",
    upvote: "Voter",
    voted: "Voté",
    votes: "votes",
    topLiquidations: "Top liquidations de la semaine",
    submitScreenshot: "Envoyer une capture",
    submitSoonTitle: "Uploads de captures bientôt disponibles",
    submitSoonText: "Pour l’instant, tout est frontend-only. La base de la honte recharge encore ses batteries émotionnelles.",
    close: "Fermer",
    live: "Degens en Direct",
    liveText: "Aperçu local du suivi des wallets publics, du classement PnL et des désastres.",
    liveEyebrow: "Leaderboard Hyperliquid",
    liveNote: "Le suivi des wallets publics Hyperliquid arrive bientôt.",
    liveLocalOnly: "Prototype uniquement. Les wallets envoyés restent dans ce navigateur.",
    walletInvalid: "Saisis une adresse publique 0x valide (42 caractères).",
    displayName: "Nom public",
    walletAddress: "Adresse du wallet",
    submitWallet: "Envoyer ton wallet public",
    walletSaved: "Wallet enregistré localement. Gloire en attente, risque éternel.",
    biggestWinner: "Plus gros gagnant",
    biggestLoser: "Plus gros perdant",
    mostLiquidated: "Le plus liquidé",
    mostDegenLeverage: "Levier le plus degen",
    rank: "Rang",
    name: "Nom",
    wallet: "Wallet",
    liquidations: "Liquidations",
    favoriteLeverage: "Levier préféré",
    roadmap: "Roadmap",
    roadmapCore: "Roulette + outils de partage",
    roadmapDonations: "Dons + QR",
    roadmapHall: "Prototype du Hall de la Honte",
    roadmapLive: "Prototype Degens en Direct",
    roadmapHyperliquid: "Suivi Hyperliquid réel",
    roadmapScreenshots: "Uploads de captures",
    disclaimer: "Jeu parodique. Pas un conseil financier. Le levier peut te liquider. Pas de larmes au casino.",
    copied: "Copié. Va maintenant prendre de très mauvaises décisions.",
    inverseMode: "Mode Gourou Inversé",
    trustWorstTrader: "Faire confiance au pire trader",
    inverseWorstTrader: "Inverser le pire trader",
    worstTraderPick: "Pick du Pire Trader",
    inversePick: "Pick Inversé",
    inverseChaos: "Personne ne sait lequel perdra le plus vite.",
    inversed: "INVERSÉ",
    original: "ORIGINAL",
    comingSoon: "Bientôt",
    futureExcuse: "Excuse future",
    language: "Langue",
    howItWorks: "Comment ça marche",
    how1: "Choisis le risque",
    how2: "Lance la roulette",
    how3: "Reçois du nonsense financier",
    how4: "Fais ce que tu veux. C’est ta liquidation.",
    hyperliquidOnly: "Perps Hyperliquid uniquement",
    hyperliquidOnlyHelp: "Activé : uniquement les symboles actifs et vérifiés du DEX principal de perps Hyperliquid.",
    allMarketsHelp: "Désactivé : tout le pool crypto sélectionné, y compris les actifs hors Hyperliquid.",
    marketDesk: "Ce que contient la roulette",
    marketEyebrow: "Table des marchés",
    marketDeskText: "Les symboles sont regroupés par narratif et le levier est plafonné par actif au lieu d’être inventé après le tirage.",
    verifiedMarkets: "Perps HL vérifiés",
    allSymbols: "Total des symboles",
    symbolsInPool: "symboles dans le pool",
    leverageEngine: "Levier plafonné par actif",
    assetMaxShort: "x2 → maximum de l’actif",
    venue: "Univers de marché",
    hyperliquidPerp: "Perp Hyperliquid",
    multiMarketSymbol: "Symbole tous marchés",
    marketContext: "Pourquoi cet actif compte",
    verifiedMax: "Maximum vérifié",
    parodyCap: "Plafond de la roulette",
    dataNote: "La disponibilité et le levier maximum Hyperliquid ont été vérifiés via les métadonnées publiques de son DEX principal.",
    walletTitle: "Wallets de don",
    walletText: "SOL / ETH / XRP / USDT prêts pour plus tard.",
    imageSoon: "Générateur d’image partageable bientôt disponible.",
    footer: "Construit sans alpha, sans edge et sans aucune honte.",
    footerX: "X / Twitter",
    footerHall: "Hall de la Honte",
    footerDonations: "Dons",
    spinsToday: "Tours aujourd’hui",
    totalTrades: "Trades générés",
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
    "Your stop loss filed a restraining order.",
    "You are one candle away from unemployment.",
    "Even inverse Cramer is scared of this trade.",
    "This trade was approved by 0 analysts and 14 alcoholics.",
    "Risk management has left the building.",
    "The chart personally hates you.",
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
    "Tu stop loss te ha puesto una orden de alejamiento.",
    "Estás a una vela de quedarte en paro.",
    "Hasta el inverse Cramer tiene miedo de esta operación.",
    "Esta operación fue aprobada por 0 analistas y 14 borrachos.",
    "La gestión de riesgo ha abandonado el edificio.",
    "El gráfico te odia personalmente.",
  ],
  pt: [
    "Sem alpha. Sem edge. Só vibes.",
    "O pior trader vivo falou.",
    "Se ganhar, foi skill. Se perder, manipulação.",
    "Sua estratégia já era horrível mesmo.",
    "O cassino está aberto. Sem choro.",
    "Você abre posições mais rápido do que pensa nelas.",
    "A análise técnica disse talvez. A aposta disse sim.",
    "Isto não é sinal. É um pedido de ajuda.",
    "Seu stop loss saiu do chat.",
    "A gestão de risco foi desativada permanentemente.",
    "O gráfico olhou para você e escolheu violência.",
    "Parabéns, você descobriu estupidez aleatória.",
    "Seu stop loss pediu uma ordem de restrição.",
    "Você está a uma vela do desemprego.",
    "Até o inverse Cramer tem medo desta operação.",
    "Esta operação foi aprovada por 0 analistas e 14 bêbados.",
    "A gestão de risco saiu do prédio.",
    "O gráfico te odeia pessoalmente.",
  ],
  fr: [
    "Pas d’alpha. Pas d’edge. Juste des vibes.",
    "Le pire trader vivant a parlé.",
    "Si ça gagne, c’est du skill. Si ça perd, manipulation.",
    "Ta stratégie était déjà catastrophique.",
    "Le casino est ouvert. Pas de larmes.",
    "Tu ouvres des positions plus vite que tu ne réfléchis.",
    "L’analyse technique a dit peut-être. Le pari a dit oui.",
    "Ce n’est pas un signal. C’est un appel à l’aide.",
    "Ton stop loss a quitté le chat.",
    "La gestion du risque a été désactivée définitivement.",
    "Le graphique t’a regardé et a choisi la violence.",
    "Félicitations, tu as découvert la stupidité aléatoire.",
    "Ton stop loss a demandé une ordonnance d’éloignement.",
    "Tu es à une bougie du chômage.",
    "Même inverse Cramer a peur de ce trade.",
    "Ce trade a été validé par 0 analyste et 14 personnes ivres.",
    "La gestion du risque a quitté le bâtiment.",
    "Le graphique te déteste personnellement.",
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
  pt: [
    "Os market makers me caçaram.",
    "Rompimento falso. Obviamente.",
    "Minha análise estava certa, o timing falhou.",
    "As baleias manipularam o gráfico.",
    "Eu estava cedo, não errado.",
    "Varredura de liquidez. Clássico.",
    "A vela era um ator pago.",
    "Fui front-run pelo destino.",
  ],
  fr: [
    "Les market makers m’ont chassé.",
    "Fausse cassure. Évidemment.",
    "Mon analyse était bonne, le timing mauvais.",
    "Les baleines ont manipulé le graphique.",
    "J’étais en avance, pas dans l’erreur.",
    "Prise de liquidité. Classique.",
    "La bougie était un acteur payé.",
    "Le destin m’a front-run.",
  ],
};

function randomItem<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function flipDirection(direction: string) {
  return direction === "LONG" ? "SHORT" : "LONG";
}

function displayDirection(trade: Trade) {
  return trade.inversed ? flipDirection(trade.direction) : trade.direction;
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

  if (savedLang === "en" || savedLang === "es" || savedLang === "pt" || savedLang === "fr") {
    return savedLang;
  }

  const browserLang = navigator.language.toLowerCase();

  if (browserLang.startsWith("es")) return "es";
  if (browserLang.startsWith("pt")) return "pt";
  if (browserLang.startsWith("fr")) return "fr";

  return "en";
}

function getDateKey() {
  return new Date().toISOString().slice(0, 10);
}

function isValidPublicWallet(address: string) {
  return /^0x[a-fA-F0-9]{40}$/.test(address.trim());
}

function getCountersSnapshot() {
  if (typeof window === "undefined") return "";
  return localStorage.getItem(counterKey) ?? "";
}

function parseCountersSnapshot(snapshot: string): CounterState {
  const today = getDateKey();

  if (!snapshot) {
    return { date: today, spinsToday: 0, totalTrades: 0 };
  }

  try {
    const parsed = JSON.parse(snapshot) as Partial<CounterState> & {
      totalLiquidations?: number;
    };

    return {
      date: today,
      spinsToday: parsed.date === today ? parsed.spinsToday ?? 0 : 0,
      totalTrades: parsed.totalTrades ?? parsed.totalLiquidations ?? 0,
    };
  } catch {
    return { date: today, spinsToday: 0, totalTrades: 0 };
  }
}

function getLiveSubmissionsSnapshot() {
  if (typeof window === "undefined") return "";
  return localStorage.getItem(liveDegensKey) ?? "";
}

function parseLiveSubmissionsSnapshot(snapshot: string): LiveDegenEntry[] {
  if (!snapshot) return [];

  try {
    const parsed = JSON.parse(snapshot);

    if (!Array.isArray(parsed)) return [];

    return parsed.filter((entry): entry is LiveDegenEntry => {
      return (
        typeof entry?.id === "string" &&
        typeof entry.name === "string" &&
        typeof entry.wallet === "string" &&
        typeof entry.pnl === "string" &&
        typeof entry.liquidations === "number" &&
        typeof entry.favoriteLeverage === "string"
      );
    });
  } catch {
    return [];
  }
}

export default function Home() {
  const storedLang = useSyncExternalStore<Lang>(
    emptySubscribe,
    getInitialLang,
    () => "en"
  );
  const [langOverride, setLangOverride] = useState<Lang | null>(null);
  const lang = langOverride ?? storedLang;
  const [mode, setMode] = useState<Mode>("degen");
  const [trade, setTrade] = useState<Trade | null>(null);
  const [copied, setCopied] = useState(false);
  const [imageCopied, setImageCopied] = useState(false);
  const [copiedDonation, setCopiedDonation] = useState<DonationNetwork | null>(null);
  const [hallFilter, setHallFilter] = useState<ShameFilter>("all");
  const [submitModalOpen, setSubmitModalOpen] = useState(false);
  const [votedEntries, setVotedEntries] = useState<Record<string, boolean>>({});
  const liveSubmissionsSnapshot = useSyncExternalStore(
    emptySubscribe,
    getLiveSubmissionsSnapshot,
    () => ""
  );
  const storedLiveSubmissions = useMemo(
    () => parseLiveSubmissionsSnapshot(liveSubmissionsSnapshot),
    [liveSubmissionsSnapshot]
  );
  const [liveSubmissionsOverride, setLiveSubmissionsOverride] = useState<
    LiveDegenEntry[] | null
  >(null);
  const liveSubmissions = liveSubmissionsOverride ?? storedLiveSubmissions;
  const [walletInput, setWalletInput] = useState("");
  const [displayNameInput, setDisplayNameInput] = useState("");
  const [walletSubmitted, setWalletSubmitted] = useState(false);
  const [hyperliquidOnly, setHyperliquidOnly] = useState(true);
  const countersSnapshot = useSyncExternalStore(
    emptySubscribe,
    getCountersSnapshot,
    () => ""
  );
  const storedCounters = useMemo(
    () => parseCountersSnapshot(countersSnapshot),
    [countersSnapshot]
  );
  const [countersOverride, setCountersOverride] = useState<CounterState | null>(null);
  const counters = countersOverride ?? storedCounters;
  const donationSectionRef = useRef<HTMLElement | null>(null);
  const hallSectionRef = useRef<HTMLElement | null>(null);
  const shareRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  function changeLang(newLang: Lang) {
    setLangOverride(newLang);
    setTrade((currentTrade) =>
      currentTrade
        ? {
            ...currentTrade,
            excuse: randomItem(excuses[newLang]),
            marketNote: `${currentTrade.assetName}: ${sectorNotes[newLang][currentTrade.sector]}.`,
            phrase: randomItem(phrases[newLang]),
          }
        : currentTrade
    );
    localStorage.setItem("wtr-lang", newLang);
  }

  const t = text[lang];

  const modeStyles = useMemo(() => getModeStyles(mode), [mode]);
  const tradeStyles = useMemo(
    () => getModeStyles(trade?.mode ?? mode),
    [mode, trade?.mode]
  );
  const filteredShameEntries = useMemo(() => {
    if (hallFilter === "winners") {
      return shameEntries.filter((entry) => entry.result === "WIN");
    }

    if (hallFilter === "losers") {
      return shameEntries.filter((entry) => entry.result === "LOSS");
    }

    if (hallFilter === "liquidated") {
      return shameEntries.filter((entry) => entry.result === "LIQUIDATED");
    }

    return shameEntries;
  }, [hallFilter]);

  const topLiquidations = useMemo(
    () =>
      shameEntries
        .filter((entry) => entry.result === "LIQUIDATED")
        .sort((first, second) => second.votes - first.votes)
        .slice(0, 3),
    []
  );
  const liveEntries = useMemo(
    () => [...liveDegenMockEntries, ...liveSubmissions],
    [liveSubmissions]
  );

  function modeLabel(selectedMode: Mode) {
    return t[selectedMode];
  }

  function spin() {
    const marketPool = hyperliquidOnly ? hyperliquidAssets : marketAssets;
    const asset = randomItem(marketPool);
    const targetConfig = tradeTargets[lang][mode];

    setCopied(false);
    setImageCopied(false);
    setCopiedDonation(null);
    setTrade({
      coin: asset.symbol,
      assetName: asset.name,
      sector: asset.sector,
      direction: randomItem(directions),
      hyperliquid: asset.hyperliquid,
      inversed: false,
      leverage: randomItem(getLeveragesForAsset(mode, asset.maxLeverage)),
      maxLeverage: asset.maxLeverage,
      marketNote: `${asset.name}: ${sectorNotes[lang][asset.sector]}.`,
      tp: randomItem(targetConfig.tps),
      sl: randomItem(targetConfig.sls),
      phrase: randomItem(phrases[lang]),
      excuse: randomItem(excuses[lang]),
      confidence: Math.floor(Math.random() * 100) + 1,
      painLevel: Math.floor(Math.random() * 100) + 1,
      mode,
    });

    const today = getDateKey();
    const spinsToday = counters.date === today ? counters.spinsToday : 0;
    const nextCounters = {
      date: today,
      spinsToday: spinsToday + 1,
      totalTrades: counters.totalTrades + 1,
    };

    localStorage.setItem(counterKey, JSON.stringify(nextCounters));
    setCountersOverride(nextCounters);
  }

  function setInverseMode(inversed: boolean) {
    setTrade((currentTrade) =>
      currentTrade ? { ...currentTrade, inversed } : currentTrade
    );
    setCopied(false);
    setImageCopied(false);
  }

  function tradeText() {
    if (!trade) return "";

    return `🎰 Worst Trader Roulette by @WorstTraderApp

${displayDirection(trade)} ${trade.coin} ${trade.leverage}

${t.mode}: ${modeLabel(trade.mode)}
${t.venue}: ${trade.hyperliquid ? t.hyperliquidPerp : t.multiMarketSymbol}
${t.inverseMode}: ${trade.inversed ? t.inversed : t.original}
${t.tp}: ${trade.tp}
${t.sl}: ${trade.sl}
${t.confidence}: ${trade.confidence}%
${t.pain}: ${trade.painLevel}%
${t.marketContext}: ${trade.marketNote}

"${trade.phrase}"

No alpha. No edge. Just vibes.

Try it: @WorstTraderApp`;

  }

  async function copyTrade() {
    await navigator.clipboard.writeText(tradeText());
    setCopied(true);
  }

  async function createShareImageBlob() {
    if (!shareRef.current) return null;

    return toBlob(shareRef.current, {
      cacheBust: true,
      pixelRatio: 1,
      backgroundColor: "#09090b",
      width: 1200,
      height: 630,
      canvasWidth: 1200,
      canvasHeight: 630,
    });
  }

  async function downloadImage() {
    if (!shareRef.current) return;

    try {
      const dataUrl = await toPng(shareRef.current, {
        cacheBust: true,
        pixelRatio: 1,
        backgroundColor: "#09090b",
        width: 1200,
        height: 630,
        canvasWidth: 1200,
        canvasHeight: 630,
      });

      const link = document.createElement("a");
      link.download = "worst-trader-roulette.png";
      link.href = dataUrl;
      link.click();
    } catch (error) {
      console.error("Error generating image:", error);
    }
  }

  async function copyImageToClipboard() {
    const blob = await createShareImageBlob();

    if (!blob || typeof ClipboardItem === "undefined") return;

    await navigator.clipboard.write([
      new ClipboardItem({
        [blob.type]: blob,
      }),
    ]);
    setImageCopied(true);
  }

  async function copyDonationAddress(network: DonationNetwork) {
    await navigator.clipboard.writeText(donationAddresses[network]);
    setCopiedDonation(network);
  }

  function focusDonations() {
    donationSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    donationSectionRef.current?.focus({ preventScroll: true });
  }

  function focusHall() {
    hallSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    hallSectionRef.current?.focus({ preventScroll: true });
  }

  function toggleVote(entryId: string) {
    setVotedEntries((currentVotes) => ({
      ...currentVotes,
      [entryId]: !currentVotes[entryId],
    }));
  }

  function submitLiveWallet(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedName = displayNameInput.trim();
    const trimmedWallet = walletInput.trim();

    if (!trimmedName || !isValidPublicWallet(trimmedWallet)) return;

    const nextEntry: LiveDegenEntry = {
      id: `local-${Date.now()}`,
      name: trimmedName,
      wallet: trimmedWallet,
      pnl: "$0.00",
      liquidations: 0,
      favoriteLeverage: "x10",
    };

    const nextEntries = [...liveSubmissions, nextEntry];
    localStorage.setItem(liveDegensKey, JSON.stringify(nextEntries));
    setLiveSubmissionsOverride(nextEntries);

    setDisplayNameInput("");
    setWalletInput("");
    setWalletSubmitted(true);
  }

  const tweetUrl = trade
    ? `https://twitter.com/intent/tweet?text=${encodeURIComponent(tradeText())}`
    : "#";

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#070708] text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(239,68,68,0.2),transparent_32%),radial-gradient(circle_at_85%_45%,rgba(168,85,247,0.12),transparent_28%)]" />

      <section className="relative mx-auto max-w-6xl px-4 sm:px-6 py-5 sm:py-8">
        <header className="flex items-center justify-between gap-3 mb-8">
          <BrandLogo />

          <div className="bg-zinc-950/90 border border-zinc-800 rounded-2xl p-1 flex gap-1 items-center">
            {languages.map((language) => (
              <button
                className={`px-2.5 py-2 rounded-xl font-black text-xs sm:text-sm ${
                  lang === language.code
                    ? "bg-white text-black"
                    : "text-zinc-400 hover:bg-zinc-900"
                }`}
                key={language.code}
                onClick={() => changeLang(language.code)}
                type="button"
              >
                {language.label}
              </button>
            ))}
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
                          {visual.level[lang]}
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

            <div className="flex w-full flex-col gap-3 lg:w-64">
              <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-emerald-900/80 bg-emerald-950/25 p-4 text-left transition hover:border-emerald-600">
                <input
                  checked={hyperliquidOnly}
                  className="mt-0.5 h-5 w-5 shrink-0 accent-emerald-500"
                  onChange={(event) => setHyperliquidOnly(event.target.checked)}
                  type="checkbox"
                />
                <span>
                  <span className="block text-sm font-black text-emerald-200">
                    {t.hyperliquidOnly}
                  </span>
                  <span className="mt-1 block text-xs leading-relaxed text-zinc-500">
                    {hyperliquidOnly ? t.hyperliquidOnlyHelp : t.allMarketsHelp}
                  </span>
                </span>
              </label>

              <button
                onClick={spin}
                className={`min-h-24 w-full flex-1 rounded-2xl border bg-gradient-to-r px-8 py-4 text-lg font-black text-white shadow-2xl transition hover:brightness-110 active:scale-95 sm:text-xl ${modeStyles.glow} ${modeStyles.bg} ${modeStyles.border}`}
                type="button"
              >
                {t.mainCta}
                <span className="mt-2 block text-xs font-bold opacity-75">
                  {hyperliquidOnly ? hyperliquidAssets.length : marketAssets.length} {t.symbolsInPool}
                </span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 max-w-2xl mx-auto text-xs sm:text-sm text-zinc-500">
            <p className="rounded-xl border border-zinc-900 bg-zinc-950/70 p-3">{t.how1}</p>
            <p className="rounded-xl border border-zinc-900 bg-zinc-950/70 p-3">{t.how2}</p>
            <p className="rounded-xl border border-zinc-900 bg-zinc-950/70 p-3">{t.how3}</p>
            <p className="rounded-xl border border-zinc-900 bg-zinc-950/70 p-3">{t.how4}</p>
          </div>

          <div className="grid grid-cols-2 gap-3 max-w-2xl mx-auto mt-5 text-left">
            <CounterCard label={t.spinsToday} value={counters.spinsToday} />
            <CounterCard label={t.totalTrades} value={counters.totalTrades} />
          </div>

          <section className="mx-auto mt-5 max-w-4xl rounded-3xl border border-zinc-800 bg-zinc-950/75 p-5 text-left sm:p-6">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-black uppercase tracking-widest text-red-400">{t.marketEyebrow}</p>
                <h2 className="mt-2 text-2xl font-black">{t.marketDesk}</h2>
              </div>
              <p className="max-w-xl text-sm leading-relaxed text-zinc-400">{t.marketDeskText}</p>
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              <MarketDeskStat label={t.verifiedMarkets} value={String(hyperliquidAssets.length)} />
              <MarketDeskStat label={t.allSymbols} value={String(marketAssets.length)} />
              <MarketDeskStat label={t.leverageEngine} value={t.assetMaxShort} />
            </div>
            <p className="mt-4 text-xs leading-relaxed text-zinc-600">{t.dataNote}</p>
          </section>
        </section>

        {trade && (
  <section className="mt-10 max-w-2xl mx-auto">
    <div
      className={`w-full border ${tradeStyles.border} rounded-3xl p-5 sm:p-8 bg-zinc-950 shadow-2xl ${tradeStyles.glow} overflow-hidden`}
    >
      <div className="mb-6 flex justify-center">
        <BrandLogo compact />
      </div>

      <p className="text-zinc-400 text-center mb-3 text-sm sm:text-base">{t.cursed}</p>

      <div className="mb-4 flex flex-wrap justify-center gap-2">
        <span className={`rounded-full border px-3 py-1.5 text-xs font-black uppercase tracking-wider ${trade.hyperliquid ? "border-emerald-700 bg-emerald-950/50 text-emerald-200" : "border-sky-700 bg-sky-950/50 text-sky-200"}`}>
          {trade.hyperliquid ? t.hyperliquidPerp : t.multiMarketSymbol}
        </span>
        <span className="rounded-full border border-zinc-700 bg-black/70 px-3 py-1.5 text-xs font-bold text-zinc-300">
          {trade.assetName}
        </span>
      </div>

      {trade.inversed && (
        <p className="mx-auto mb-3 w-fit rounded-full border border-fuchsia-500 bg-fuchsia-950/50 px-4 py-2 text-xs font-black tracking-widest text-fuchsia-200">
          {t.inversed}
        </p>
      )}

      <h2 className="text-4xl sm:text-6xl text-center font-black mb-2">
        {displayDirection(trade)}
      </h2>

      <h3 className="text-5xl sm:text-7xl text-center font-black mb-8 bg-gradient-to-r from-white to-zinc-500 bg-clip-text text-transparent">
        {trade.coin} {trade.leverage}
      </h3>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 text-sm sm:text-lg">
        <div className="bg-black rounded-2xl p-4 border border-zinc-800">
          <p className="text-zinc-500 text-xs mb-1">{t.mode}</p>
          <b className={tradeStyles.text}>{modeLabel(trade.mode)}</b>
        </div>

        <div className="bg-black rounded-2xl p-4 border border-zinc-800">
          <p className="text-zinc-500 text-xs mb-1">
            {trade.hyperliquid ? t.verifiedMax : t.parodyCap}
          </p>
          <b>x{trade.maxLeverage}</b>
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
              className={`h-full bg-gradient-to-r ${tradeStyles.bg}`}
              style={{ width: `${trade.painLevel}%` }}
            />
          </div>
          <p className="text-right text-xs text-zinc-500 mt-1">{trade.painLevel}%</p>
        </div>
      </div>

      <div className="mt-4 rounded-2xl border border-zinc-800 bg-black/70 p-4 text-left">
        <p className="text-xs font-black uppercase tracking-widest text-zinc-500">
          {t.marketContext}
        </p>
        <p className="mt-2 text-sm leading-relaxed text-zinc-300">{trade.marketNote}</p>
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

    <div className="mt-5 rounded-3xl border border-zinc-800 bg-zinc-950/90 p-4">
      <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-black uppercase tracking-widest text-fuchsia-300">
            {t.inverseMode}
          </p>
          <p className="mt-1 text-sm text-zinc-500">{t.inverseChaos}</p>
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <button
            onClick={() => setInverseMode(false)}
            className={`rounded-xl border px-4 py-3 text-sm font-black transition active:scale-[0.98] ${
              !trade.inversed
                ? "border-white bg-white text-black"
                : "border-zinc-800 bg-black text-zinc-300 hover:border-zinc-600"
            }`}
            type="button"
          >
            {t.trustWorstTrader}
          </button>
          <button
            onClick={() => setInverseMode(true)}
            className={`rounded-xl border px-4 py-3 text-sm font-black transition active:scale-[0.98] ${
              trade.inversed
                ? "border-fuchsia-500 bg-fuchsia-950/60 text-fuchsia-100"
                : "border-zinc-800 bg-black text-zinc-300 hover:border-fuchsia-500"
            }`}
            type="button"
          >
            {t.inverseWorstTrader}
          </button>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <InversePickCard
          active={!trade.inversed}
          coin={trade.coin}
          direction={trade.direction}
          label={t.worstTraderPick}
          leverage={trade.leverage}
        />
        <InversePickCard
          active={trade.inversed}
          coin={trade.coin}
          direction={flipDirection(trade.direction)}
          label={t.inversePick}
          leverage={trade.leverage}
        />
      </div>
    </div>

    <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mt-5">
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
        onClick={copyImageToClipboard}
        className="bg-zinc-800 text-white font-black px-4 py-3 rounded-xl hover:bg-zinc-700"
      >
        {t.copyImage}
      </button>

      <button
        onClick={focusDonations}
        className="bg-zinc-900 text-zinc-300 font-black px-4 py-3 rounded-xl border border-zinc-800 transition hover:border-red-500 hover:text-red-200"
      >
        {t.donate}
      </button>
    </div>

    <div className="pointer-events-none fixed -left-[9999px] top-0">
      <ShareImageCard
        counters={counters}
        modeLabel={modeLabel(trade.mode)}
        modeStyles={tradeStyles}
        ref={shareRef}
        t={t}
        trade={trade}
      />
    </div>

    {copied && (
      <p className="text-center text-green-400 mt-4 text-sm">
        {t.copied}
      </p>
    )}

    {imageCopied && (
      <p className="text-center text-green-400 mt-4 text-sm">
        {t.copiedImage}
      </p>
    )}
  </section>
)}

        <ResponsiveSection ref={donationSectionRef} title={t.donations}>
          <DonationSection
            copiedDonation={copiedDonation}
            onCopyAddress={copyDonationAddress}
            t={t}
          />
        </ResponsiveSection>

        <ResponsiveSection title={t.live}>
          <LiveDegensSection
            displayNameInput={displayNameInput}
            entries={liveEntries}
            onDisplayNameChange={setDisplayNameInput}
            onSubmitWallet={submitLiveWallet}
            onWalletChange={setWalletInput}
            stats={liveStats}
            submitted={walletSubmitted}
            t={t}
            walletInput={walletInput}
            walletValid={isValidPublicWallet(walletInput)}
          />
        </ResponsiveSection>

        <ResponsiveSection ref={hallSectionRef} title={t.leaderboard}>
          <HallOfShameSection
            entries={filteredShameEntries}
            filter={hallFilter}
            onFilterChange={setHallFilter}
            onSubmitScreenshot={() => setSubmitModalOpen(true)}
            onToggleVote={toggleVote}
            t={t}
            topLiquidations={topLiquidations}
            votedEntries={votedEntries}
          />
        </ResponsiveSection>

        <ResponsiveSection title={t.roadmap}>
          <section className="border border-zinc-800 rounded-3xl p-5 sm:p-6 bg-zinc-950/90">
            <h3 className="font-black text-2xl mb-4">{t.roadmap}</h3>

            <div className="grid gap-3 text-zinc-400 text-sm sm:grid-cols-2 sm:text-base">
              <p>✅ {t.roadmapCore}</p>
              <p>✅ {t.roadmapDonations}</p>
              <p>✅ {t.roadmapHall}</p>
              <p>✅ {t.roadmapLive}</p>
              <p>🔜 {t.roadmapHyperliquid}</p>
              <p>🔜 {t.roadmapScreenshots}</p>
            </div>
          </section>
        </ResponsiveSection>

        <footer className="py-10 text-center">
          <FooterLinks
            onDonationsClick={focusDonations}
            onHallClick={focusHall}
            t={t}
          />
          <p className="text-xs text-zinc-600 mb-3">{t.disclaimer}</p>
          <p className="text-xs text-zinc-700">{t.footer}</p>
        </footer>
      </section>

      {submitModalOpen && (
        <ComingSoonModal
          onClose={() => setSubmitModalOpen(false)}
          t={t}
        />
      )}
    </main>
  );
}

function BrandLogo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <div
        className={`${
          compact ? "h-9 w-9 text-xl rounded-xl" : "h-11 w-11 text-2xl rounded-2xl"
        } bg-red-600 flex items-center justify-center shadow-lg shadow-red-900/40`}
      >
        🎰
      </div>
      <div>
        <p className={`${compact ? "text-sm" : ""} font-black leading-tight`}>
          WorstTraderApp
        </p>
        <p className="text-xs text-zinc-500 leading-tight">No alpha. No edge.</p>
      </div>
    </div>
  );
}

function CounterCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-950/90 p-4">
      <p className="text-xs font-black uppercase tracking-widest text-zinc-500">{label}</p>
      <p className="mt-2 text-3xl font-black text-white tabular-nums">
        {value.toLocaleString()}
      </p>
    </div>
  );
}

function MarketDeskStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-zinc-800 bg-black/70 p-4">
      <p className="text-xs font-black uppercase tracking-widest text-zinc-500">{label}</p>
      <p className="mt-2 text-xl font-black text-white">{value}</p>
    </div>
  );
}

function ResponsiveSection({
  children,
  ref,
  title,
}: {
  children: React.ReactNode;
  ref?: React.Ref<HTMLElement>;
  title: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <section className="mt-6 scroll-mt-6 outline-none md:mt-12" ref={ref} tabIndex={-1}>
      <button
        className="flex w-full items-center justify-between rounded-2xl border border-zinc-800 bg-zinc-950/95 px-4 py-4 text-left font-black text-white md:hidden"
        onClick={() => setOpen((currentOpen) => !currentOpen)}
        type="button"
      >
        <span>{title}</span>
        <span className="text-red-300">{open ? "−" : "+"}</span>
      </button>
      <div className={`${open ? "mt-4 block" : "hidden"} md:block`}>
        {children}
      </div>
    </section>
  );
}

function InversePickCard({
  active,
  coin,
  direction,
  label,
  leverage,
}: {
  active: boolean;
  coin: string;
  direction: string;
  label: string;
  leverage: string;
}) {
  return (
    <div
      className={`rounded-2xl border p-4 ${
        active
          ? "border-fuchsia-500 bg-fuchsia-950/30"
          : "border-zinc-800 bg-black/70"
      }`}
    >
      <p className="text-xs font-black uppercase tracking-widest text-zinc-500">
        {label}
      </p>
      <p className="mt-2 text-2xl font-black text-white">
        {direction} {coin}
      </p>
      <p className="mt-1 text-sm font-black text-zinc-500">{leverage}</p>
    </div>
  );
}

function FooterLinks({
  onDonationsClick,
  onHallClick,
  t,
}: {
  onDonationsClick: () => void;
  onHallClick: () => void;
  t: (typeof text)[Lang];
}) {
  return (
    <div className="mb-5 flex flex-wrap items-center justify-center gap-2 text-xs font-black uppercase tracking-widest">
      <a
        className="rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-2 text-zinc-300 transition hover:border-red-500 hover:text-red-200"
        href="https://twitter.com/WorstTraderApp"
        rel="noreferrer"
        target="_blank"
      >
        {t.footerX}: @WorstTraderApp
      </a>
      <button
        className="rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-2 text-zinc-300 transition hover:border-red-500 hover:text-red-200"
        onClick={onHallClick}
        type="button"
      >
        {t.footerHall}
      </button>
      <button
        className="rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-2 text-zinc-300 transition hover:border-red-500 hover:text-red-200"
        onClick={onDonationsClick}
        type="button"
      >
        {t.footerDonations}
      </button>
    </div>
  );
}

const ShareImageCard = function ShareImageCard({
  counters,
  modeLabel,
  modeStyles,
  ref,
  t,
  trade,
}: {
  counters: CounterState;
  modeLabel: string;
  modeStyles: ModeStyle;
  ref: React.Ref<HTMLDivElement>;
  t: (typeof text)[Lang];
  trade: Trade;
}) {
  return (
    <div
      ref={ref}
      className="relative h-[630px] w-[1200px] overflow-hidden bg-zinc-950 text-white"
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_15%,rgba(239,68,68,0.32),transparent_28%),radial-gradient(circle_at_85%_85%,rgba(168,85,247,0.24),transparent_30%)]" />
      <div className="relative flex h-full flex-col justify-between p-16">
        <div className="flex items-center justify-between">
          <BrandLogo />
          <div className={`rounded-2xl border ${modeStyles.border} bg-black/55 px-6 py-4 text-right`}>
            <p className="text-sm font-black uppercase tracking-widest text-zinc-500">{t.mode}</p>
            <p className={`mt-1 text-3xl font-black ${modeStyles.text}`}>{modeLabel}</p>
          </div>
        </div>

        <div>
          <p className="text-3xl font-black uppercase tracking-widest text-red-400">
            {t.cursed}
          </p>
          <p className={`mt-4 w-fit rounded-2xl border px-5 py-3 text-xl font-black ${trade.hyperliquid ? "border-emerald-600 bg-emerald-950/50 text-emerald-200" : "border-sky-600 bg-sky-950/50 text-sky-200"}`}>
            {trade.hyperliquid ? t.hyperliquidPerp : t.multiMarketSymbol} · {trade.assetName}
          </p>
          {trade.inversed && (
            <p className="mt-4 w-fit rounded-2xl border border-fuchsia-500 bg-fuchsia-950/60 px-5 py-3 text-2xl font-black text-fuchsia-100">
              {t.inversed}
            </p>
          )}
          <div className="mt-5 flex items-end gap-8">
            <p className="text-8xl font-black leading-none">{displayDirection(trade)}</p>
            <p className="bg-gradient-to-r from-white to-zinc-500 bg-clip-text text-9xl font-black leading-none text-transparent">
              {trade.coin}
            </p>
            <p className={`text-7xl font-black leading-none ${modeStyles.text}`}>
              {trade.leverage}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-6 gap-4">
          <ShareStat label={t.tp} value={trade.tp} />
          <ShareStat label={t.sl} value={trade.sl} />
          <ShareStat label={t.confidence} value={`${trade.confidence}%`} />
          <ShareStat
            label={trade.hyperliquid ? t.verifiedMax : t.parodyCap}
            value={`x${trade.maxLeverage}`}
          />
          <ShareStat label={t.spinsToday} value={counters.spinsToday.toLocaleString()} />
          <ShareStat label={t.totalTrades} value={counters.totalTrades.toLocaleString()} />
        </div>

        <div>
          <p className="text-3xl italic text-zinc-200">“{trade.phrase}”</p>
          <p className="mt-4 text-2xl font-black text-zinc-500">
            {t.worstTraderPick}: {trade.direction} · {t.inversePick}: {flipDirection(trade.direction)}
          </p>
          <p className="mt-5 text-2xl font-black text-red-400">
            @WorstTraderApp · No alpha. No edge. Just vibes.
          </p>
        </div>
      </div>
    </div>
  );
};

function ShareStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-zinc-800 bg-black/70 p-5">
      <p className="text-sm font-black uppercase tracking-widest text-zinc-500">{label}</p>
      <p className="mt-2 text-3xl font-black text-white">{value}</p>
    </div>
  );
}

function getLiveStatLabel(labelKey: LiveStat["labelKey"], t: (typeof text)[Lang]) {
  return t[labelKey];
}

function getPnlClass(pnl: string) {
  if (pnl.startsWith("+")) return "text-emerald-300";
  if (pnl.startsWith("-")) return "text-red-300";
  return "text-zinc-300";
}

function LiveDegensSection({
  displayNameInput,
  entries,
  onDisplayNameChange,
  onSubmitWallet,
  onWalletChange,
  stats,
  submitted,
  t,
  walletInput,
  walletValid,
}: {
  displayNameInput: string;
  entries: LiveDegenEntry[];
  onDisplayNameChange: (value: string) => void;
  onSubmitWallet: (event: React.FormEvent<HTMLFormElement>) => void;
  onWalletChange: (value: string) => void;
  stats: LiveStat[];
  submitted: boolean;
  t: (typeof text)[Lang];
  walletInput: string;
  walletValid: boolean;
}) {
  return (
    <section>
      <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-xs font-black uppercase tracking-widest text-red-400">
            {t.liveEyebrow}
          </p>
          <h3 className="mt-2 text-3xl font-black">{t.live}</h3>
          <p className="mt-2 max-w-2xl text-sm text-zinc-400">{t.liveText}</p>
          <p className="mt-2 text-xs font-bold text-red-300">{t.liveNote}</p>
        </div>

        <form
          className="grid gap-2 rounded-2xl border border-zinc-800 bg-zinc-950/90 p-3 sm:grid-cols-[1fr_1fr_auto]"
          onSubmit={onSubmitWallet}
        >
          <label className="block">
            <span className="sr-only">{t.displayName}</span>
            <input
              className="w-full rounded-xl border border-zinc-800 bg-black px-4 py-3 text-sm font-bold text-white outline-none transition placeholder:text-zinc-600 focus:border-red-500"
              onChange={(event) => onDisplayNameChange(event.target.value)}
              placeholder={t.displayName}
              value={displayNameInput}
            />
          </label>
          <label className="block">
            <span className="sr-only">{t.walletAddress}</span>
            <input
              aria-invalid={walletInput.length > 0 && !walletValid}
              autoCapitalize="none"
              autoCorrect="off"
              className="w-full rounded-xl border border-zinc-800 bg-black px-4 py-3 text-sm font-bold text-white outline-none transition placeholder:text-zinc-600 focus:border-red-500"
              maxLength={42}
              onChange={(event) => onWalletChange(event.target.value)}
              pattern="0x[a-fA-F0-9]{40}"
              placeholder={t.walletAddress}
              spellCheck={false}
              value={walletInput}
            />
          </label>
          <button
            className="rounded-xl bg-white px-5 py-3 text-sm font-black text-black transition hover:bg-zinc-200 disabled:cursor-not-allowed disabled:bg-zinc-800 disabled:text-zinc-500"
            disabled={!displayNameInput.trim() || !walletValid}
            type="submit"
          >
            {t.submitWallet}
          </button>
          <p className="text-xs font-bold text-zinc-600 sm:col-span-3">
            {walletInput && !walletValid
              ? t.walletInvalid
              : submitted
                ? t.walletSaved
                : t.liveLocalOnly}
          </p>
        </form>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <div
            className="rounded-2xl border border-zinc-800 bg-zinc-950/90 p-4"
            key={stat.labelKey}
          >
            <p className="text-xs font-black uppercase tracking-widest text-zinc-500">
              {getLiveStatLabel(stat.labelKey, t)}
            </p>
            <p className="mt-3 text-xl font-black text-white">{stat.name}</p>
            <p className={`mt-1 text-2xl font-black ${getPnlClass(stat.value)}`}>
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-4 overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950/90">
        <div className="hidden grid-cols-[70px_1.2fr_1.2fr_1fr_1fr_1fr] border-b border-zinc-800 px-4 py-3 text-xs font-black uppercase tracking-widest text-zinc-500 md:grid">
          <p>{t.rank}</p>
          <p>{t.name}</p>
          <p>{t.wallet}</p>
          <p>{t.pnl}</p>
          <p>{t.liquidations}</p>
          <p>{t.favoriteLeverage}</p>
        </div>

        <div className="divide-y divide-zinc-900">
          {entries.map((entry, index) => (
            <div
              className="grid gap-3 px-4 py-4 text-sm md:grid-cols-[70px_1.2fr_1.2fr_1fr_1fr_1fr] md:items-center"
              key={entry.id}
            >
              <p className="font-black text-zinc-500">#{index + 1}</p>
              <p className="font-black text-white">{entry.name}</p>
              <p className="font-mono text-xs font-bold text-zinc-400">
                {shortenAddress(entry.wallet)}
              </p>
              <p className={`font-black ${getPnlClass(entry.pnl)}`}>{entry.pnl}</p>
              <p className="font-bold text-zinc-300">
                <span className="md:hidden">{t.liquidations}: </span>
                {entry.liquidations}
              </p>
              <p className="font-black text-red-300">
                <span className="md:hidden">{t.favoriteLeverage}: </span>
                {entry.favoriteLeverage}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function getFilterLabel(filter: ShameFilter, t: (typeof text)[Lang]) {
  if (filter === "winners") return t.winners;
  if (filter === "losers") return t.losers;
  if (filter === "liquidated") return t.liquidated;
  return t.all;
}

function getResultLabel(result: ShameResult, t: (typeof text)[Lang]) {
  if (result === "WIN") return t.win;
  if (result === "LOSS") return t.loss;
  return t.liquidatedResult;
}

function getResultClasses(result: ShameResult) {
  if (result === "WIN") return "border-emerald-500 text-emerald-300 bg-emerald-950/40";
  if (result === "LOSS") return "border-orange-500 text-orange-300 bg-orange-950/40";
  return "border-red-500 text-red-300 bg-red-950/50";
}

function HallOfShameSection({
  entries,
  filter,
  onFilterChange,
  onSubmitScreenshot,
  onToggleVote,
  t,
  topLiquidations,
  votedEntries,
}: {
  entries: ShameEntry[];
  filter: ShameFilter;
  onFilterChange: (filter: ShameFilter) => void;
  onSubmitScreenshot: () => void;
  onToggleVote: (entryId: string) => void;
  t: (typeof text)[Lang];
  topLiquidations: ShameEntry[];
  votedEntries: Record<string, boolean>;
}) {
  return (
    <section>
      <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-black uppercase tracking-widest text-red-400">
            {t.hallEyebrow}
          </p>
          <h3 className="mt-2 text-3xl font-black">{t.leaderboard}</h3>
          <p className="mt-2 max-w-2xl text-sm text-zinc-400">{t.hallSubtitle}</p>
          <p className="mt-2 text-xs font-bold text-zinc-600">{t.leaderboardText}</p>
        </div>

        <button
          onClick={onSubmitScreenshot}
          className="w-full rounded-2xl border border-red-800 bg-red-950/40 px-5 py-3 text-sm font-black text-red-200 transition hover:border-red-500 hover:bg-red-950 sm:w-auto"
          type="button"
        >
          {t.submitScreenshot}
        </button>
      </div>

      <div className="mb-5 flex gap-2 overflow-x-auto pb-1">
        {shameFilters.map((filterOption) => (
          <button
            key={filterOption}
            onClick={() => onFilterChange(filterOption)}
            className={`shrink-0 rounded-xl border px-4 py-2 text-xs font-black uppercase tracking-widest transition ${
              filter === filterOption
                ? "border-white bg-white text-black"
                : "border-zinc-800 bg-zinc-950 text-zinc-400 hover:border-zinc-600"
            }`}
            type="button"
          >
            {getFilterLabel(filterOption, t)}
          </button>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <div className="grid gap-3 md:grid-cols-2">
          {entries.map((entry) => (
            <ShameEntryCard
              entry={entry}
              key={entry.id}
              onToggleVote={() => onToggleVote(entry.id)}
              t={t}
              voted={Boolean(votedEntries[entry.id])}
            />
          ))}
        </div>

        <TopLiquidationsBlock
          entries={topLiquidations}
          t={t}
          votedEntries={votedEntries}
        />
      </div>
    </section>
  );
}

function ShameEntryCard({
  entry,
  onToggleVote,
  t,
  voted,
}: {
  entry: ShameEntry;
  onToggleVote: () => void;
  t: (typeof text)[Lang];
  voted: boolean;
}) {
  const voteCount = entry.votes + (voted ? 1 : 0);

  return (
    <article className="relative overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950/90 p-4 transition hover:border-zinc-700">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-black uppercase tracking-widest text-zinc-500">
            {entry.username}
          </p>
          <h4 className="mt-2 text-2xl font-black">
            {entry.direction} {entry.coin} {entry.leverage}
          </h4>
        </div>
        <span
          className={`rounded-xl border px-3 py-2 text-xs font-black ${getResultClasses(
            entry.result
          )}`}
        >
          {getResultLabel(entry.result, t)}
        </span>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-zinc-800 bg-black/70 p-3">
          <p className="text-xs text-zinc-500">{t.pnl}</p>
          <p
            className={`mt-1 font-black ${
              entry.pnl.startsWith("+") ? "text-emerald-300" : "text-red-300"
            }`}
          >
            {entry.pnl}
          </p>
        </div>
        <div className="rounded-xl border border-zinc-800 bg-black/70 p-3">
          <p className="text-xs text-zinc-500">{t.screenshot}</p>
          <p className="mt-1 font-black text-zinc-300">
            {entry.hasScreenshot ? t.screenshotPlaceholder : t.noScreenshot}
          </p>
        </div>
      </div>

      {entry.hasScreenshot && (
        <div className="mt-3 flex aspect-video items-center justify-center rounded-xl border border-dashed border-zinc-700 bg-black/70 text-center text-xs font-black uppercase tracking-widest text-zinc-600">
          {t.screenshotPlaceholder}
        </div>
      )}

      <button
        onClick={onToggleVote}
        className={`mt-4 w-full rounded-xl border px-4 py-3 text-sm font-black transition active:scale-[0.98] ${
          voted
            ? "border-red-500 bg-red-950/50 text-red-200"
            : "border-zinc-700 bg-black text-white hover:border-red-500 hover:text-red-200"
        }`}
        type="button"
      >
        {voted ? t.voted : t.upvote} · {voteCount.toLocaleString()} {t.votes}
      </button>
    </article>
  );
}

function TopLiquidationsBlock({
  entries,
  t,
  votedEntries,
}: {
  entries: ShameEntry[];
  t: (typeof text)[Lang];
  votedEntries: Record<string, boolean>;
}) {
  return (
    <aside className="rounded-2xl border border-red-950 bg-red-950/20 p-4">
      <p className="text-xs font-black uppercase tracking-widest text-red-400">
        {t.topLiquidations}
      </p>
      <div className="mt-4 space-y-3">
        {entries.map((entry, index) => (
          <div
            className="rounded-xl border border-zinc-800 bg-black/70 p-3"
            key={entry.id}
          >
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-black text-white">
                #{index + 1} {entry.username}
              </p>
              <span className="text-xs font-black text-red-300">
                {(entry.votes + (votedEntries[entry.id] ? 1 : 0)).toLocaleString()}
              </span>
            </div>
            <p className="mt-2 text-xs font-bold text-zinc-500">
              {entry.direction} {entry.coin} {entry.leverage} · {entry.pnl}
            </p>
          </div>
        ))}
      </div>
    </aside>
  );
}

function ComingSoonModal({
  onClose,
  t,
}: {
  onClose: () => void;
  t: (typeof text)[Lang];
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
      <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-950 p-5 shadow-2xl shadow-red-950/40">
        <p className="text-xs font-black uppercase tracking-widest text-red-400">
          {t.submitScreenshot}
        </p>
        <h3 className="mt-3 text-2xl font-black">{t.submitSoonTitle}</h3>
        <p className="mt-3 text-sm leading-relaxed text-zinc-400">{t.submitSoonText}</p>
        <button
          onClick={onClose}
          className="mt-5 w-full rounded-xl bg-white px-4 py-3 text-sm font-black text-black transition hover:bg-zinc-200"
          type="button"
        >
          {t.close}
        </button>
      </div>
    </div>
  );
}

function shortenAddress(address: string) {
  return `${address.slice(0, 6)}...${address.slice(-6)}`;
}

function DonationSection({
  copiedDonation,
  onCopyAddress,
  t,
}: {
  copiedDonation: DonationNetwork | null;
  onCopyAddress: (network: DonationNetwork) => void;
  t: (typeof text)[Lang];
}) {
  return (
    <div className="lg:col-span-1">
      <div className="mb-4">
        <p className="text-xs font-black uppercase tracking-widest text-red-400">
          {t.donate}
        </p>
        <h3 className="mt-2 text-2xl font-black">{t.donations}</h3>
        <p className="mt-2 text-sm text-zinc-400">{t.donationsText}</p>
        <p className="mt-2 text-xs font-bold text-zinc-500">{t.donationsOptional}</p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <DonationCard
          accent="from-violet-500 to-emerald-400"
          address={donationAddresses.solana}
          copied={copiedDonation === "solana"}
          helper={t.solanaHelper}
          network="SOL / Solana"
          onCopy={() => onCopyAddress("solana")}
          t={t}
        />
        <DonationCard
          accent="from-sky-500 to-fuchsia-500"
          address={donationAddresses.evm}
          copied={copiedDonation === "evm"}
          helper={t.evmHelper}
          network="EVM / ETH / Base / Arbitrum / Polygon"
          onCopy={() => onCopyAddress("evm")}
          t={t}
        />
      </div>
    </div>
  );
}

function DonationCard({
  accent,
  address,
  copied,
  helper,
  network,
  onCopy,
  t,
}: {
  accent: string;
  address: string;
  copied: boolean;
  helper: string;
  network: string;
  onCopy: () => void;
  t: (typeof text)[Lang];
}) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950/90 p-4 transition hover:border-zinc-700">
      <span className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${accent}`} />
      <div className="flex min-h-full flex-col justify-between gap-4">
        <div>
          <p className="text-xs font-black uppercase tracking-widest text-zinc-500">
            {network}
          </p>
          <p className="mt-3 font-mono text-base font-black text-white break-all">
            {shortenAddress(address)}
          </p>
          <p className="mt-2 text-xs leading-relaxed text-zinc-500">{helper}</p>
        </div>

        <div className="rounded-2xl border border-zinc-800 bg-black/70 p-3">
          <div className="mx-auto flex w-full max-w-40 justify-center rounded-xl bg-white p-3">
            <QRCodeSVG
              bgColor="#ffffff"
              fgColor="#09090b"
              level="M"
              marginSize={1}
              size={136}
              value={address}
            />
          </div>
          <p className="mt-3 rounded-xl border border-red-950 bg-red-950/30 px-3 py-2 text-center text-[11px] font-bold leading-snug text-red-300">
            {t.networkWarning}
          </p>
        </div>

        <div>
          <button
            onClick={onCopy}
            className="w-full rounded-xl border border-zinc-700 bg-black px-4 py-3 text-sm font-black text-white transition hover:border-red-500 hover:text-red-200 active:scale-[0.98]"
            type="button"
          >
            {t.copyAddress}
          </button>
          {copied && (
            <p className="mt-2 text-center text-xs font-bold text-green-400">
              {t.addressCopied}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
