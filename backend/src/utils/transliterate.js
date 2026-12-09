import Sanscript from '@indic-transliteration/sanscript';

const DEVANAGARI = /[ऀ-ॿ]/;
export const hasDevanagari = (s) => DEVANAGARI.test(s);

export const devToHinglish = (text) => {
  if (!hasDevanagari(text)) return text;

  const itrans = Sanscript.t(text, 'devanagari', 'itrans');

  return itrans
    .replace(/A/g, 'aa')
    .replace(/I/g, 'ee')
    .replace(/U/g, 'oo')
    .replace(/E/g, 'e')
    .replace(/O/g, 'o')
    .replace(/~N/g, 'n')
    .replace(/N\^/g, 'n')
    .replace(/\.n/g, 'n')
    .replace(/\.m/g, 'm')
    .replace(/H/g, 'h')
    .replace(/M/g, 'm')
    .replace(/aaa+/g, 'aa')
    .replace(/eee+/g, 'ee')
    .replace(/ooo+/g, 'oo')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
};
