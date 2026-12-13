export interface MemoryItem {
  id: number;
  title: string;
  date: string;
  caption: string;
  photo: string;
  placeholderPalette: [string, string, string];
  placeholderSymbol: string;
}

/**
 * All real photos, memories, confession and love letter are AES-256-GCM encrypted in public/vault.enc
 * and hydrated exclusively in-memory after entering the private passcode.
 */
export const PERSONAL_CONFIG = {
  recipientName: '亲爱的你',
  senderName: '你的星光',
  bgmPath: './audio/bgm.mp3',
  mountainReveal: {
    message: '',
    subtitle: '流星坠落的方向，也是我永远望向你的方向',
  },
  memories: [
    { id: 1, title: '记忆星光 01', date: '2026', caption: '', photo: '', placeholderPalette: ['#1e1b4b', '#6d28d9', '#f472b6'], placeholderSymbol: '✦' },
    { id: 2, title: '记忆星光 02', date: '2026', caption: '', photo: '', placeholderPalette: ['#0f172a', '#0284c7', '#c084fc'], placeholderSymbol: '☾' },
    { id: 3, title: '记忆星光 03', date: '2026', caption: '', photo: '', placeholderPalette: ['#064e3b', '#0d9488', '#5eead4'], placeholderSymbol: '✧' },
    { id: 4, title: '记忆星光 04', date: '2026', caption: '', photo: '', placeholderPalette: ['#3b0764', '#a855f7', '#fb7185'], placeholderSymbol: '❋' },
    { id: 5, title: '记忆星光 05', date: '2026', caption: '', photo: '', placeholderPalette: ['#082f49', '#2563eb', '#67e8f9'], placeholderSymbol: '❄' },
    { id: 6, title: '记忆星光 06', date: '2026', caption: '', photo: '', placeholderPalette: ['#312e81', '#7c3aed', '#f9a8d4'], placeholderSymbol: '✵' },
    { id: 7, title: '记忆星光 07', date: '2026', caption: '', photo: '', placeholderPalette: ['#172554', '#6366f1', '#f0abfc'], placeholderSymbol: '❅' },
    { id: 8, title: '记忆星光 08', date: '2026', caption: '', photo: '', placeholderPalette: ['#1e1b4b', '#db2777', '#fbcfe8'], placeholderSymbol: '♥' },
    { id: 9, title: '记忆星光 09', date: '2026', caption: '', photo: '', placeholderPalette: ['#042f2e', '#0891b2', '#c084fc'], placeholderSymbol: '★' },
  ] as MemoryItem[],
  loveLetter: {
    heading: '',
    dateLine: '2026 年圣诞夜 · 极光流星雨下',
    paragraphs: [] as string[],
    signature: '',
  },
};
