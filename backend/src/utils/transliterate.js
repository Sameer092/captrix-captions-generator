import Sanscript from '@indic-transliteration/sanscript';

const DEVANAGARI = /[ऀ-ॿ]/;
export const hasDevanagari = (s) => DEVANAGARI.test(s);

/**
 * Convert Devanagari → natural-looking Hinglish in Latin script.
 *
 * We use the ITRANS scheme (closest to how people actually type Hinglish on
 * phones) and then post-process: lowercase everything, collapse the long-vowel
 * markers (`aa` instead of `A`, `ee` instead of `I`), and fix common digraphs.
 *
 * It's not perfect — there's no canonical romanization for Hindi — but it
 * reads much closer to natural Hinglish than IAST/HK output.
 */
export const devToHinglish = (text) => {
  if (!hasDevanagari(text)) return text;

  // Sanscript handles mixed-script strings: Latin chars are passed through.
  const itrans = Sanscript.t(text, 'devanagari', 'itrans');

  return itrans
    // ITRANS uses uppercase for long vowels; convert to doubled lowercase.
    .replace(/A/g, 'aa')
    .replace(/I/g, 'ee')
    .replace(/U/g, 'oo')
    .replace(/E/g, 'e')
    .replace(/O/g, 'o')
    // ITRANS retroflex/aspirated markers we don't want in casual Hinglish.
    .replace(/~N/g, 'n')
    .replace(/N\^/g, 'n')
    .replace(/\.n/g, 'n')
    .replace(/\.m/g, 'm')
    .replace(/H/g, 'h')
    .replace(/M/g, 'm')
    // Collapse repeated vowels triggered by combining + replacement.
    .replace(/aaa+/g, 'aa')
    .replace(/eee+/g, 'ee')
    .replace(/ooo+/g, 'oo')
    // Final lowercase pass for anything that survived.
    .toLowerCase()
    // Tidy any weird leftover markers.
    .replace(/\s+/g, ' ')
    .trim();
};
