/**
 * Client-supplied content for Aura Plus (EN + KA), transcribed from the client's
 * source documents: price lists (ENG/GEO), specialist bios, cookie policy, and the
 * booking / cancellation / refund / gift card policy.
 *
 * Plain data only; loaded by the CMS import script. Prices are in tetri (1 GEL = 100).
 */

export type L = { en: string; ka: string }
export type Block = { type: 'h2' | 'h3' | 'p'; text: string } | { type: 'ul' | 'ol'; items: string[] }
export type IconKind = 'consult' | 'waves' | 'cup' | 'drop' | 'face' | 'fascia' | 'stone' | 'hands' | 'child' | 'chair' | 'leaf' | 'spine' | 'foot' | 'sculpt' | 'aroma' | 'compress'
export type Experience = 'deep' | 'gentle' | 'restore' | 'face'

export const categories: { key: string; title: L; sortOrder: number }[] = [
  { key: "consultations", title: { en: "Consultations", ka: "კონსულტაცია" }, sortOrder: 1 },
  { key: "body-massage", title: { en: "Body & specialised massage", ka: "გამაჯანსაღებელი მასაჟი" }, sortOrder: 2 },
  { key: "lymphatic-myofascial", title: { en: "Lymphatic & myofascial therapies", ka: "ლიმფური და მიოფასციალური თერაპიები" }, sortOrder: 3 },
  { key: "therapeutic-paediatric", title: { en: "Therapeutic & paediatric massage", ka: "თერაპიული და პედიატრიული მასაჟი" }, sortOrder: 4 },
  { key: "facial", title: { en: "Facial procedures", ka: "სახის პროცედურები" }, sortOrder: 5 },
]

