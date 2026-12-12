// Utilitários de energia compartilhados entre Calculadora e Painel.

export const DEFAULT_TARIFF = 0.8; // R$ por kWh — o usuário pode alterar
const TARIFF_KEY = "ecoelekt:tariff";

export const CATEGORIES = ["Cozinha", "Climatização", "Lavanderia", "Banheiro", "Entretenimento", "Iluminação", "Escritório", "Outros"];

export const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
export const kwh = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 });
export const pct = new Intl.NumberFormat("pt-BR", { style: "percent", maximumFractionDigits: 0 });

export function getTariff() {
  const saved = Number(localStorage.getItem(TARIFF_KEY));
  return Number.isFinite(saved) && saved > 0 ? saved : DEFAULT_TARIFF;
}

export function setTariff(value) {
  localStorage.setItem(TARIFF_KEY, String(value));
}

// Dica simples de economia de acordo com a categoria que mais consome
export const TIPS = {
  Cozinha: "Evite abrir a geladeira sem necessidade e mantenha a borracha da porta bem vedada.",
  Climatização: "Deixe o ar-condicionado em 23 °C e mantenha portas e janelas fechadas enquanto ele estiver ligado.",
  Lavanderia: "Junte roupas e use a máquina na capacidade máxima; prefira secar no varal.",
  Banheiro: "Banhos mais curtos e o chuveiro na posição \"verão\" reduzem muito a conta.",
  Entretenimento: "Desligue TV e videogame da tomada: o modo stand-by também consome.",
  Iluminação: "Troque lâmpadas antigas por LED e aproveite a luz natural durante o dia.",
  Escritório: "Ative o modo de economia de energia do computador e desligue o monitor nas pausas.",
  Outros: "Desligue da tomada os aparelhos que não estiver usando.",
};
