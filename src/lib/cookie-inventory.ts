/*
 * Cookie & similar-technology inventory (technical audit, 12 Nov 2026).
 * Shown under the public Cookie Policy. Keep it matching the real setup:
 * add a row before adding any new tag, embed or storage key.
 */

type L = { en: string; ka: string }
export type CookieRow = {
  name: string
  provider: L
  purpose: L
  category: 'necessary' | 'functional' | 'analytics'
  duration: L
  party: 'first' | 'third'
  type: 'cookie' | 'localStorage' | 'sessionStorage'
}

export const COOKIE_INVENTORY: CookieRow[] = [
  {
    name: 'aura-consent',
    provider: { en: 'Aura Plus (auraplus.ge)', ka: 'Aura Plus (auraplus.ge)' },
    purpose: { en: 'Remembers your cookie choices and the policy version you saw.', ka: 'იმახსოვრებს თქვენს არჩევანს ქუქი-ფაილებზე და პოლიტიკის ვერსიას.' },
    category: 'necessary',
    duration: { en: 'Until you change your choice or clear browser data', ka: 'სანამ არჩევანს შეცვლით ან ბრაუზერის მონაცემებს წაშლით' },
    party: 'first',
    type: 'localStorage',
  },
  {
    name: 'aura-bookmarks',
    provider: { en: 'Aura Plus (auraplus.ge)', ka: 'Aura Plus (auraplus.ge)' },
    purpose: { en: 'Keeps Wellness Journal articles you chose to save. Created only when you press “Save”.', ka: 'ინახავს ჟურნალის სტატიებს, რომლებიც თავად შეინახეთ. იქმნება მხოლოდ „შენახვის“ დაჭერისას.' },
    category: 'necessary',
    duration: { en: 'Until you remove the articles or clear browser data', ka: 'სანამ სტატიებს წაშლით ან ბრაუზერის მონაცემებს გაასუფთავებთ' },
    party: 'first',
    type: 'localStorage',
  },
  {
    name: 'payload-token',
    provider: { en: 'Aura Plus (auraplus.ge)', ka: 'Aura Plus (auraplus.ge)' },
    purpose: { en: 'Keeps Aura Plus staff signed in to the management system. Not set for website visitors.', ka: 'Aura Plus-ის თანამშრომლების ავტორიზაცია მართვის სისტემაში. ვიზიტორებზე არ ვრცელდება.' },
    category: 'necessary',
    duration: { en: '8 hours', ka: '8 საათი' },
    party: 'first',
    type: 'cookie',
  },
  {
    name: 'ev:*',
    provider: { en: 'Aura Plus (auraplus.ge)', ka: 'Aura Plus (auraplus.ge)' },
    purpose: { en: 'Stops the same analytics event being counted twice. Only used if you allow analytics.', ka: 'ხელს უშლის ერთი და იმავე ანალიტიკური მოვლენის ორჯერ დათვლას. მხოლოდ ანალიტიკის დაშვებისას.' },
    category: 'analytics',
    duration: { en: 'Until you close the tab', ka: 'ჩანართის დახურვამდე' },
    party: 'first',
    type: 'sessionStorage',
  },
  {
    name: '_ga, _ga_<ID>',
    provider: { en: 'Google Analytics 4 (Google Ireland Ltd.)', ka: 'Google Analytics 4 (Google Ireland Ltd.)' },
    purpose: { en: 'Anonymous statistics about which pages are visited. IP anonymised, no advertising features. Loaded only after you allow analytics.', ka: 'ანონიმური სტატისტიკა გვერდების ნახვაზე. IP ანონიმიზებულია, სარეკლამო ფუნქციები გამორთულია. იტვირთება მხოლოდ ანალიტიკის დაშვების შემდეგ.' },
    category: 'analytics',
    duration: { en: 'Up to 2 years', ka: '2 წლამდე' },
    party: 'third',
    type: 'cookie',
  },
  {
    name: 'NID, AEC and similar',
    provider: { en: 'Google Maps (Google Ireland Ltd.)', ka: 'Google Maps (Google Ireland Ltd.)' },
    purpose: { en: 'Set by the embedded map on the contact page. The map loads only after you allow functional cookies.', ka: 'იყენებს საკონტაქტო გვერდზე ჩაშენებული რუკა. რუკა იტვირთება მხოლოდ ფუნქციური ქუქი-ფაილების დაშვების შემდეგ.' },
    category: 'functional',
    duration: { en: 'Up to 6 months', ka: '6 თვემდე' },
    party: 'third',
    type: 'cookie',
  },
]

export const COOKIE_TABLE_LABELS = {
  en: {
    title: 'Cookies and similar technologies we use',
    intro: 'This list reflects the technical audit of the website. We do not use marketing or advertising cookies. Online card payments open the bank’s own secure page, which is covered by the bank’s policy.',
    name: 'Name',
    provider: 'Provider',
    purpose: 'Purpose',
    category: 'Category',
    duration: 'Duration',
    party: 'First / third party',
    first: 'First party',
    third: 'Third party',
    cats: { necessary: 'Strictly necessary', functional: 'Functional', analytics: 'Analytics' },
    types: { cookie: 'Cookie', localStorage: 'Local storage', sessionStorage: 'Session storage' },
    change: 'Change cookie settings',
  },
  ka: {
    title: 'ქუქი-ფაილები და მსგავსი ტექნოლოგიები, რომლებსაც ვიყენებთ',
    intro: 'ეს სია ასახავს ვებგვერდის ტექნიკურ აუდიტს. მარკეტინგულ ან სარეკლამო ქუქი-ფაილებს არ ვიყენებთ. ბარათით ონლაინ გადახდა იხსნება ბანკის საკუთარ უსაფრთხო გვერდზე, რომელზეც ბანკის პოლიტიკა ვრცელდება.',
    name: 'დასახელება',
    provider: 'მომწოდებელი',
    purpose: 'მიზანი',
    category: 'კატეგორია',
    duration: 'ვადა',
    party: 'პირველი / მესამე მხარე',
    first: 'პირველი მხარე',
    third: 'მესამე მხარე',
    cats: { necessary: 'მკაცრად აუცილებელი', functional: 'ფუნქციური', analytics: 'ანალიტიკური' },
    types: { cookie: 'ქუქი-ფაილი', localStorage: 'ლოკალური მეხსიერება', sessionStorage: 'სესიის მეხსიერება' },
    change: 'ქუქი-ფაილების პარამეტრების შეცვლა',
  },
}