export const procedures: {
  slug: string; category: string; sortOrder: number
  title: L
  note: L | null
  summary: L
  options: [minutes: number, priceMinor: number][]
  icon: IconKind
  experience: Experience[]
  fourHands: boolean
  kind: 'consultation' | 'treatment'
}[] = [
  {
    slug: "physician-consultation", category: "consultations", sortOrder: 1,
    title: { en: "Physician consultation", ka: "ექიმის კონსულტაცია" },
    note: null,
    summary: {
      en: "A conversation with a physician to talk through your needs and choose a suitable treatment.",
      ka: "საუბარი ექიმთან თქვენი საჭიროებების განსახილველად და შესაფერისი პროცედურის შესარჩევად.",
    },
    options: [[30, 0]],
    icon: "consult", experience: ["restore"], fourHands: false, kind: "consultation",
  },
  {
    slug: "nutritionist-consultation", category: "consultations", sortOrder: 2,
    title: { en: "Nutritionist consultation", ka: "ნუტრიციოლოგის კონსულტაცია" },
    note: null,
    summary: {
      en: "A one-to-one session with a nutritionist to discuss your eating habits and daily routine.",
      ka: "ინდივიდუალური შეხვედრა ნუტრიციოლოგთან თქვენი კვების ჩვევებისა და დღის რეჟიმის განსახილველად.",
    },
    options: [[60, 10000]],
    icon: "consult", experience: ["restore"], fourHands: false, kind: "consultation",
  },
  {
    slug: "manual-therapist-consultation", category: "consultations", sortOrder: 3,
    title: { en: "Manual therapist consultation", ka: "მანუალური თერაპევტის კონსულტაცია" },
    note: null,
    summary: {
      en: "A consultation with a manual therapist, who looks at your posture and movement before any hands-on work is planned.",
      ka: "კონსულტაცია მანუალურ თერაპევტთან, რომელიც აფასებს თქვენს პოსტურასა და მოძრაობას, სანამ მანუალური მუშაობა დაიგეგმება.",
    },
    options: [[30, 5000]],
    icon: "consult", experience: ["restore"], fourHands: false, kind: "consultation",
  },
  {
    slug: "anticellulite-massage", category: "body-massage", sortOrder: 1,
    title: { en: "Anti-cellulite massage", ka: "ანტიცელულიტური მასაჟი" },
    note: null,
    summary: {
      en: "A brisk, focused body massage worked on the thighs, hips and other chosen areas.",
      ka: "ენერგიული, ფოკუსირებული სხეულის მასაჟი ბარძაყებზე, თეძოებსა და სხვა არჩეულ ზონებზე.",
    },
    options: [[60, 14000]],
    icon: "sculpt", experience: ["deep"], fourHands: false, kind: "treatment",
  },
  {
    slug: "vacuum-massage", category: "body-massage", sortOrder: 2,
    title: { en: "Vacuum massage", ka: "ვაკუუმ მასაჟი" },
    note: null,
    summary: {
      en: "A body massage using traditional glass cups that gently lift the skin and glide over it.",
      ka: "სხეულის მასაჟი ტრადიციული მინის ქილებით, რომლებიც კანს ნაზად აწევს და მასზე სრიალებს.",
    },
    options: [[60, 14000]],
    icon: "cup", experience: ["deep"], fourHands: false, kind: "treatment",
  },
  {
    slug: "modelling-four-hands-massage", category: "body-massage", sortOrder: 3,
    title: { en: "Modelling 4-hands massage", ka: "სხეულის მოდელირება 4 ხელში" },
    note: null,
    summary: {
      en: "A firm full-body massage with modelling techniques, performed in synchrony by two therapists.",
      ka: "ინტენსიური მასაჟი მოდელირების ტექნიკებით მთელ სხეულზე, რომელსაც სინქრონულად ასრულებს ორი თერაპევტი.",
    },
    options: [[60, 18000]],
    icon: "hands", experience: ["deep"], fourHands: true, kind: "treatment",
  },
  {
    slug: "targeted-zone-four-hands-massage", category: "body-massage", sortOrder: 4,
    title: { en: "Targeted zone 4-hands massage", ka: "პრობლემური ზონების კორექცია 4 ხელში" },
    note: null,
    summary: {
      en: "Two therapists work together on the specific areas of the body you choose.",
      ka: "ორი თერაპევტი ერთად მუშაობს სხეულის თქვენ მიერ არჩეულ კონკრეტულ ზონებზე.",
    },
    options: [[60, 15000]],
    icon: "hands", experience: ["deep"], fourHands: true, kind: "treatment",
  },
  {
    slug: "back-massage", category: "body-massage", sortOrder: 5,
    title: { en: "Back massage", ka: "ზურგის მასაჟი" },
    note: null,
    summary: {
      en: "A massage concentrated on the back, neck and shoulders.",
      ka: "მასაჟი, რომელიც ფოკუსირებულია ზურგზე, კისერსა და მხრებზე.",
    },
    options: [[45, 10000]],
    icon: "spine", experience: ["restore", "deep"], fourHands: false, kind: "treatment",
  },
  {
    slug: "classical-massage", category: "body-massage", sortOrder: 6,
    title: { en: "Classical massage", ka: "კლასიკური მასაჟი" },
    note: { en: "Full body & face or feet", ka: "მთლიანი სხეული და სახე ან ტერფი" },
    summary: {
      en: "A traditional full-body massage that can also include the face or the feet.",
      ka: "ტრადიციული მასაჟი მთელ სხეულზე, რომელიც შეიძლება ასევე მოიცავდეს სახეს ან ტერფებს.",
    },
    options: [[60, 14000]],
    icon: "waves", experience: ["gentle"], fourHands: false, kind: "treatment",
  },
  {
    slug: "peeling-massage", category: "body-massage", sortOrder: 7,
    title: { en: "Peeling massage", ka: "ფილინგ მასაჟი" },
    note: { en: "Coffee, chocolate, honey", ka: "ყავა, შოკოლადი, თაფლი" },
    summary: {
      en: "A body massage with a natural scrub of coffee, chocolate or honey.",
      ka: "სხეულის მასაჟი ყავის, შოკოლადის ან თაფლის ბუნებრივი სკრაბით.",
    },
    options: [[60, 14000]],
    icon: "leaf", experience: ["gentle"], fourHands: false, kind: "treatment",
  },
  {
    slug: "peeling-four-hands-massage", category: "body-massage", sortOrder: 8,
    title: { en: "Peeling 4-hands massage", ka: "ფილინგ მასაჟი 4 ხელში" },
    note: null,
    summary: {
      en: "A scrub massage with coffee, chocolate or honey, performed by two therapists at once.",
      ka: "ფილინგ მასაჟი ყავით, შოკოლადით ან თაფლით, რომელსაც ერთდროულად ასრულებს ორი თერაპევტი.",
    },
    options: [[60, 18000]],
    icon: "leaf", experience: ["gentle"], fourHands: true, kind: "treatment",
  },
  {
    slug: "deep-tissue-massage", category: "body-massage", sortOrder: 9,
    title: { en: "Deep tissue massage", ka: "ღრმა ქსოვილოვანი მასაჟი" },
    note: null,
    summary: {
      en: "A slow, firm massage that works through the deeper layers of muscle.",
      ka: "ნელი, ძლიერი მასაჟი, რომელიც კუნთების ღრმა შრეებზე მუშაობს.",
    },
    options: [[60, 14000]],
    icon: "spine", experience: ["deep"], fourHands: false, kind: "treatment",
  },
  {
    slug: "thai-yoga-rebozo-massage", category: "body-massage", sortOrder: 10,
    title: { en: "Thai yoga massage – Rebozo", ka: "ტაი მასაჟი" },
    note: null,
    summary: {
      en: "A massage that combines assisted Thai yoga stretches with rocking movements using a rebozo shawl.",
      ka: "მასაჟი, რომელიც აერთიანებს ტაილანდური იოგის გაჭიმვებსა და რებოზოს შალით შესრულებულ რწევით მოძრაობებს.",
    },
    options: [[60, 14000]],
    icon: "waves", experience: ["gentle", "restore"], fourHands: false, kind: "treatment",
  },
  {
    slug: "feet-and-hand-massage", category: "body-massage", sortOrder: 11,
    title: { en: "Feet and hand massage", ka: "ტერფებისა და მტევნების მასაჟი" },
    note: null,
    summary: {
      en: "An unhurried massage for the feet and hands.",
      ka: "აუჩქარებელი მასაჟი ტერფებისა და მტევნებისთვის.",
    },
    options: [[60, 14000]],
    icon: "foot", experience: ["gentle"], fourHands: false, kind: "treatment",
  },
  {
    slug: "hot-river-stone-four-hands-massage", category: "body-massage", sortOrder: 12,
    title: { en: "Hot river stone 4-hands massage", ka: "ცხელი ქვების მასაჟი 4 ხელში" },
    note: null,
    summary: {
      en: "A massage with warmed river stones, performed by two therapists working together.",
      ka: "მასაჟი გამთბარი მდინარის ქვებით, რომელსაც ერთად ასრულებს ორი თერაპევტი.",
    },
    options: [[60, 18000]],
    icon: "stone", experience: ["gentle"], fourHands: true, kind: "treatment",
  },
  {
    slug: "sultan-four-hands-massage", category: "body-massage", sortOrder: 13,
    title: { en: "Sultan 4-hands massage", ka: "სულთან მასაჟი 4 ხელში" },
    note: { en: "Aromatherapy", ka: "არომათერაპია" },
    summary: {
      en: "An aromatherapy massage with scented oils, performed in synchrony by two therapists.",
      ka: "არომათერაპიული მასაჟი სურნელოვანი ზეთებით, რომელსაც სინქრონულად ასრულებს ორი თერაპევტი.",
    },
    options: [[60, 18000]],
    icon: "aroma", experience: ["gentle"], fourHands: true, kind: "treatment",
  },
  {
    slug: "luxury-algae-massage", category: "body-massage", sortOrder: 14,
    title: { en: "Luxury algae massage", ka: "ალგა მასაჟი" },
    note: null,
    summary: {
      en: "A two-hour body massage using algae-based products.",
      ka: "ორსაათიანი სხეულის მასაჟი წყალმცენარეებზე დამზადებული საშუალებებით.",
    },
    options: [[120, 28000]],
    icon: "leaf", experience: ["gentle"], fourHands: false, kind: "treatment",
  },
  {
    slug: "lymphatic-body-sculpt", category: "lymphatic-myofascial", sortOrder: 1,
    title: { en: "Lymphatic body sculpt", ka: "მთლიანი სხეულის ლიმფოდრენაჟი" },
    note: null,
    summary: {
      en: "A whole-body lymphatic drainage massage with light, rhythmic strokes.",
      ka: "მთლიანი სხეულის ლიმფოდრენაჟული მასაჟი მსუბუქი, რიტმული მოძრაობებით.",
    },
    options: [[60, 14000]],
    icon: "drop", experience: ["restore", "gentle"], fourHands: false, kind: "treatment",
  },
  {
    slug: "lymphatic-body-face-sculpt", category: "lymphatic-myofascial", sortOrder: 2,
    title: { en: "Lymphatic body & face sculpt", ka: "სხეულისა და სახის ლიმფოდრენაჟი" },
    note: null,
    summary: {
      en: "Lymphatic drainage massage for the whole body and the face in one longer session.",
      ka: "ლიმფოდრენაჟული მასაჟი მთელი სხეულისა და სახისთვის ერთ, უფრო ხანგრძლივ სეანსში.",
    },
    options: [[90, 21000]],
    icon: "drop", experience: ["restore", "face"], fourHands: false, kind: "treatment",
  },
  {
    slug: "targeted-myofascial-sculpting", category: "lymphatic-myofascial", sortOrder: 3,
    title: { en: "Targeted myofascial sculpting", ka: "ადგილობრივი მიოფასციალური მასაჟი" },
    note: { en: "Focused on specific body areas", ka: "ფოკუსირებული კონკრეტულ ზონებზე" },
    summary: {
      en: "Myofascial massage focused on the specific body areas you choose.",
      ka: "მიოფასციალური მასაჟი, რომელიც ფოკუსირებულია სხეულის თქვენ მიერ არჩეულ კონკრეტულ ზონებზე.",
    },
    options: [[60, 16000]],
    icon: "sculpt", experience: ["deep"], fourHands: false, kind: "treatment",
  },
  {
    slug: "upper-body-myofascial-massage", category: "lymphatic-myofascial", sortOrder: 4,
    title: { en: "Upper body myofascial massage", ka: "ზედა ტანის მიოფასციალური მასაჟი" },
    note: null,
    summary: {
      en: "Myofascial massage for the back, shoulders, neck and arms.",
      ka: "მიოფასციალური მასაჟი ზურგის, მხრების, კისრისა და ხელებისთვის.",
    },
    options: [[60, 14000]],
    icon: "fascia", experience: ["deep"], fourHands: false, kind: "treatment",
  },
  {
    slug: "myofascial-massage", category: "lymphatic-myofascial", sortOrder: 5,
    title: { en: "Myofascial massage", ka: "მიოფასციალური მასაჟი" },
    note: null,
    summary: {
      en: "A full-body massage that works slowly through the muscles and connective tissue (fascia).",
      ka: "მთელი სხეულის მასაჟი, რომელიც ნელა მუშაობს კუნთებსა და შემაერთებელ ქსოვილზე (ფასციაზე).",
    },
    options: [[90, 21000]],
    icon: "fascia", experience: ["deep", "restore"], fourHands: false, kind: "treatment",
  },
  {
    slug: "chair-massage", category: "therapeutic-paediatric", sortOrder: 1,
    title: { en: "Chair massage", ka: "სკამზე მასაჟი" },
    note: null,
    summary: {
      en: "A seated massage on a special chair, worked on the back, neck and shoulders.",
      ka: "მასაჟი სპეციალურ სკამზე მჯდომარე მდგომარეობაში, ზურგზე, კისერსა და მხრებზე.",
    },
    options: [[60, 10000]],
    icon: "chair", experience: ["restore"], fourHands: false, kind: "treatment",
  },
  {
    slug: "therapeutic-massage-kinesiotherapy", category: "therapeutic-paediatric", sortOrder: 2,
    title: { en: "Therapeutic massage with kinesiotherapy", ka: "სპეც-მასაჟი კინეზიოთერაპიით" },
    note: { en: "Exercises", ka: "ვარჯიშები" },
    summary: {
      en: "A therapeutic massage combined with guided movement exercises.",
      ka: "სამკურნალო მასაჟი, რომელსაც ერთვის სპეციალისტის ხელმძღვანელობით შესრულებული ვარჯიშები.",
    },
    options: [[60, 10000]],
    icon: "spine", experience: ["restore"], fourHands: false, kind: "treatment",
  },
  {
    slug: "paediatric-massage", category: "therapeutic-paediatric", sortOrder: 3,
    title: { en: "Specialised paediatric massage", ka: "სამკურნალო მასაჟი" },
    note: { en: "Children aged 0–14", ka: "მოზარდები 0–14 წლამდე" },
    summary: {
      en: "A massage adapted for children aged 0–14, given by a specialist in children’s massage.",
      ka: "0–14 წლის ბავშვებზე მორგებული მასაჟი, რომელსაც ატარებს საბავშვო მასაჟის სპეციალისტი.",
    },
    options: [[60, 7500]],
    icon: "child", experience: ["gentle", "restore"], fourHands: false, kind: "treatment",
  },
  {
    slug: "manual-lymphatic-drainage", category: "therapeutic-paediatric", sortOrder: 4,
    title: { en: "Manual lymphatic drainage", ka: "ლიმფის მანუალური დრენაჟი" },
    note: { en: "Post-oncology care", ka: "პოსტ ოპერაციული, ონკოლოგია" },
    summary: {
      en: "A gentle manual lymphatic drainage session, also offered as part of post-operative and post-oncology care.",
      ka: "ნაზი მანუალური ლიმფოდრენაჟის სეანსი, რომელიც ასევე ტარდება პოსტოპერაციული და პოსტონკოლოგიური მოვლის ფარგლებში.",
    },
    options: [[60, 7500]],
    icon: "drop", experience: ["restore", "gentle"], fourHands: false, kind: "treatment",
  },
  {
    slug: "limb-compression-therapy", category: "therapeutic-paediatric", sortOrder: 5,
    title: { en: "Limb compression therapy", ka: "კომპრესიული გადახვევა" },
    note: null,
    summary: {
      en: "A short session of compression bandaging for the arms or legs.",
      ka: "ხელების ან ფეხების კომპრესიული გადახვევის მოკლე სეანსი.",
    },
    options: [[20, 1000]],
    icon: "compress", experience: ["restore"], fourHands: false, kind: "treatment",
  },
  {
    slug: "facial-classical-massage", category: "facial", sortOrder: 1,
    title: { en: "Facial classical massage", ka: "სახის კლასიკური მასაჟი" },
    note: null,
    summary: {
      en: "A classic facial massage with smooth, unhurried strokes.",
      ka: "სახის კლასიკური მასაჟი რბილი, აუჩქარებელი მოძრაობებით.",
    },
    options: [[30, 10000]],
    icon: "face", experience: ["face", "gentle"], fourHands: false, kind: "treatment",
  },
  {
    slug: "facial-lymphatic-drainage", category: "facial", sortOrder: 2,
    title: { en: "Facial lymphatic drainage", ka: "სახის ლიმფოდრენაჟული მასაჟი" },
    note: null,
    summary: {
      en: "A light, rhythmic lymphatic drainage massage for the face.",
      ka: "სახის მსუბუქი, რიტმული ლიმფოდრენაჟული მასაჟი.",
    },
    options: [[30, 10000]],
    icon: "drop", experience: ["face", "gentle"], fourHands: false, kind: "treatment",
  },
  {
    slug: "facial-lifting-massage", category: "facial", sortOrder: 3,
    title: { en: "Facial lifting massage", ka: "სახის ლიფტინგ მასაჟი" },
    note: null,
    summary: {
      en: "A facial massage using lifting techniques.",
      ka: "სახის მასაჟი ლიფტინგის ტექნიკებით.",
    },
    options: [[30, 10000]],
    icon: "face", experience: ["face"], fourHands: false, kind: "treatment",
  },
  {
    slug: "nefertiti-massage", category: "facial", sortOrder: 4,
    title: { en: "Nefertiti massage", ka: "მასაჟი “ნეფერტიტი”" },
    note: { en: "Face, neck, shoulders & scalp", ka: "სახე, კისერი, დეკოლტე, თავი" },
    summary: {
      en: "A massage for the face, neck, shoulders and scalp.",
      ka: "მასაჟი სახის, კისრის, მხრებისა და თავის კანისთვის.",
    },
    options: [[60, 14000]],
    icon: "face", experience: ["face", "gentle"], fourHands: false, kind: "treatment",
  },
  {
    slug: "buccal-lifting-massage", category: "facial", sortOrder: 5,
    title: { en: "Buccal lifting massage", ka: "ბუკალური ლიფტინგ მასაჟი" },
    note: null,
    summary: {
      en: "A facial lifting massage that includes work from inside the cheeks.",
      ka: "სახის ლიფტინგ მასაჟი, რომელიც მოიცავს ლოყების შიგნიდან მუშაობას.",
    },
    options: [[45, 10000]],
    icon: "face", experience: ["face", "deep"], fourHands: false, kind: "treatment",
  },
  {
    slug: "myofascial-facial-massage", category: "facial", sortOrder: 6,
    title: { en: "Myofascial facial massage", ka: "სახის მიოფასციალური მასაჟი" },
    note: null,
    summary: {
      en: "A facial massage that works through the muscles and fascia of the face.",
      ka: "სახის მასაჟი, რომელიც მუშაობს სახის კუნთებსა და ფასციაზე.",
    },
    options: [[60, 14000], [90, 21000]],
    icon: "fascia", experience: ["face"], fourHands: false, kind: "treatment",
  },
]

