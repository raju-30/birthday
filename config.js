/**
 * ============================================================================
 * CENTRAL BIRTHDAY CONFIGURATION FILE
 * ============================================================================
 * Edit this file to customize the recipient's name, messages, photographs,
 * and music settings.
 */
window.BIRTHDAY_CONFIG = {
  // Name displayed in: "HAPPY BIRTHDAY, [NAME]!"
  recipientName: 'Ms. Reddy',

  // Conducted by / signature
  senderName: 'UCSR',

  // Browser tab / header title
  siteTitle: 'The Ultimate Birthday Test',

  // Main message shown under the Stage 10 headline
  heartfeltMessage:
    'Life is too short to be serious all the time. I hope your birthday is filled with happiness, laughter, unforgettable memories and slightly fewer annoying people like me.',

  // Stage 4 Question 2 ("Prove that you are a dog") reveal photo (1080 x 1919)
  dogProofPhoto: {
    url: 'https://apisgp1.pcloud.com/getpubthumb?code=XZ906DJZFFBNz4Qo3VJ75XjLvRv7l5B48OaCi2iYFMWuG5Ymc1fj&size=1080x1920&crop=0&type=jpg',
    width: 1080,
    height: 1919,
    alt: 'Official dog verification evidence',
  },

  // Stage 7 Mystery Boxes (Premium Loot Crates)
  lootBoxes: [
    {
      id: 1,
      title: 'Mystery Box 1',
      url: 'https://apisgp1.pcloud.com/getpubthumb?code=XZx06DJZO0i6wMKzU54spSLPYz57jLoJjpvqKqqOulMeCT8wBfCB&size=1080x1920&crop=0&type=jpg',
      width: 1080,
      height: 1920,
    },
    {
      id: 2,
      title: 'Mystery Box 2',
      url: 'https://apisgp1.pcloud.com/getpubthumb?code=XZP06DJZWm43hpdiOsLN5RqksxgPO46bBkXvb5TH0bcBcwyynHUb&size=720x1280&crop=0&type=jpg',
      width: 720,
      height: 1280,
    },
    {
      id: 3,
      title: 'Mystery Box 3',
      url: 'https://apisgp1.pcloud.com/getpubthumb?code=XZl06DJZHMxtnxTw5JbJ5fjM55MczujhAhOx9CkgjN1K1R2rbzdF&size=1080x1920&crop=0&type=jpg',
      width: 1080,
      height: 1920,
    },
  ],

  // Stage 10 Moments Worth Celebrating gallery photographs
  photos: [
    {
      id: 'moment-1',
      caption: 'NUV',
      imageUrl:
        'https://apisgp1.pcloud.com/getpubthumb?code=XZA06DJZvBUonfM1xKfB48zsBaBtxQEywbOH0GU7joEtthqPIHXk&size=2048x1152&crop=0&type=jpg',
      width: 3264,
      height: 1836,
    },
    {
      id: 'moment-2',
      caption: 'Fab Five',
      imageUrl:
        'https://apisgp1.pcloud.com/getpubthumb?code=XZT06DJZVP2WTMlq0D4Q2NXj3kMbO7uVN76W45AwBvOM0hLC3VV4&size=2048x1152&crop=0&type=jpg',
      width: 5712,
      height: 3213,
    },
    {
      id: 'moment-3',
      caption: 'Guddi Ms.Reddy',
      imageUrl:
        'https://apisgp1.pcloud.com/getpubthumb?code=XZV56DJZtadTWCsM5LhntbrLdJfXBuxDPIna9DFQ88aty6GWDkKV&size=1536x2048&crop=0&type=jpg',
      width: 3060,
      height: 4080,
    },
  ],

  // Stage 10 Claim Your Gift audio (embedded offline-safe Ogg/Opus from pCloud)
  giftAudioUrl: 'data:audio/ogg;base64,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',

  // Stage 9/10 Pre-Finale Dog CAPTCHA (8 dog images + 1 target pCloud photo)
  dogCaptcha: {
    targetUrl:
      'https://apisgp1.pcloud.com/getpubthumb?code=XZx06DJZO0i6wMKzU54spSLPYz57jLoJjpvqKqqOulMeCT8wBfCB&size=1080x1920&crop=0&type=jpg',
    decoyUrls: [
      'https://images.dog.ceo/breeds/brabancon/n02112706_2191.jpg',
      'https://images.dog.ceo/breeds/greyhound-italian/n02091032_458.jpg',
      'https://images.dog.ceo/breeds/mudi/yuno.1.jpg',
      'https://images.dog.ceo/breeds/springer-english/n02102040_1244.jpg',
      'https://images.dog.ceo/breeds/bulldog-boston/n02096585_11614.jpg',
      'https://images.dog.ceo/breeds/bouvier/n02106382_2715.jpg',
      'https://images.dog.ceo/breeds/bouvier/n02106382_1048.jpg',
      'https://images.dog.ceo/breeds/dachshund/dat.jpg',
    ],
  },

  // Music & sound settings
  music: {
    autoPlayOnFinale: true,
    customAudioUrl: '',
    volume: 0.35,
  },
};
