export type Lang = "en" | "es" | "pt" | "fr";
export type Mode = "normal" | "degen" | "speedrun";
export type MarketSector =
  | "macro"
  | "smartContracts"
  | "defi"
  | "meme"
  | "ai"
  | "payments"
  | "exchange";

export type MarketAsset = {
  symbol: string;
  name: string;
  sector: MarketSector;
  hyperliquid: boolean;
  maxLeverage: number;
};

// Hyperliquid symbols and leverage caps were checked against the public main-DEX
// `meta` endpoint. Non-Hyperliquid entries expand the general crypto universe and
// deliberately use a conservative parody cap instead of claiming venue support.
export const marketAssets: MarketAsset[] = [
  { symbol: "BTC", name: "Bitcoin", sector: "macro", hyperliquid: true, maxLeverage: 40 },
  { symbol: "ETH", name: "Ethereum", sector: "smartContracts", hyperliquid: true, maxLeverage: 25 },
  { symbol: "SOL", name: "Solana", sector: "smartContracts", hyperliquid: true, maxLeverage: 20 },
  { symbol: "XRP", name: "XRP", sector: "payments", hyperliquid: true, maxLeverage: 20 },
  { symbol: "HYPE", name: "Hyperliquid", sector: "exchange", hyperliquid: true, maxLeverage: 10 },
  { symbol: "DOGE", name: "Dogecoin", sector: "meme", hyperliquid: true, maxLeverage: 10 },
  { symbol: "SUI", name: "Sui", sector: "smartContracts", hyperliquid: true, maxLeverage: 10 },
  { symbol: "AVAX", name: "Avalanche", sector: "smartContracts", hyperliquid: true, maxLeverage: 10 },
  { symbol: "LINK", name: "Chainlink", sector: "defi", hyperliquid: true, maxLeverage: 10 },
  { symbol: "AAVE", name: "Aave", sector: "defi", hyperliquid: true, maxLeverage: 10 },
  { symbol: "ONDO", name: "Ondo", sector: "defi", hyperliquid: true, maxLeverage: 10 },
  { symbol: "ENA", name: "Ethena", sector: "defi", hyperliquid: true, maxLeverage: 10 },
  { symbol: "JUP", name: "Jupiter", sector: "defi", hyperliquid: true, maxLeverage: 10 },
  { symbol: "PUMP", name: "Pump.fun", sector: "meme", hyperliquid: true, maxLeverage: 10 },
  { symbol: "FARTCOIN", name: "Fartcoin", sector: "meme", hyperliquid: true, maxLeverage: 10 },
  { symbol: "kPEPE", name: "Pepe (1k contract)", sector: "meme", hyperliquid: true, maxLeverage: 10 },
  { symbol: "kBONK", name: "Bonk (1k contract)", sector: "meme", hyperliquid: true, maxLeverage: 10 },
  { symbol: "WIF", name: "dogwifhat", sector: "meme", hyperliquid: true, maxLeverage: 5 },
  { symbol: "TAO", name: "Bittensor", sector: "ai", hyperliquid: true, maxLeverage: 5 },
  { symbol: "FET", name: "Artificial Superintelligence Alliance", sector: "ai", hyperliquid: true, maxLeverage: 5 },
  { symbol: "CRO", name: "Cronos", sector: "exchange", hyperliquid: false, maxLeverage: 5 },
  { symbol: "QNT", name: "Quant", sector: "payments", hyperliquid: false, maxLeverage: 5 },
  { symbol: "XTZ", name: "Tezos", sector: "smartContracts", hyperliquid: false, maxLeverage: 5 },
  { symbol: "EGLD", name: "MultiversX", sector: "smartContracts", hyperliquid: false, maxLeverage: 5 },
  { symbol: "KCS", name: "KuCoin Token", sector: "exchange", hyperliquid: false, maxLeverage: 5 },
  { symbol: "LEO", name: "UNUS SED LEO", sector: "exchange", hyperliquid: false, maxLeverage: 5 },
  { symbol: "OKB", name: "OKB", sector: "exchange", hyperliquid: false, maxLeverage: 5 },
  { symbol: "BGB", name: "Bitget Token", sector: "exchange", hyperliquid: false, maxLeverage: 5 },
];

export const hyperliquidAssets = marketAssets.filter((asset) => asset.hyperliquid);

