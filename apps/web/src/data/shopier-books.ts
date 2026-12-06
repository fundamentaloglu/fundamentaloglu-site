export interface ShopierBook {
  match: string;
  url: string;
  image?: string;
  details?: {
    tr: { series: string; genre: string; format: string; description: string };
    en: { series: string; genre: string; format: string; description: string };
  };
}

export const shopierBooks: ShopierBook[] = [
  {
    match: 'Nazifa',
    url: 'https://www.shopier.com/fundamentaloglu/53509440',
    details: {
      tr: { series: 'Zehra Serap Azbay · İlk basım: 2011, İstanbul · 207 sayfa', genre: 'Tarihi Roman', format: 'PDF (dijital kitap). Satın alma sonrası indirme bağlantısı e-postana gelir.', description: 'Sultanlar, paşalar, komutanlar anlattı. Şimdi sıra, bütün bunların ağırlığını omuzlarında taşıyan köylü kızda. Osmanlı’nın çöküşünden Cumhuriyet’in kuruluşuna uzanan yılları, Balkanlardan anavatana savrulan Nazifa’nın gözünden izliyoruz. Lirik, hüzünlü ve destansı bir ilk roman. Yazar: Zehra Serap Azbay. Yayıncı: Funda Mentaloğlu Dijital Yayıncılık.' },
      en: { series: 'Zehra Serap Azbay · First published 2011, Istanbul · 207 pages', genre: 'Historical Novel', format: 'PDF (digital book). After purchase, the download link is sent to your email.', description: 'Sultans, pashas and commanders have told their stories. Now it is the turn of the village girl who carried the weight of it all on her shoulders. We follow the years from the fall of the Ottoman Empire to the founding of the Republic through the eyes of Nazifa, swept from the Balkans to the homeland. A lyrical, sorrowful and epic first novel. Author: Zehra Serap Azbay. Publisher: Funda Mentaloğlu Digital Publishing.' }
    }
  },
  {
    match: 'Küfürsüz Aşklar',
    url: 'https://www.shopier.com/53515778',
    image: 'https://cdn.shopier.app/pictures_large/fundamentaloglu_79899b22ce75839218a61fafb7c29a7f.webp',
    details: {
      tr: {
        series: 'Funda Mentaloğlu Aşklar Serisi, 3. Kitap',
        genre: 'Romantik Komedi-Mizah',
        format: 'PDF dijital kitap',
        description: 'İçimde iki kadın var: biri komik, biri ağlak. Biri sevgiyle, öbürü korkuyla yaşıyor. Funda Mentaloğlu, aşkın ortasında içindeki bütün kadınlarla kavga ediyor ve seni de bu kavgaya davet ediyor. Gülmekten kendini alamayacağın, bir yandan da "bu benim" diyeceğin bir kitap.',
      },
      en: {
        series: 'Funda Mentaloğlu Love Series, Book 3',
        genre: 'Romantic Comedy',
        format: 'PDF digital book',
        description: 'Inside me there are two women: one funny, one weepy. One lives with love, the other with fear. In the midst of love, Funda Mentaloğlu fights with all the women inside her and invites you to join the fight. A book that will make you laugh out loud and say, "That’s me."',
      },
    },
  },
];

export function findShopierBook(title: string): ShopierBook | undefined {
  return shopierBooks.find(book => title.includes(book.match));
}
