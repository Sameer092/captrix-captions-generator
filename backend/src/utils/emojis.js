/**
 * Subtle auto-emoji: scans caption text for high-impact keywords (English
 * + Hinglish) and appends a relevant emoji. We cap at most 1 emoji per
 * caption-event to keep the look "creator polish" rather than "emoji bomb".
 *
 * The map is intentionally small and curated — generic words like "the",
 * "a", "is" etc. won't trigger anything. Add to it as you see misses in
 * real videos.
 */

// Each entry: regex (case-insensitive, word boundary) → emoji
const RULES = [
  // money / numbers
  [/\b(crore|crores|lakh|lakhs|million|millions|billion|billions|paise|paisa|money|amir|rich|cash|dollar)\b/i, '💰'],
  [/\b(perfect|perfectly|exact|exactly|hundred|sahi|theek|bilkul)\b/i, '💯'],

  // emotion / vibes
  [/\b(fire|lit|mast|zabardast|jhakaas|epic|amazing|awesome|insane|wild|crazy|pagal)\b/i, '🔥'],
  [/\b(love|pyaar|pyar|dil|heart|romance|romantic)\b/i, '❤️'],
  [/\b(haha|hahaha|lol|lmao|funny|hasi|comedy|joke|mazaa|maza)\b/i, '😂'],
  [/\b(wow|woah|kya|amazing|surprise|shock|chaunk)\b/i, '✨'],
  [/\b(boom|explode|dhamaka|blast)\b/i, '💥'],
  [/\b(mind|dimaag|brain|smart|genius|holyshit|mindblown)\b/i, '🤯'],

  // ideas / strategy
  [/\b(idea|soch|sochna|think|thinking|plan|strategy)\b/i, '💡'],
  [/\b(rocket|fast|tez|speed|launch|grow|growth|growing)\b/i, '🚀'],
  [/\b(secret|raaz|chupa|hidden|sneaky)\b/i, '🤫'],
  [/\b(win|winning|jeet|victory|champion|trophy|first)\b/i, '🏆'],
  [/\b(scam|fake|fraud|jhooth|jhuth|liar|cheat|cheater|gaddari)\b/i, '⚠️'],

  // social / greeting
  [/\b(hi|hello|hey|namaste|salaam|assalam|alaikum)\b/i, '👋'],
  [/\b(promise|kasam|trust|believe|yakeen|wada)\b/i, '🤝'],
  [/\b(party|celebrate|jashn|enjoy|enjoyed|enjoying)\b/i, '🎉'],
];

/**
 * Apply at-most-one emoji to a caption text. Returns the original text if
 * no rule matches. The emoji is appended as a separate token so it sits
 * cleanly next to the triggering word in the rendered caption.
 */
export const decorateText = (text) => {
  if (!text) return text;
  for (const [re, emoji] of RULES) {
    if (re.test(text)) return `${text} ${emoji}`;
  }
  return text;
};

/**
 * Decorate a list of words: appends the emoji to the FIRST matching word
 * in the list (so the emoji follows the trigger, not floating at the end).
 * Returns a new array; original is unchanged.
 */
export const decorateWords = (words) => {
  if (!Array.isArray(words) || words.length === 0) return words;
  for (const [re, emoji] of RULES) {
    for (let i = 0; i < words.length; i++) {
      if (re.test(words[i].text || words[i])) {
        const out = words.slice();
        if (typeof out[i] === 'string') {
          out[i] = `${out[i]} ${emoji}`;
        } else {
          out[i] = { ...out[i], text: `${out[i].text} ${emoji}` };
        }
        return out;
      }
    }
  }
  return words;
};