export const specialists: {
  slug: string; sortOrder: number; isFounder: boolean
  name: L; role: L
  yearsAtAura: number; experienceYears: number
  highlights: L
  bio: { en: string[]; ka: string[] }
  treatments: string[]
  offersConsultation: boolean
  photo: string | null
}[] = [
  {
    slug: "rusudan-mermanishvili", sortOrder: 1, isFounder: true,
    name: { en: "Rusudan Mermanishvili", ka: "რუსუდან მერმანიშვილი" },
    role: { en: "AuraPlus Founder • General Practitioner", ka: "AuraPlus-ის დამფუძნებელი • ზოგადი პროფილის ექიმი" },
    yearsAtAura: 20, experienceYears: 40,
    highlights: {
      en: "President of the Georgian Massage and Preventive Medicine Association • Vacuum therapy • Reflexotherapy • Aesthetic medicine",
      ka: "საქართველოს მასაჟისა და პრევენციული მედიცინის ასოციაციის პრეზიდენტი • ვაკუუმ-თერაპია • რეფლექსოთერაპია • ესთეტიკური მედიცინა",
    },
    bio: {
      en: [
        "Rusudan Mermanishvili is a general practitioner, the founder of AuraPlus, and the President of the Georgian Massage and Preventive Medicine Association. She has 40 years of professional experience and has led AuraPlus’s professional and therapeutic direction since founding the centre in 2006.",
        "Since 2014, Rusudan has served as President of the Georgian Massage and Preventive Medicine Association. Her professional areas include reflexotherapy, cardiology, nutrition, aesthetic medicine and vacuum therapy.",
        "Rusudan is an international expert in massage technologies and an educator with international experience. She also leads Georgia’s national massage-training programme. Her work brings together medical knowledge, extensive practical experience and the advancement of modern massage technologies.",
      ],
      ka: [
        "რუსუდან მერმანიშვილი არის ზოგადი პროფილის ექიმი, AuraPlus-ის დამფუძნებელი და საქართველოს მასაჟისა და პრევენციული მედიცინის ასოციაციის პრეზიდენტი. მას აქვს 40-წლიანი პროფესიული გამოცდილება და AuraPlus-ის დაარსებიდან, 2006 წლიდან, ხელმძღვანელობს ცენტრის პროფესიულ განვითარებასა და თერაპიულ მიმართულებას.",
        "2014 წლიდან რუსუდანი არის საქართველოს მასაჟისა და პრევენციული მედიცინის ასოციაციის პრეზიდენტი. მისი სპეციალიზაცია მოიცავს რეფლექსოთერაპიას, კარდიოლოგიას, ნუტრიციოლოგიას, ესთეტიკურ მედიცინასა და ვაკუუმ-თერაპიას.",
        "რუსუდან მერმანიშვილი არის მასაჟის ტექნოლოგიების საერთაშორისო ექსპერტი და საერთაშორისო გამოცდილების მქონე პედაგოგი. იგი ასევე ხელმძღვანელობს საქართველოში მასაჟის შესწავლის სახელმწიფო პროგრამას. მისი საქმიანობა აერთიანებს სამედიცინო ცოდნას, მრავალწლიან პრაქტიკას და თანამედროვე მასაჟის ტექნოლოგიების განვითარებას.",
      ],
    },
    treatments: ["vacuum-massage"],
    offersConsultation: false,
    photo: "rusudan-mermanishvili.jpg",
  },
  {
    slug: "nana-kuparashvili", sortOrder: 2, isFounder: false,
    name: { en: "Nana Kuparashvili", ka: "ნანა ქუფარაშვილი" },
    role: { en: "Massage Therapist and Trainer", ka: "მასაჟის თერაპევტი და ტრენერი" },
    yearsAtAura: 9, experienceYears: 9,
    highlights: {
      en: "Therapeutic, rehabilitation, sports and aesthetic massage • Manual lymphatic drainage • Deep tissue massage",
      ka: "სამკურნალო, სარეაბილიტაციო, სპორტული და ესთეტიკური მასაჟი • მანუალური ლიმფოდრენაჟი • ღრმა ქსოვილოვანი მასაჟი",
    },
    bio: {
      en: [
        "Nana Kuparashvili is a professional massage therapist and trainer with nine years of professional experience. She has been part of the AuraPlus team for nine years and is a member of the Georgian Massage and Preventive Medicine Association.",
        "Nana specialises in therapeutic, rehabilitation, sports and aesthetic massage, as well as manual lymphatic drainage, deep tissue massage, cosmetic massage and children’s massage. Her experience also includes kinesiotherapy, physiotherapy and manual therapy. She received her professional education at the Avani Massage School and Panacea College.",
        "Her professional achievements include winning the Freestyle category at Georgia’s first Massage Techniques Championship in 2018, first place in the Spa Massage category at the Italian Massage Championship in the same year, and becoming the overall champion of the Armenian Massage Championship in 2022. In 2024, Nana was invited to serve as a jury member at the second Georgian and seventh Eurasian Massage Techniques Championship.",
        "Today, she also leads masterclasses in manual lymphatic drainage and shares her practical experience with other specialists. For Nana, high-quality massage means knowledge, precision, responsibility and care tailored to every client.",
      ],
      ka: [
        "ნანა ქუფარაშვილი პროფესიონალი მასაჟის თერაპევტი და ტრენერია, რომელსაც 9-წლიანი პროფესიული გამოცდილება აქვს და 9 წელია AuraPlus-ის გუნდში მუშაობს. იგი საქართველოს მასაჟისა და პრევენციული მედიცინის ასოციაციის წევრია.",
        "ნანა სპეციალიზდება სამკურნალო, სარეაბილიტაციო, სპორტულ და ესთეტიკურ მასაჟში, ასევე მანუალურ ლიმფოდრენაჟში, ღრმა ქსოვილოვან, კოსმეტიკურ და საბავშვო მასაჟში. მისი პრაქტიკა ასევე მოიცავს კინეზოთერაპიას, ფიზიოთერაპიასა და მანუალურ თერაპიას. პროფესიული განათლება მიღებული აქვს მასაჟის სკოლა „ავანში“ და კოლეჯ „პანაცეაში“.",
        "მის პროფესიულ მიღწევებს შორისაა 2018 წელს საქართველოში მასაჟის ტექნიკების პირველ ჩემპიონატზე „თავისუფალი სტილის“ ნომინაციაში გამარჯვება, იმავე წელს იტალიის მასაჟის ჩემპიონატზე „სპა მასაჟის“ ნომინაციაში პირველი ადგილი და 2022 წელს სომხეთის მასაჟის ჩემპიონატზე აბსოლუტური ჩემპიონის ტიტული. 2024 წელს ნანა მიწვეული იყო მასაჟის ტექნიკების მეორე ქართულ და მეშვიდე ევრაზიულ ჩემპიონატზე ჟიურის წევრად.",
        "დღეს იგი ასევე ატარებს მანუალური ლიმფოდრენაჟის მასტერკლასებს და საკუთარ გამოცდილებას სხვა სპეციალისტებს უზიარებს. ნანასთვის ხარისხიანი მასაჟი ნიშნავს ცოდნას, სიზუსტეს, პასუხისმგებლობასა და თითოეულ კლიენტზე ინდივიდუალურად მორგებულ ზრუნვას.",
      ],
    },
    treatments: ["manual-lymphatic-drainage", "deep-tissue-massage"],
    offersConsultation: false,
    photo: "nana-kuparashvili.jpg",
  },
  {
    slug: "nazi-borashvili", sortOrder: 3, isFounder: false,
    name: { en: "Nazi Borashvili", ka: "ნაზი ბორაშვილი" },
    role: { en: "Physical Medicine and Rehabilitation Specialist • Massage Expert", ka: "ფიზიკური მედიცინისა და რეაბილიტაციის სპეციალისტი • მასაჟის ექსპერტი" },
    yearsAtAura: 18, experienceYears: 18,
    highlights: {
      en: "Therapeutic and corrective massage • Deep tissue massage • Trigger-point deactivation • Facial lifting massage • Children’s massage • Synchronised massage",
      ka: "სამკურნალო და საკორექციო მასაჟი • ღრმა ქსოვილოვანი მასაჟი • ტრიგერული წერტილების დეაქტივაცია • სახის ლიფტინგ-მასაჟი • საბავშვო მასაჟი • სინქრონული მასაჟი",
    },
    bio: {
      en: [
        "Nazi Borashvili is a Physical Medicine and Rehabilitation Specialist, massage therapist and massage expert. She has 18 years of professional experience and has been part of the AuraPlus team for 18 years. She is also a member of the Georgian Massage and Preventive Medicine Association.",
        "Her main areas of practice include therapeutic and corrective massage, deep tissue massage, trigger-point deactivation, classical and relaxation massage, classical facial massage and facial lifting massage, specialised massage for children and adults, therapeutic exercise and synchronised massage.",
        "Nazi studied at the Faculty of Physical Medicine and Rehabilitation at Tbilisi State Medical University and at the Marina Aptsiauri School, specialising in therapeutic massage and therapeutic exercise. She holds professional certificates in a range of massage and therapy disciplines.",
        "Alongside her clinical work, Nazi teaches massage at college level, sharing her professional knowledge and long-standing practical experience with students.",
      ],
      ka: [
        "ნაზი ბორაშვილი არის ფიზიკური მედიცინისა და რეაბილიტაციის სპეციალისტი, მასაჟის თერაპევტი და მასაჟის ექსპერტი. მას აქვს 18-წლიანი პროფესიული გამოცდილება და 18 წელია AuraPlus-ის გუნდში მუშაობს. იგი საქართველოს მასაჟისა და პრევენციული მედიცინის ასოციაციის წევრია.",
        "ნაზის ძირითადი მიმართულებებია სამკურნალო და საკორექციო მასაჟი, ღრმა ქსოვილოვანი მასაჟი, ტრიგერული წერტილების დეაქტივაცია, კლასიკური და რელაქსაციური მასაჟი, სახის კლასიკური და ლიფტინგ-მასაჟი, საბავშვო და მოზრდილთა სპეციალიზებული მასაჟი, სამკურნალო ვარჯიშები და სინქრონული მასაჟი.",
        "მან განათლება მიიღო თბილისის სახელმწიფო სამედიცინო უნივერსიტეტის ფიზიკური მედიცინისა და რეაბილიტაციის ფაკულტეტზე, ასევე მარინა აფციაურის სახელობის სკოლაში სამკურნალო მასაჟისა და სამკურნალო ვარჯიშის მიმართულებით. ნაზის აქვს პროფესიული სერტიფიკატები მასაჟისა და თერაპიის სხვადასხვა მიმართულებით.",
        "პრაქტიკულ საქმიანობასთან ერთად ნაზი ეწევა პედაგოგიურ საქმიანობასაც — ასწავლის კოლეჯში და სტუდენტებს უზიარებს თავის ცოდნასა და მრავალწლიან გამოცდილებას.",
      ],
    },
    treatments: ["deep-tissue-massage", "classical-massage", "facial-classical-massage", "facial-lifting-massage", "paediatric-massage"],
    offersConsultation: false,
    photo: "nazi-borashvili.jpg",
  },
  {
    slug: "sofio-biniashvili", sortOrder: 4, isFounder: false,
    name: { en: "Sofio Biniashvili", ka: "სოფიო ბინიაშვილი" },
    role: { en: "Massage Therapist and Lecturer", ka: "მასაჟის თერაპევტი და ლექტორი" },
    yearsAtAura: 18, experienceYears: 19,
    highlights: {
      en: "Therapeutic, spa-relaxation and corrective massage • Deep tissue and myofascial techniques • Facial lifting massage • Synchronised massage",
      ka: "სამკურნალო, სპა-რელაქსაციური და საკორექციო მასაჟი • ღრმა ქსოვილოვანი და მიოფასციური ტექნიკები • სახის ლიფტინგ-მასაჟი • სინქრონული მასაჟი",
    },
    bio: {
      en: [
        "Sofio Biniashvili is a massage therapist and lecturer with 19 years of professional experience, including 18 years at AuraPlus. She combines therapeutic, aesthetic and relaxation approaches to create treatments tailored to each client.",
        "Her areas of expertise include therapeutic, spa-relaxation and corrective massage; deep tissue and myofascial techniques; body myofascial chiromassage; Manual Liposuction techniques; facial massage; facial lifting massage; and synchronised massage.",
        "Sofio completed a one-year professional programme at the Tbilisi Balneological Resort and a nursing programme at the State Medical University. She has completed specialist training in body myofascial chiromassage, Manual Liposuction techniques and facial massage.",
        "She is a medallist in a professional facial massage championship and remains committed to developing new techniques and contemporary approaches. Sofio also teaches at Panacea and Inter Business Academy.",
      ],
      ka: [
        "სოფიო ბინიაშვილი არის მასაჟის თერაპევტი და ლექტორი, რომელსაც აქვს 19-წლიანი პროფესიული გამოცდილება და 18 წელია AuraPlus-ის გუნდში მუშაობს. იგი აერთიანებს თერაპიულ, ესთეტიკურ და რელაქსაციურ მიდგომებს, რათა თითოეულ კლიენტს ინდივიდუალურად მორგებული პროცედურა შესთავაზოს.",
        "მისი სპეციალიზაცია მოიცავს სამკურნალო, სპა-რელაქსაციურ და საკორექციო მასაჟს, ღრმა ქსოვილოვან და მიოფასციურ ტექნიკებს, სხეულის მიოფასციურ ჰირომასაჟს, Manual Liposuction-ის ტექნიკას, სახის მასაჟსა და სახის ლიფტინგ-მასაჟს. სოფიო ასევე ასრულებს სინქრონულ მასაჟს.",
        "სოფიოს დასრულებული აქვს თბილისის ბალნეოლოგიური კურორტის ერთწლიანი პროფესიული პროგრამა და სახელმწიფო სამედიცინო უნივერსიტეტის საექთნო მიმართულება. მას გავლილი აქვს სპეციალიზებული კურსები სხეულის მიოფასციურ ჰირომასაჟში, Manual Liposuction-ის ტექნიკაში და სახის მასაჟის მიმართულებით.",
        "იგი არის სახის მასაჟის პროფესიული ჩემპიონატის მედალოსანი და მუდმივად ზრუნავს ახალი ტექნიკებისა და თანამედროვე მიდგომების განვითარებაზე. სოფიო ასევე ლექტორია „პანაცეასა“ და „ინტერ ბიზნეს აკადემიაში“.",
      ],
    },
    treatments: ["deep-tissue-massage", "myofascial-massage", "facial-lifting-massage"],
    offersConsultation: false,
    photo: "sofio-biniashvili.jpg",
  },
  {
    slug: "tinatin-malakshanidze", sortOrder: 5, isFounder: false,
    name: { en: "Tinatin Malakshanidze", ka: "თინათინ მალაქშანიძე" },
    role: { en: "Manual Lymphatic Drainage Specialist", ka: "მანუალური ლიმფოდრენაჟის სპეციალისტი" },
    yearsAtAura: 9, experienceYears: 15,
    highlights: {
      en: "Manual lymphatic drainage • Post-operative care for patients with lymphostasis • Myofascial lifting • Facial lifting massage",
      ka: "მანუალური ლიმფოდრენაჟი • პოსტოპერაციული მოვლა ლიმფოსტაზის მქონე პაციენტებისთვის • მიოფასციური ლიფტინგი • სახის ლიფტინგ-მასაჟი",
    },
    bio: {
      en: [
        "Tinatin Malakshanidze is a Manual Lymphatic Drainage Specialist with 15 years of professional experience, including nine years at AuraPlus. Her approach is based on safe, gentle and individually tailored care.",
        "Her main areas of practice include manual lymphatic drainage, post-operative care for patients with lymphostasis, body myofascial massage and myofascial lifting, facial massage and facial lifting massage. She also works with body chiromassage, visceral massage and defibrosing abdominal massage techniques.",
        "Tinatin completed her nursing medical college education in 1990. In 2011, she completed a full course in acupressure, classical Swedish massage, children’s massage, hygienic massage, cosmetic massage and self-massage. In 2016–2017, she completed a continuing medical education programme in anti-swelling complex therapy and manual lymphatic drainage.",
        "Her further training includes rhythmic massage according to the Wegman Hauschka method, anti-swelling therapeutic complex training in Germany with Joachim Winter, facial 3D massage, Nefertiti facial massage, body myofascial massage, manual liposuction and visceral massage. In 2018, Tinatin won the Wisdom and Experience category at Georgia’s first Open Championship in Massage Technologies.",
      ],
      ka: [
        "თინათინ მალაქშანიძე არის მანუალური ლიმფოდრენაჟის სპეციალისტი, რომელსაც აქვს 15-წლიანი პროფესიული გამოცდილება და 9 წელია AuraPlus-ის გუნდში მუშაობს. მისი პროფესიული მიდგომა ეფუძნება უსაფრთხო, ნაზ და ინდივიდუალურად მორგებულ ზრუნვას.",
        "თინათინის ძირითადი მიმართულებებია მანუალური ლიმფოდრენაჟი, პოსტოპერაციული მოვლა ლიმფოსტაზის მქონე პაციენტებისთვის, სხეულის მიოფასციური მასაჟი და მიოფასციური ლიფტინგი, სახის მასაჟი და სახის ლიფტინგ-მასაჟი. იგი ასევე ფლობს სხეულის ჰირომასაჟის, ვისცერალური მასაჟისა და დეფიბროზიული მუცლის მასაჟის ტექნიკებს.",
        "1990 წელს მან დაასრულა საექთნო სამედიცინო ტექნიკუმი. 2011 წელს გაიარა წერტილოვანი, კლასიკური, საბავშვო, ჰიგიენური, კოსმეტიკური და თვითმასაჟის სრული კურსი. 2016–2017 წლებში დაასრულა უწყვეტი სამედიცინო განათლების პროგრამა „შეშუპების საწინააღმდეგო კომპლექსური თერაპია — ლიმფის მანუალური დრენაჟი“.",
        "თინათინს ასევე გავლილი აქვს რიტმული მასაჟის კურსი Wegman Hauschka-ს მეთოდით, გერმანიაში იოხიმ ვინტერთან შეშუპების საწინააღმდეგო თერაპიული კომპლექსის კურსი, ასევე სახის 3D მასაჟის, ნეფერტიტის, სხეულის მიოფასციური, მანუალური ლიპოსაქციისა და ვისცერალური მასაჟის სემინარები. 2018 წელს მასაჟის ტექნოლოგიების პირველ ღია ჩემპიონატზე გაიმარჯვა ნომინაციაში „სიბრძნე და გამოცდილება“.",
      ],
    },
    treatments: ["manual-lymphatic-drainage", "myofascial-massage", "facial-lifting-massage", "nefertiti-massage"],
    offersConsultation: false,
    photo: "tinatin-malakshanidze.jpg",
  },
  {
    slug: "natia-amiranashvili", sortOrder: 6, isFounder: false,
    name: { en: "Natia Amiranashvili", ka: "ნათია ამირანაშვილი" },
    role: { en: "Massage Therapist", ka: "მასაჟის თერაპევტი" },
    yearsAtAura: 6, experienceYears: 9,
    highlights: {
      en: "Anti-cellulite, classic, head and vertebral massage • Synchronised massage",
      ka: "ანტიცელულიტური, კლასიკური, თავისა და ვერტებრალური მასაჟი • სინქრონული მასაჟი",
    },
    bio: {
      en: [
        "Natia Amiranashvili is a massage therapist with nine years of professional experience, including six years at AuraPlus. In 2017, she completed a programme in balneological classical massage therapy and has continued to develop her practical knowledge and skills ever since.",
        "Her main areas of practice include anti-cellulite, classical, head and vertebral massage, as well as synchronised massage performed by two therapists. Natia has completed specialist training in body-release techniques with Agnesa Kisaeva, head massage with Elena Zemskova, vertebral massage with Alexander Bilkevich, and muscular anatomy with Guram Khutsishvili.",
        "In 2024, she participated in the Massage World Championship held in Georgia. Natia’s approach is based on precision, an understanding of individual body needs, and attentive, results-focused care.",
      ],
      ka: [
        "ნათია ამირანაშვილი AuraPlus-ის მასაჟის თერაპევტია, რომელსაც 9-წლიანი პროფესიული გამოცდილება აქვს, მათ შორის 6 წელი AuraPlus-ში. 2017 წელს მან დაასრულა ბალნეოლოგიური კლასიკური მასაჟის თერაპიის პროგრამა და მას შემდეგ მუდმივად ავითარებს ცოდნასა და პრაქტიკულ უნარებს.",
        "მისი ძირითადი მიმართულებებია ანტიცელულიტური, კლასიკური, თავისა და ვერტებრალური მასაჟი, ასევე სინქრონული მასაჟი — წყვილში შესრულებული პროცედურა. ნათიას გავლილი აქვს სხეულის განბლოკვის ტექნიკების სემინარი აგნესა კისაევასთან, თავის მასაჟის სემინარი ელენა ზემსკოვასთან, ვერტებრალური მასაჟის ტრენინგი ალექსანდრე ბილკევიჩთან და კუნთოვანი ანატომიის კურსი გურამ ხუციშვილთან.",
        "2024 წელს მან მონაწილეობა მიიღო საქართველოში გამართულ მასაჟის მსოფლიო ჩემპიონატში. ნათიას მიდგომა ეფუძნება სიზუსტეს, სხეულის ინდივიდუალური საჭიროებების გააზრებასა და შედეგზე ორიენტირებულ ზრუნვას.",
      ],
    },
    treatments: ["anticellulite-massage", "classical-massage"],
    offersConsultation: false,
    photo: "natia-amiranashvili.jpg",
  },
  {
    slug: "alexander-gugushvili", sortOrder: 7, isFounder: false,
    name: { en: "Alexander Gugushvili", ka: "ალექსანდრე გუგუშვილი" },
    role: { en: "Doctor of Manual Therapy • Applied Kinesiotherapy Specialist", ka: "ექიმი მანუალური თერაპევტი • გამოყენებითი კინეზიოთერაპიის სპეციალისტი" },
    yearsAtAura: 11, experienceYears: 26,
    highlights: {
      en: "Manual therapy • Applied kinesiotherapy • Individually tailored rehabilitation",
      ka: "მანუალური თერაპია • გამოყენებითი კინეზიოთერაპია • ინდივიდუალურად მორგებული სარეაბილიტაციო მიდგომა",
    },
    bio: {
      en: [
        "Alexander Gugushvili is a doctor of manual therapy and an Applied Kinesiotherapy Specialist. He has 26 years of professional experience and has been part of the AuraPlus team for 11 years.",
        "His work is centred on manual therapy, applied kinesiotherapy and individually tailored rehabilitation. His goal is to improve movement quality, restore functional balance and create treatment plans based on each client’s individual needs.",
        "Alexander studied at Ankara Gaziosmanpaşa Medical University and at Novokuznetsk Medical College in the field of general medicine. In 2013, he received a certificate of appreciation from Georgia’s National Centre for Educational Quality Enhancement.",
        "His international professional experience includes work in Türkiye, including Ankara and Istanbul, as well as Japan, Monaco and Switzerland. This broad experience strengthens his practical perspective and individual approach to each client.",
      ],
      ka: [
        "ალექსანდრე გუგუშვილი არის ექიმი მანუალური თერაპევტი და გამოყენებითი კინეზიოთერაპიის სპეციალისტი. მას აქვს 26-წლიანი პროფესიული გამოცდილება და 11 წელია AuraPlus-ის გუნდში მუშაობს.",
        "ალექსანდრეს პროფესიული საქმიანობა ეფუძნება მანუალურ თერაპიას, გამოყენებით კინეზიოთერაპიასა და ინდივიდუალურად მორგებულ სარეაბილიტაციო მიდგომას. მისი მიზანია მოძრაობის ხარისხის გაუმჯობესება, სხეულის ფუნქციური ბალანსის აღდგენა და კლიენტის საჭიროებებზე მორგებული მკურნალობის დაგეგმვა.",
        "მან განათლება მიიღო ანკარის გაზიოსმანგაშას სამედიცინო უნივერსიტეტში და ნოვოკუზნეცკის სამედიცინო კოლეჯში სამკურნალო საქმის მიმართულებით. 2013 წელს ალექსანდრემ მიიღო მადლობის სიგელი განათლების ხარისხის განვითარების ეროვნული ცენტრისგან.",
        "მისი საერთაშორისო სამუშაო გამოცდილება მოიცავს თურქეთს, მათ შორის ანკარასა და სტამბოლს, ასევე იაპონიას, მონაკოსა და შვეიცარიას. ეს მრავალფეროვანი გამოცდილება აძლიერებს მის პრაქტიკულ ხედვას და ინდივიდუალურ მიდგომას თითოეული კლიენტის მიმართ.",
      ],
    },
    treatments: ["therapeutic-massage-kinesiotherapy"],
    offersConsultation: true,
    photo: null,
  },
]