export const sectorNotes: Record<Lang, Record<MarketSector, string>> = {
  en: {
    macro: "macro bellwether; liquidity and broad risk appetite usually matter most",
    smartContracts: "smart-contract ecosystem; activity, fees and ecosystem momentum drive the narrative",
    defi: "DeFi infrastructure; protocol usage, token incentives and liquidity can move the story fast",
    meme: "meme asset; attention and liquidity matter more than any spreadsheet",
    ai: "AI narrative; expectations can outrun adoption in either direction",
    payments: "payments narrative; adoption headlines and regulation can dominate the tape",
    exchange: "exchange ecosystem token; platform activity and incentives are key narrative risks",
  },
  es: {
    macro: "referencia macro; la liquidez y el apetito global por el riesgo suelen mandar",
    smartContracts: "ecosistema de smart contracts; actividad, comisiones e impulso narrativo pesan mucho",
    defi: "infraestructura DeFi; uso, incentivos y liquidez pueden cambiar la historia muy rápido",
    meme: "activo meme; la atención y la liquidez importan más que cualquier Excel",
    ai: "narrativa de IA; las expectativas pueden correr más que la adopción en ambos sentidos",
    payments: "narrativa de pagos; adopción y regulación suelen dominar el movimiento",
    exchange: "token de ecosistema exchange; actividad e incentivos de la plataforma son el riesgo clave",
  },
  pt: {
    macro: "referência macro; liquidez e apetite global por risco costumam mandar",
    smartContracts: "ecossistema de contratos inteligentes; atividade, taxas e narrativa pesam muito",
    defi: "infraestrutura DeFi; uso, incentivos e liquidez podem mudar a história rapidamente",
    meme: "ativo meme; atenção e liquidez importam mais do que qualquer planilha",
    ai: "narrativa de IA; expectativas podem correr mais do que a adoção nos dois sentidos",
    payments: "narrativa de pagamentos; adoção e regulação costumam dominar o movimento",
    exchange: "token de ecossistema de exchange; atividade e incentivos da plataforma são riscos-chave",
  },
  fr: {
    macro: "référence macro ; la liquidité et l’appétit global pour le risque dominent souvent",
    smartContracts: "écosystème de smart contracts ; activité, frais et dynamique narrative comptent beaucoup",
    defi: "infrastructure DeFi ; usage, incitations et liquidité peuvent vite changer le scénario",
    meme: "actif mème ; l’attention et la liquidité comptent plus que n’importe quel tableur",
    ai: "narratif IA ; les attentes peuvent dépasser l’adoption dans les deux sens",
    payments: "narratif paiements ; adoption et régulation dominent souvent le mouvement",
    exchange: "token d’écosystème d’exchange ; activité et incitations de la plateforme sont les risques clés",
  },
};

export const tradeTargets: Record<
  Lang,
  Record<Mode, { tps: string[]; sls: string[] }>
> = {
  en: {
    normal: { tps: ["+5%", "+10%", "+15%"], sls: ["-3%", "-5%", "-8%"] },
    degen: { tps: ["+25%", "+50%", "+100%"], sls: ["-10%", "-20%", "No SL. Pray mode."] },
    speedrun: { tps: ["+100%", "+250%", "Retire or get liquidated"], sls: ["No SL", "Liquidation is the SL", "Close app and hope"] },
  },
  es: {
    normal: { tps: ["+5%", "+10%", "+15%"], sls: ["-3%", "-5%", "-8%"] },
    degen: { tps: ["+25%", "+50%", "+100%"], sls: ["-10%", "-20%", "Sin SL. Modo rezar."] },
    speedrun: { tps: ["+100%", "+250%", "Retiro o liquidación"], sls: ["Sin SL", "La liquidación es el SL", "Cierra la app y espera"] },
  },
  pt: {
    normal: { tps: ["+5%", "+10%", "+15%"], sls: ["-3%", "-5%", "-8%"] },
    degen: { tps: ["+25%", "+50%", "+100%"], sls: ["-10%", "-20%", "Sem SL. Modo oração."] },
    speedrun: { tps: ["+100%", "+250%", "Aposentar ou ser liquidado"], sls: ["Sem SL", "A liquidação é o SL", "Feche o app e torça"] },
  },
  fr: {
    normal: { tps: ["+5%", "+10%", "+15%"], sls: ["-3%", "-5%", "-8%"] },
    degen: { tps: ["+25%", "+50%", "+100%"], sls: ["-10%", "-20%", "Sans SL. Mode prière."] },
    speedrun: { tps: ["+100%", "+250%", "Retraite ou liquidation"], sls: ["Sans SL", "La liquidation est le SL", "Ferme l’app et espère"] },
  },
};

const leverageTargets: Record<Mode, number[]> = {
  normal: [2, 3, 5, 10],
  degen: [5, 10, 20, 25],
  speedrun: [10, 20, 25, 40],
};

export function getLeveragesForAsset(mode: Mode, maxLeverage: number) {
  const candidates = leverageTargets[mode].filter((value) => value <= maxLeverage);
  return (candidates.length ? candidates : [maxLeverage]).map((value) => `x${value}`);
}
