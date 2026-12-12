const products = [
  {
    name: 'Premium CTV', firm: 'MNTN',
    aliases: ['CTV - MNTN (Premium Networks)'],
  },
  {
    name: 'OTT & PreRoll Blend', firm: 'iHeart',
    aliases: ['iHeart CTV & PreRoll', 'iHeart CTV + pre-roll bundle', 'iHeart OTT and preroll',
      'iHeart OTT/pre-roll', 'iHeart OTT/pre-roll blend', 'iHeart OTT & PreRoll Blend', 'OTT preroll blend',
      'CTV & PreRoll Blend', 'OTT & PreRoll Blend (Smart TV/Streaming/Web/Apps)',
      'CTV & PreRoll Blend (Smart TV & Streaming/Web/Apps)', 'CTV & PreRoll Blend (Smart TV/Streaming/Web/Apps)'],
  },
];

/** Match whole product names. Other OTT inventory can have a different vendor or rate. */
export function epic3DigitalProduct(clientId: string, placement: string): { name: string; firm: string } | null {
  if (clientId !== 'epic3') return null;
  const name = placement.trim().toLowerCase();
  for (const product of products) {
    if ([product.name, ...product.aliases].some(label => label.toLowerCase() === name)) {
      return {name:product.name, firm:product.firm};
    }
  }
  return null;
}