export const founderCard: { label: L; lines: L[] } = {
  label: { en: 'Founder', ka: 'დამფუძნებელი' },
  lines: [
    { en: "General Practitioner", ka: "ზოგადი პროფილის ექიმი" },
    { en: "40 Years of Professional Experience", ka: "40-წლიანი პროფესიული გამოცდილება" },
    { en: "Founder of AuraPlus since 2006", ka: "AuraPlus-ის დამფუძნებელი 2006 წლიდან" },
    { en: "President of the Georgian Massage and Preventive Medicine Association since 2014", ka: "საქართველოს მასაჟისა და პრევენციული მედიცინის ასოციაციის პრეზიდენტი 2014 წლიდან" },
    { en: "International expert in massage technologies", ka: "მასაჟის ტექნოლოგიების საერთაშორისო ექსპერტი" },
    { en: "International educator", ka: "საერთაშორისო გამოცდილების მქონე პედაგოგი" },
    { en: "Leader of Georgia's national massage-training programme", ka: "საქართველოში მასაჟის შესწავლის სახელმწიფო პროგრამის ხელმძღვანელი" },
  ],
}

export const legal: {
  cookies: { title: L; version: string; effectiveFrom: string; body: { en: Block[]; ka: Block[] } }
  booking: { title: L; version: string; effectiveFrom: string | null; body: { en: Block[]; ka: Block[] } }
} = {
  cookies: {
    title: { en: "Cookie Policy", ka: "Cookie პოლიტიკა" },
    version: '2026-11-09',
    effectiveFrom: '2026-11-09',
    body: {
      en: [
        { type: "h2", text: "1. What are cookies?" },
        { type: "p", text: "Cookies are small text files that are stored on your device (for example, a computer, smartphone or tablet) when you visit a website. They are used to enable the basic functionality of the website, remember your choices and, where there is an appropriate legal basis, analyse how the website is used or support marketing activities." },
        { type: "h2", text: "2. Types of cookies" },
        { type: "p", text: "The following categories of cookies may be used on our website:" },
        { type: "ul", items: [
          "Strictly necessary cookies — These cookies are essential for the core functions and security of the website and for providing services requested by you. They are not used for unnecessary tracking or advertising purposes. If you block them, some website functions may not work properly.",
          "Functional cookies — These cookies may be used to remember your choices and settings and make the website easier to use. Where these cookies are not strictly necessary, they will only be activated after you have given your consent.",
          "Analytics cookies — These cookies may be used to understand how visitors use the website, which pages are visited most often and how the website can be improved. They will only be activated after you have given your consent where required by applicable law.",
          "Marketing cookies — These cookies may be used to measure the effectiveness of advertising campaigns or to display advertising that is relevant to users’ interests. They will only be activated after you have given your consent where required by applicable law.",
        ] },
        { type: "p", text: "Non-essential cookies must not be activated until an appropriate legal basis has been established, including your prior consent where required. Refusing consent must not prevent you from accessing the core website functions that are available without those cookies." },
        { type: "h2", text: "3. Managing cookies" },
        { type: "p", text: "You can use the cookie settings available on our website to accept all non-essential cookies, reject them or select the categories you prefer. Non-essential cookies must not be selected by default." },
        { type: "p", text: "You can change your choices or withdraw your consent at any time through the cookie settings available on the website. Withdrawal of consent does not affect the lawfulness of processing based on consent before it was withdrawn." },
        { type: "p", text: "You can also delete or restrict cookies through your browser settings. Please note that blocking strictly necessary cookies may affect the operation of certain website functions." },
        { type: "h2", text: "Contact information" },
        { type: "p", text: "Data controller: Individual Entrepreneur Aura Plus (ინდ.მეწარმე აურა პლიუსი)" },
        { type: "p", text: "Website: www.auraplus.ge" },
        { type: "p", text: "Email: aurapluscentre@gmail.com" },
        { type: "p", text: "Last updated: 9 November 2026" },
      ],
      ka: [
        { type: "h2", text: "1. რას წარმოადგენს Cookie ფაილები?" },
        { type: "p", text: "Cookie ფაილები არის მცირე ზომის ტექსტური ფაილები, რომლებიც ვებგვერდზე სტუმრობისას ინახება თქვენს მოწყობილობაზე (მაგალითად: კომპიუტერზე, სმარტფონზე ან პლანშეტზე). ისინი გამოიყენება ვებგვერდის ძირითადი ფუნქციონირების უზრუნველსაყოფად, თქვენი არჩევანის დასამახსოვრებლად და, შესაბამისი სამართლებრივი საფუძვლის არსებობის შემთხვევაში, ვებგვერდის გამოყენების გასაანალიზებლად ან მარკეტინგული მიზნებისთვის." },
        { type: "h2", text: "2. Cookie ფაილების ტიპები" },
        { type: "p", text: "ჩვენს ვებგვერდზე შესაძლოა გამოიყენებოდეს Cookie ფაილების შემდეგი კატეგორიები:" },
        { type: "ul", items: [
          "მკაცრად აუცილებელი Cookie ფაილები — აუცილებელია ვებგვერდის გამართული მუშაობისთვის, უსაფრთხოებისა და თქვენ მიერ მოთხოვნილი სერვისების მისაწოდებლად. ასეთი ფაილები არ გამოიყენება თვალთვალის ან სარეკლამო მიზნებისთვის. მათი დაბლოკვის შემთხვევაში ვებგვერდის ზოგიერთმა ფუნქციამ შესაძლოა სათანადოდ ვერ იმუშაოს.",
          "ფუნქციური Cookie ფაილები — გამოიყენება თქვენი არჩევანისა და პარამეტრების დასამახსოვრებლად, რაც ამარტივებს ვებგვერდით სარგებლობას. თუ ასეთი ფაილები მკაცრად აუცილებელი არ არის, ისინი გააქტიურდება მხოლოდ თქვენი თანხმობის შემდეგ.",
          "ანალიტიკური Cookie ფაილები — გამოიყენება იმის გასაგებად, თუ როგორ იყენებენ მომხმარებლები ვებგვერდს, რომელ გვერდებს სტუმრობენ ყველაზე ხშირად და როგორ შეიძლება პლატფორმის გაუმჯობესება. ასეთი ფაილები ირთვება მხოლოდ თქვენი თანხმობის საფუძველზე, მოქმედი კანონმდებლობის შესაბამისად.",
          "მარკეტინგული Cookie ფაილები — გამოიყენება სარეკლამო კამპანიების ეფექტურობის გასაზომად ან თქვენს ინტერესებზე მორგებული რეკლამის საჩვენებლად. ასეთი ფაილები გააქტიურდება მხოლოდ თქვენი წინასწარი თანხმობის შემდეგ.",
        ] },
        { type: "p", text: "არასავალდებულო Cookie ფაილები არ გააქტიურდება მანამ, სანამ არ იარსებებს კანონით გათვალისწინებული შესაბამისი საფუძველი — მათ შორის, თქვენი წინასწარი თანხმობა. თანხმობის არარსებობა არ ზღუდავს ვებგვერდის იმ ძირითად ფუნქციებს, რომლებიც Cookie ფაილების გარეშეც ხელმისაწვდომია." },
        { type: "h2", text: "3. Cookie ფაილების მართვა" },
        { type: "p", text: "ვებგვერდზე განთავსებული Cookie პარამეტრების საშუალებით თქვენ შეგიძლიათ დაეთანხმოთ ყველა არასავალდებულო Cookie ფაილის გამოყენებას, უარი თქვათ მათზე ან მონიშნოთ მხოლოდ სასურველი კატეგორიები. არასავალდებულო Cookie ფაილები ნაგულისხმევად არ არის წინასწარ მონიშნული." },
        { type: "p", text: "თქვენ ნებისმიერ დროს შეგიძლიათ შეცვალოთ საკუთარი არჩევანი ან გააუქმოთ თანხმობა ვებგვერდზე ხელმისაწვდომი პარამეტრების მეშვეობით. თანხმობის გაუქმება არ ახდენს გავლენას მონაცემთა იმ დამუშავების კანონიერებაზე, რომელიც გაუქმებამდე გაცემულ თანხმობას ეფუძნებოდა." },
        { type: "p", text: "ასევე, შეგიძლიათ წაშალოთ ან შეზღუდოთ Cookie ფაილები თქვენი ბრაუზერის პარამეტრებიდან. გაითვალისწინეთ, რომ მკაცრად აუცილებელი Cookie ფაილების დაბლოკვამ შესაძლოა გავლენა მოახდინოს ვებგვერდის გარკვეული ფუნქციების მუშაობაზე." },
        { type: "h2", text: "საკონტაქტო ინფორმაცია" },
        { type: "p", text: "მონაცემთა დამუშავებისთვის პასუხისმგებელი პირი: ინდ. მეწარმე აურა პლიუსი" },
        { type: "p", text: "ვებგვერდი: www.auraplus.ge" },
        { type: "p", text: "ელექტრონული ფოსტა: aurapluscentre@gmail.com" },
        { type: "p", text: "პოლიტიკის ბოლო განახლება: 9 ნოემბერი, 2026" },
      ],
    },
  },
  booking: {
    title: { en: "Booking, Cancellation, Refund & Gift Card Policy", ka: "დაჯავშნის, გაუქმების, თანხის დაბრუნებისა და სასაჩუქრე ბარათების პოლიტიკა" },
    version: '2026-11',
    // Source PDF says "Effective date: [Insert date]"; set it before publication.
    effectiveFrom: null,
    body: {
      en: [
        { type: "h2", text: "1. General Terms and Advance Payment" },
        { type: "p", text: "Aura Plus Health & Wellness Centre operates an advance-payment booking system to reserve appointments and organise the availability of its specialists and treatment facilities." },
        { type: "p", text: "Unless otherwise stated, online appointments must be paid for in full at the time of booking. A booking is confirmed once the required payment has been successfully received." },
        { type: "p", text: "By completing a booking, the customer acknowledges the applicable booking terms. Acceptance of these terms does not waive or limit any mandatory consumer rights under Georgian law." },
        { type: "h2", text: "2. Cancellation Policy — 24-Hour Notice" },
        { type: "p", text: "The 24-hour cancellation rule applies to all Aura Plus appointments and services booked for a specific date or time, including individual treatments, massage services, wellness appointments and multi-day programmes." },
        { type: "h3", text: "2.1 Cancellation at least 24 hours before the appointment" },
        { type: "ul", items: [
          "The customer may request a refund or reschedule the appointment.",
          "Rescheduling is subject to the availability of the relevant specialist and treatment.",
          "Where the treatment and its price remain unchanged, an approved rescheduling will not incur an additional charge.",
          "Any refund will be processed in accordance with applicable law and the refund procedure in this policy.",
        ] },
        { type: "h3", text: "2.2 Cancellation less than 24 hours before the appointment" },
        { type: "ul", items: [
          "Under Aura Plus’s standard commercial policy, the payment is normally non-refundable.",
          "The booking is not ordinarily eligible for exchange or complimentary rescheduling.",
          "This rule reflects that the reserved appointment time has been allocated to the customer and may no longer be available to other customers.",
        ] },
        { type: "p", text: "The standard 24-hour rule is subject to any mandatory statutory withdrawal, refund or other consumer rights that apply to the particular contract." },
        { type: "h2", text: "3. Missed Appointments (No-Shows)" },
        { type: "p", text: "If a customer does not attend a confirmed appointment and has not provided the required notice, the appointment will be treated as a missed booking. Under the standard commercial policy, the payment is normally retained and no refund, exchange or complimentary rescheduling is ordinarily offered. This is subject to any mandatory rights or remedies under Georgian law." },
        { type: "h2", text: "4. Rescheduling" },
        { type: "ul", items: [
          "A customer may request to reschedule by giving at least 24 hours’ notice before the appointment.",
          "Rescheduling is subject to specialist and appointment availability.",
          "Requests made less than 24 hours before the appointment will not ordinarily be accepted, although Aura Plus may consider exceptional circumstances individually.",
          "Any approved change should be confirmed by Aura Plus in writing or through the booking system.",
        ] },
        { type: "h2", text: "5. Incorrect, Duplicate or Unauthorised Payments" },
        { type: "p", text: "If a payment is made in error, processed more than once, or appears to have been made without the customer’s authorisation, Aura Plus will investigate the transaction. Where an incorrect or duplicate payment is verified, the relevant amount will be refunded. Refunds will normally be returned through the original payment method, subject to payment-provider procedures and applicable law." },
        { type: "h2", text: "6. Cancellations by Aura Plus" },
        { type: "p", text: "If Aura Plus is unable to provide a confirmed appointment for a reason attributable to the Centre, the customer will be offered the choice of:" },
        { type: "ul", items: [
          "A refund of the amount paid; or",
          "An alternative appointment at a mutually convenient date and time.",
        ] },
        { type: "p", text: "The customer’s statutory rights and any other remedies available under Georgian law remain unaffected." },
        { type: "h2", text: "7. Gift Cards — Terms & Conditions" },
        { type: "p", text: "Aura Plus gift cards are subject to the following conditions:" },
        { type: "ol", items: [
          "No cash refund or cash exchange: Gift cards are not redeemable for cash and are not ordinarily refundable, subject to any mandatory statutory rights.",
          "Validity: A gift card is valid for three (3) months from its date of issue. After expiry, it can no longer be redeemed, subject to any mandatory rights under Georgian law.",
          "Exchange for another treatment: A gift card may be exchanged for another Aura Plus treatment of the same monetary value. No cash refund or cash difference is payable.",
          "Presentation: The original physical gift card must be presented when redeeming the service. If Aura Plus has issued an electronic gift card, the customer must provide the relevant electronic card or reference.",
          "Redemption: Gift cards may be used for eligible Aura Plus services, subject to the value and conditions stated on the card.",
        ] },
        { type: "p", text: "Gift cards purchased online may be subject to statutory distance-contract withdrawal rights under Georgian law. The three-month validity and other conditions in this section do not exclude or restrict mandatory consumer rights." },
        { type: "h2", text: "8. Refund Processing" },
        { type: "ul", items: [
          "Where a refund is approved or legally required, it will normally be returned through the original payment method.",
          "Where a statutory right of withdrawal applies, refunds will be made within the period required by law. For distance-contract withdrawals, the general statutory period is 14 calendar days from notification of withdrawal, subject to the applicable legal rules and exceptions.",
          "The time taken for funds to appear in the customer’s account may depend on the bank or payment service provider.",
        ] },
        { type: "h2", text: "9. Statutory Consumer Rights and Distance Contracts" },
        { type: "p", text: "Under the Law of Georgia on the Protection of Consumer Rights, a consumer may have a right to withdraw from a distance contract within 14 calendar days without giving a reason, subject to statutory exceptions. The application of an exception depends on the type of service, the contract and the circumstances. In particular, certain leisure services provided on a specific date or during a specific period may fall within a statutory exception; Aura Plus does not assume that every massage, therapeutic or wellness service automatically qualifies." },
        { type: "p", text: "Where a consumer requests that a service begin during the statutory withdrawal period, Aura Plus may obtain the express request and acknowledgements required by law. Any loss of a withdrawal right applies only where the relevant statutory conditions are met." },
        { type: "p", text: "Nothing in this policy is intended to exclude, restrict or override mandatory rights or remedies available to consumers under Georgian law." },
        { type: "h2", text: "10. Cancellation, Refund and Customer Support Requests" },
        { type: "p", text: "To request a cancellation, rescheduling or refund, please contact Aura Plus using the contact details above. Please include:" },
        { type: "ul", items: [
          "Your full name;",
          "The appointment date and time;",
          "The treatment or programme booked; and",
          "Your booking reference or payment confirmation, where available.",
        ] },
        { type: "p", text: "Written notification by email is recommended so that the date and time of the request can be verified." },
        { type: "h2", text: "11. Frequently Asked Questions (FAQ)" },
        { type: "h3", text: "Can I cancel my appointment?" },
        { type: "p", text: "Yes. Please notify Aura Plus at least 24 hours before the scheduled appointment to request a refund or rescheduling under the standard policy. Statutory consumer rights may also apply." },
        { type: "h3", text: "What happens if I cancel less than 24 hours before my appointment?" },
        { type: "p", text: "Under the standard policy, late cancellations are normally non-refundable and are not eligible for complimentary rescheduling, subject to mandatory legal rights." },
        { type: "h3", text: "What happens if I do not attend my appointment?" },
        { type: "p", text: "A no-show is normally treated as a missed booking and the payment is retained, subject to mandatory legal rights." },
        { type: "h3", text: "Can I change my appointment to another time?" },
        { type: "p", text: "You may request a change at least 24 hours before the appointment. Changes are subject to specialist and appointment availability." },
        { type: "h3", text: "What if Aura Plus cancels my appointment?" },
        { type: "p", text: "You will be offered a refund or an alternative appointment." },
        { type: "h3", text: "Can I get a cash refund for a gift card?" },
        { type: "p", text: "Gift cards are not ordinarily refundable or exchangeable for cash. Mandatory statutory rights, including any applicable online withdrawal right, are not affected." },
        { type: "h3", text: "Can I exchange my gift card for another treatment?" },
        { type: "p", text: "Yes. A gift card may be exchanged for another Aura Plus treatment of the same monetary value. Cash differences are not paid." },
        { type: "h3", text: "How long is my gift card valid?" },
        { type: "p", text: "A gift card is valid for three months from its date of issue, subject to mandatory consumer rights." },
        { type: "h3", text: "What should I do if I paid twice or made an incorrect payment?" },
        { type: "p", text: "Contact Aura Plus with your payment confirmation. Verified duplicate or incorrect payments will be refunded in accordance with applicable procedures and law." },
        { type: "h3", text: "How long does a refund take?" },
        { type: "p", text: "Refunds are processed within the applicable legal timeframe. The time for the funds to appear in your account may depend on your bank or payment provider." },
      ],
      ka: [
        { type: "h2", text: "1. ზოგადი პირობები და წინასწარი გადახდა" },
        { type: "p", text: "Aura Plus ჯანმრთელობისა და ველნეს ცენტრში მოქმედებს წინასწარი გადახდის სისტემა, რომელიც უზრუნველყოფს ვიზიტების დაჯავშნას, სპეციალისტების სამუშაო გრაფიკისა და მომსახურების ხელმისაწვდომობის ორგანიზებას." },
        { type: "p", text: "თუ სხვა რამ არ არის მითითებული, ონლაინ დაჯავშნისას მომსახურების საფასურის სრულად გადახდა სავალდებულოა დაჯავშნის მომენტში. ჯავშანი დადასტურებულად ითვლება შესაბამისი თანხის წარმატებით მიღების შემდეგ." },
        { type: "p", text: "ჯავშნის დასრულებით მომხმარებელი ადასტურებს, რომ გაეცნო დაჯავშნის შესაბამის პირობებს. პირობებზე თანხმობა არ ზღუდავს და არ აუქმებს საქართველოს კანონმდებლობით მომხმარებლისთვის მინიჭებულ სავალდებულო უფლებებს." },
        { type: "h2", text: "2. ჯავშნის გაუქმების პოლიტიკა — 24 საათით ადრე შეტყობინება" },
        { type: "p", text: "24-საათიანი გაუქმების წესი ვრცელდება Aura Plus-ის ყველა კონკრეტულ თარიღსა და დროზე დაჯავშნილ ვიზიტსა და მომსახურებაზე, მათ შორის ინდივიდუალურ პროცედურებზე, მასაჟის მომსახურებაზე, ველნეს ვიზიტებსა და მრავალდღიან პროგრამებზე." },
        { type: "h3", text: "2.1 ვიზიტამდე არანაკლებ 24 საათით ადრე გაუქმება" },
        { type: "ul", items: [
          "მომხმარებელს შეუძლია მოითხოვოს გადახდილი თანხის დაბრუნება ან ვიზიტის სხვა დროისთვის გადატანა.",
          "ვიზიტის გადატანა დამოკიდებულია შესაბამისი სპეციალისტისა და მომსახურების ხელმისაწვდომობაზე.",
          "თუ მომსახურების სახეობა და ღირებულება უცვლელი რჩება, დამტკიცებული გადატანა დამატებით საფასურს არ ითვალისწინებს.",
          "თანხის დაბრუნება განხორციელდება მოქმედი კანონმდებლობისა და წინამდებარე პოლიტიკის შესაბამისად.",
        ] },
        { type: "h3", text: "2.2 ვიზიტამდე 24 საათზე ნაკლები დროით ადრე გაუქმება" },
        { type: "ul", items: [
          "Aura Plus-ის სტანდარტული კომერციული პოლიტიკის შესაბამისად, გადახდილი თანხა, როგორც წესი, არ ბრუნდება.",
          "ჯავშანი ჩვეულებრივ არ ექვემდებარება სხვა მომსახურებით ჩანაცვლებას ან უფასო გადატანას.",
          "აღნიშნული პირობა განპირობებულია იმით, რომ მომხმარებლისთვის გამოყოფილი დრო სპეციალისტის გრაფიკში წინასწარ არის დაჯავშნილი და შესაძლოა მისი სხვა მომხმარებლისთვის შეთავაზება ვეღარ მოხერხდეს.",
        ] },
        { type: "p", text: "სტანდარტული 24-საათიანი წესი მოქმედებს კონკრეტულ ხელშეკრულებაზე გავრცელებული კანონით გათვალისწინებული სავალდებულო უარის თქმის, თანხის დაბრუნებისა და მომხმარებლის სხვა უფლებების დაცვით." },
        { type: "h2", text: "3. ვიზიტზე გამოუცხადებლობა" },
        { type: "p", text: "თუ მომხმარებელი არ გამოცხადდება დადასტურებულ ვიზიტზე და წინასწარ არ გააფრთხილებს ცენტრს, ჯავშანი ჩაითვლება გამოუყენებლად. სტანდარტული კომერციული პოლიტიკის შესაბამისად, გადახდილი თანხა, როგორც წესი, რჩება Aura Plus-ს და თანხის დაბრუნება, მომსახურებით ჩანაცვლება ან უფასო გადატანა ჩვეულებრივ არ განხორციელდება. ეს პირობა მოქმედებს საქართველოს კანონმდებლობით გათვალისწინებული სავალდებულო უფლებებისა და სამართლებრივი დაცვის საშუალებების გათვალისწინებით." },
        { type: "h2", text: "4. ვიზიტის დროის შეცვლა" },
        { type: "ul", items: [
          "მომხმარებელს შეუძლია მოითხოვოს ვიზიტის სხვა დროისთვის გადატანა, თუ ამის შესახებ ცენტრს აცნობებს დაგეგმილ ვიზიტამდე არანაკლებ 24 საათით ადრე.",
          "ვიზიტის გადატანა დამოკიდებულია შესაბამისი სპეციალისტისა და დროის ხელმისაწვდომობაზე.",
          "24 საათზე ნაკლები დროით ადრე შემოსული მოთხოვნები, როგორც წესი, არ დაკმაყოფილდება; გამონაკლის გარემოებებს Aura Plus განიხილავს ინდივიდუალურად.",
          "ნებისმიერი დამტკიცებული ცვლილება უნდა დადასტურდეს Aura Plus-ის მიერ წერილობით ან დაჯავშნის სისტემის მეშვეობით.",
        ] },
        { type: "h2", text: "5. შეცდომით, განმეორებით ან უნებართვოდ განხორციელებული გადახდა" },
        { type: "p", text: "თუ გადახდა განხორციელდა შეცდომით, თანხა ჩამოიჭრა ერთზე მეტჯერ ან, როგორც ჩანს, განხორციელდა მომხმარებლის ავტორიზაციის გარეშე, Aura Plus შეისწავლის ტრანზაქციას. შეცდომით ან განმეორებითი გადახდის დადასტურების შემთხვევაში შესაბამისი თანხა მომხმარებელს დაუბრუნდება. თანხა, როგორც წესი, დაბრუნდება თავდაპირველი გადახდის მეთოდით, საგადახდო მომსახურების პროვაიდერის პროცედურებისა და მოქმედი კანონმდებლობის გათვალისწინებით." },
        { type: "h2", text: "6. ვიზიტის გაუქმება Aura Plus-ის მიერ" },
        { type: "p", text: "თუ ცენტრის მიზეზით Aura Plus ვერ უზრუნველყოფს დადასტურებული ვიზიტის ჩატარებას, მომხმარებელს შესთავაზებენ არჩევანს:" },
        { type: "ul", items: [
          "გადახდილი თანხის დაბრუნება; ან",
          "ვიზიტის სხვა, მხარეთათვის მისაღებ თარიღსა და დროზე გადატანა.",
        ] },
        { type: "p", text: "მომხმარებლის კანონით გათვალისწინებული უფლებები და საქართველოს კანონმდებლობით განსაზღვრული სხვა სამართლებრივი დაცვის საშუალებები უცვლელი რჩება." },
        { type: "h2", text: "7. სასაჩუქრე ბარათები — გამოყენების პირობები" },
        { type: "p", text: "Aura Plus-ის სასაჩუქრე ბარათებზე ვრცელდება შემდეგი პირობები:" },
        { type: "ol", items: [
          "თანხის დაბრუნება და ნაღდ ფულზე გადაცვლა: სასაჩუქრე ბარათი ნაღდ ფულზე არ გაიცემა და, როგორც წესი, არ ექვემდებარება თანხის დაბრუნებას, კანონით გათვალისწინებული სავალდებულო უფლებების დაცვით.",
          "მოქმედების ვადა: სასაჩუქრე ბარათი მოქმედებს გაცემის თარიღიდან სამი (3) თვის განმავლობაში. ვადის გასვლის შემდეგ მისი გამოყენება შეუძლებელია, საქართველოს კანონმდებლობით გათვალისწინებული სავალდებულო უფლებების დაცვით.",
          "სხვა პროცედურით ჩანაცვლება: სასაჩუქრე ბარათის ჩანაცვლება შესაძლებელია Aura Plus-ის სხვა პროცედურით იმავე ფულადი ღირებულების ფარგლებში. თანხის დაბრუნება ან ღირებულებებს შორის სხვაობის ნაღდი ფულით ანაზღაურება არ ხდება.",
          "ბარათის წარდგენა: მომსახურების მისაღებად მომხმარებელმა უნდა წარმოადგინოს სასაჩუქრე ბარათის ორიგინალი. თუ Aura Plus-მა გასცა ელექტრონული სასაჩუქრე ბარათი, მომხმარებელმა უნდა წარმოადგინოს შესაბამისი ელექტრონული ბარათი ან საიდენტიფიკაციო ნომერი.",
          "გამოყენება: სასაჩუქრე ბარათის გამოყენება შესაძლებელია Aura Plus-ის შესაბამისი მომსახურებების მისაღებად, ბარათზე მითითებული ღირებულებისა და პირობების შესაბამისად.",
        ] },
        { type: "p", text: "ონლაინ შეძენილ სასაჩუქრე ბარათებზე შესაძლოა გავრცელდეს საქართველოს კანონმდებლობით დისტანციური ხელშეკრულებებისთვის გათვალისწინებული ხელშეკრულებიდან გასვლის უფლება. ამ მუხლში მითითებული სამთვიანი მოქმედების ვადა და სხვა პირობები არ გამორიცხავს ან ზღუდავს მომხმარებლის სავალდებულო უფლებებს." },
        { type: "h2", text: "8. თანხის დაბრუნების პროცედურა" },
        { type: "ul", items: [
          "თუ თანხის დაბრუნება დამტკიცებულია ან სავალდებულოა კანონით, თანხა, როგორც წესი, დაბრუნდება თავდაპირველი გადახდის მეთოდით.",
          "თუ გამოიყენება კანონით გათვალისწინებული ხელშეკრულებიდან გასვლის უფლება, თანხა დაბრუნდება კანონით დადგენილ ვადაში. დისტანციური ხელშეკრულებიდან გასვლის შემთხვევაში ზოგადი საკანონმდებლო ვადა არის გასვლის შესახებ შეტყობინებიდან 14 კალენდარული დღე, შესაბამისი სამართლებრივი წესებისა და გამონაკლისების გათვალისწინებით.",
          "თანხის მომხმარებლის ანგარიშზე ასახვის დრო დამოკიდებულია ბანკსა და საგადახდო მომსახურების პროვაიდერზე.",
        ] },
        { type: "h2", text: "9. მომხმარებლის კანონით გათვალისწინებული უფლებები და დისტანციური ხელშეკრულებები" },
        { type: "p", text: "საქართველოს კანონის „მომხმარებლის უფლებების დაცვის შესახებ“ შესაბამისად, მომხმარებელს შესაძლოა ჰქონდეს დისტანციური ხელშეკრულებიდან 14 კალენდარული დღის განმავლობაში, მიზეზის მითითების გარეშე გასვლის უფლება, კანონით გათვალისწინებული გამონაკლისების დაცვით. გამონაკლისის გამოყენება დამოკიდებულია მომსახურების სახეობაზე, ხელშეკრულებასა და კონკრეტულ გარემოებებზე. კერძოდ, კონკრეტულ თარიღზე ან პერიოდში გასაწევი გარკვეული დასვენებისა და გართობის მომსახურებები შესაძლოა ექვემდებარებოდეს კანონით განსაზღვრულ გამონაკლისს; Aura Plus არ მიიჩნევს, რომ ყველა სახის მასაჟი, თერაპიული ან ველნეს მომსახურება ავტომატურად ამ გამონაკლისში შედის." },
        { type: "p", text: "თუ მომხმარებელი ითხოვს მომსახურების დაწყებას კანონით გათვალისწინებული ხელშეკრულებიდან გასვლის ვადის ამოწურვამდე, Aura Plus-მა შესაძლოა მიიღოს კანონით მოთხოვნილი მკაფიო მოთხოვნა და შესაბამისი დადასტურებები. ხელშეკრულებიდან გასვლის უფლების დაკარგვა შესაძლებელია მხოლოდ კანონით დადგენილი წინაპირობების არსებობისას." },
        { type: "p", text: "წინამდებარე პოლიტიკის არცერთი დებულება არ გამორიცხავს, არ ზღუდავს და არ აუქმებს საქართველოს კანონმდებლობით მომხმარებლისთვის მინიჭებულ სავალდებულო უფლებებსა და სამართლებრივი დაცვის საშუალებებს." },
        { type: "h2", text: "10. გაუქმების, თანხის დაბრუნებისა და მომხმარებელთა მხარდაჭერის მოთხოვნები" },
        { type: "p", text: "ჯავშნის გასაუქმებლად, დროის შესაცვლელად ან თანხის დასაბრუნებლად მომხმარებელმა უნდა მიმართოს Aura Plus-ს ზემოთ მითითებული საკონტაქტო არხებით. მოთხოვნაში მიუთითეთ:" },
        { type: "ul", items: [
          "სახელი და გვარი;",
          "ვიზიტის თარიღი და დრო;",
          "დაჯავშნილი პროცედურა ან პროგრამა; და",
          "ჯავშნის ნომერი ან გადახდის დამადასტურებელი ინფორმაცია, არსებობის შემთხვევაში.",
        ] },
        { type: "p", text: "რეკომენდებულია მოთხოვნის ელფოსტით წერილობით გამოგზავნა, რათა შესაძლებელი იყოს შეტყობინების თარიღისა და დროის დადასტურება." },
        { type: "h2", text: "11. ხშირად დასმული კითხვები (FAQ)" },
        { type: "h3", text: "შემიძლია თუ არა ჯავშნის გაუქმება?" },
        { type: "p", text: "დიახ. სტანდარტული პოლიტიკის შესაბამისად, თანხის დაბრუნების ან ვიზიტის გადატანის მოთხოვნისთვის Aura Plus-ს უნდა აცნობოთ დაგეგმილ ვიზიტამდე არანაკლებ 24 საათით ადრე. შესაძლოა ასევე მოქმედებდეს კანონით გათვალისწინებული მომხმარებლის უფლებები." },
        { type: "h3", text: "რა ხდება, თუ ვიზიტს 24 საათზე ნაკლები დროით ადრე გავაუქმებ?" },
        { type: "p", text: "სტანდარტული პოლიტიკის შესაბამისად, გვიან გაუქმების შემთხვევაში თანხა, როგორც წესი, არ ბრუნდება და უფასო გადატანა არ ხდება, კანონით გათვალისწინებული სავალდებულო უფლებების დაცვით." },
        { type: "h3", text: "რა მოხდება, თუ ვიზიტზე არ გამოვცხადდები?" },
        { type: "p", text: "გამოუცხადებლობა, როგორც წესი, ჩაითვლება გამოუყენებელ ჯავშნად და თანხა დარჩება ცენტრს, კანონით გათვალისწინებული სავალდებულო უფლებების დაცვით." },
        { type: "h3", text: "შემიძლია თუ არა ვიზიტის სხვა დროზე გადატანა?" },
        { type: "p", text: "დიახ. ამის მოთხოვნა შეგიძლიათ ვიზიტამდე არანაკლებ 24 საათით ადრე. ცვლილება დამოკიდებულია სპეციალისტისა და დროის ხელმისაწვდომობაზე." },
        { type: "h3", text: "რა მოხდება, თუ ვიზიტს Aura Plus გააუქმებს?" },
        { type: "p", text: "შემოგთავაზებთ გადახდილი თანხის დაბრუნებას ან ვიზიტის სხვა დროისთვის გადატანას." },
        { type: "h3", text: "შემიძლია თუ არა სასაჩუქრე ბარათის თანხის ნაღდი ფულით დაბრუნება?" },
        { type: "p", text: "სასაჩუქრე ბარათი, როგორც წესი, არ ბრუნდება და ნაღდ ფულზე არ იცვლება. ეს არ ზღუდავს კანონით გათვალისწინებულ სავალდებულო უფლებებს, მათ შორის ონლაინ შეძენისას შესაძლო უარის თქმის უფლებას." },
        { type: "h3", text: "შემიძლია თუ არა სასაჩუქრე ბარათის სხვა პროცედურაში გადაცვლა?" },
        { type: "p", text: "დიახ. სასაჩუქრე ბარათი შეიძლება ჩანაცვლდეს Aura Plus-ის სხვა პროცედურით იმავე ფულადი ღირებულების ფარგლებში. ღირებულებებს შორის სხვაობა ნაღდი ფულით არ გაიცემა." },
        { type: "h3", text: "რამდენ ხანს მოქმედებს სასაჩუქრე ბარათი?" },
        { type: "p", text: "სასაჩუქრე ბარათი მოქმედებს გაცემის თარიღიდან სამი თვის განმავლობაში, მომხმარებლის კანონით გათვალისწინებული სავალდებულო უფლებების დაცვით." },
        { type: "h3", text: "რა უნდა გავაკეთო, თუ თანხა ორჯერ გადავიხადე ან შეცდომით გადავრიცხე?" },
        { type: "p", text: "დაუკავშირდით Aura Plus-ს და გამოგზავნეთ გადახდის დამადასტურებელი ინფორმაცია. დადასტურებული განმეორებითი ან შეცდომით განხორციელებული გადახდა დაბრუნდება მოქმედი პროცედურებისა და კანონმდებლობის შესაბამისად." },
        { type: "h3", text: "რამდენ ხანში დამიბრუნდება თანხა?" },
        { type: "p", text: "თანხის დაბრუნება განხორციელდება კანონით გათვალისწინებულ ვადაში. თანხის ანგარიშზე ასახვის დრო შესაძლოა დამოკიდებული იყოს თქვენს ბანკსა და საგადახდო მომსახურების პროვაიდერზე." },
      ],
    },
  },
}
