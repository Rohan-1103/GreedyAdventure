export const displayCurrencies=['INR','USD','AED','THB','NPR','GBP','EUR','CAD','AUD','SGD'] as const;
export type DisplayCurrency=typeof displayCurrencies[number];
/** Honor explicit currency requests without making the model calculate exchange rates. */
export function currencyFromText(text:string):DisplayCurrency|null {
 const target=text.match(/\b(?:INR|USD|AED|THB|NPR|GBP|EUR|CAD|AUD|SGD)\s*(?:to|into|→|->)\s*(INR|USD|AED|THB|NPR|GBP|EUR|CAD|AUD|SGD)\b/i);
 if(target)return target[1].toUpperCase() as DisplayCurrency;
 const aliases:Record<DisplayCurrency,RegExp>={INR:/\binr\b|indian rupees?|₹/i,USD:/\busd\b|us dollars?/i,AED:/\baed\b|dirhams?/i,THB:/\bthb\b|thai baht/i,NPR:/\bnpr\b|nepalese rupees?/i,GBP:/\bgbp\b|british pounds?/i,EUR:/\beur\b|euros?/i,CAD:/\bcad\b|canadian dollars?/i,AUD:/\baud\b|australian dollars?/i,SGD:/\bsgd\b|singapore dollars?/i};
 const matches=displayCurrencies.filter(c=>aliases[c].test(text));return matches.length===1?matches[0]:null;
}
