import type { VariantData } from "./score";

export const VARIANTS: VariantData[] = [
  { instruction: "Musíte hned odejít k pacientovi. Co uděláte s počítačem?", toast: "🔔 Pokoj 6 – pacient volá", menuOrder: ["logout", "lock", "sleep", "restart", "shutdown"] },
  { instruction: "Musíte okamžitě odejít. Co uděláte s počítačem?", toast: "🚨 Resuscitace – chodba B", menuOrder: ["sleep", "shutdown", "logout", "lock", "restart"] },
  { instruction: "Vedoucí vás volá k sobě do kanceláře. Co uděláte s počítačem?", toast: "📞 Staniční sestra: přijďte prosím hned za mnou", menuOrder: ["lock", "logout", "restart", "sleep", "shutdown"] },
];
