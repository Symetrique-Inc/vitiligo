import type { JourneyPageData } from './journeyData';

/**
 * Segmental vitiligo guide. The medical text is adapted from the "Understand vitiligo" and
 * stable-vitiligo guides and the FAQ (data/faqData.ts); it adds no new medical claims.
 */
export const segmentalVitiligoData: JourneyPageData = {
  slug: 'segmental-vitiligo',
  metaTitle: 'Segmental vitiligo',
  metaDescription:
    'Segmental vitiligo affects one side or area of the body. See how it differs from non-segmental vitiligo, how it spreads and which treatments to discuss.',
  crumbLabel: 'Understand vitiligo',
  crumbHref: '/understand-vitiligo',
  eyebrow: 'Segmental vitiligo',
  seoHeading: 'What is segmental vitiligo?',
  heroTitle: 'Patches on one side. A pattern worth naming.',
  lead: 'Segmental vitiligo usually follows one side or region of the body. Knowing the type helps you understand what may happen next and which treatments fit.',
  edition: 'PATIENT GUIDE · 3 MIN READ',
  startHref: '#what',
  illustration: {
    src: '/images/understand-vitiligo-hero.jpg',
    alt: 'Illustration of people learning about vitiligo and how it affects the skin.',
    objectPosition: 'center center',
  },
  tocItems: [
    { id: 'what', label: '01 · What is segmental vitiligo?' },
    { id: 'difference', label: '02 · Segmental vs non-segmental vitiligo' },
    { id: 'spread', label: '03 · Does segmental vitiligo spread?' },
    { id: 'treatment', label: '04 · How is segmental vitiligo treated?' },
    { id: 'questions', label: '05 · What to ask your dermatologist' },
  ],
  chapters: [
    {
      id: 'what',
      index: '01 / 05',
      title: 'What is segmental vitiligo?',
      paragraphsBefore: [
        'Segmental vitiligo is a type of vitiligo that usually follows one side or region of the body. About 10% to 15% of people with vitiligo have this type.',
        'As in other types, the skin loses colour because the cells that make pigment (melanocytes) stop working or are destroyed. It is not contagious.',
        'A dermatologist uses your history and a skin examination to tell the type. A Wood’s lamp may help show pigment loss.',
      ],
      sources: [{ href: 'https://dermnetnz.org/topics/vitiligo', label: 'DermNet: vitiligo' }],
      nextChapter: { id: 'difference', label: 'Segmental vs non-segmental vitiligo' },
    },
    {
      id: 'difference',
      index: '02 / 05',
      title: 'Segmental vs non-segmental vitiligo',
      table: {
        headers: ['Question', 'Segmental vitiligo', 'Non-segmental vitiligo'],
        rows: [
          ['Where are the patches?', 'Usually one side or region', 'Commonly both sides of the body'],
          [
            'How does it change?',
            'Typically spreads for 6 to 18 months at first, then usually stops',
            'Can stay the same for years or change in waves, with quiet periods in between',
          ],
          [
            'Ruxolitinib cream or upadacitinib tablets?',
            'The current US and EU approvals do not cover this type',
            'Approved for eligible people from age 12 in some countries',
          ],
        ],
      },
      paragraphsAfterTable: [
        'These descriptions guide assessment. They do not tell you how someone feels or how much a patch affects their life.',
      ],
      sources: [
        { href: 'https://www.ema.europa.eu/en/medicines/human/EPAR/opzelura', label: 'EMA: ruxolitinib cream' },
        { href: 'https://www.ema.europa.eu/en/medicines/human/EPAR/rinvoq', label: 'EMA: upadacitinib indication and safety' },
      ],
      nextChapter: { id: 'spread', label: 'Does segmental vitiligo spread?' },
    },
    {
      id: 'spread',
      index: '03 / 05',
      title: 'Does segmental vitiligo spread?',
      paragraphsBefore: [
        'It typically spreads for 6 to 18 months at the start and then usually stops. No one can predict the exact course for every person, so new or growing patches should be checked.',
        'Vitiligo is called stable when there are no new or growing patches for at least 12 months. That matters because some treatments, such as skin grafting, are only considered for stable vitiligo.',
      ],
      actionLinks: [
        { href: '/journey-changing', label: 'What to do when patches are changing →' },
        { href: '/journey-steady', label: 'What stable vitiligo means for treatment →' },
      ],
      nextChapter: { id: 'treatment', label: 'How is segmental vitiligo treated?' },
    },
    {
      id: 'treatment',
      index: '04 / 05',
      title: 'How is segmental vitiligo treated?',
      paragraphsBefore: ['The options to discuss depend on whether the patches are still changing, where they are and what you want to achieve:'],
      bullets: [
        'Creams: steroid creams, tacrolimus or pimecrolimus can be considered for limited areas.',
        'Targeted light: excimer light or laser treats selected patches rather than the whole body.',
        'Surgery: skin or pigment-cell transfer is generally reserved for selected stable cases, after specialist assessment.',
      ],
      paragraphsAfterBullets: [
        'If the hair in a patch has turned white (leukotrichia), creams and light treatment tend to work less well there, because hair roots store the cells that usually bring colour back. For stable patches like this, a dermatologist may discuss skin grafting.',
      ],
      actionLinks: [
        { href: '/vitiligo-creams', label: 'Compare vitiligo creams →' },
        { href: '/treatment-and-care#targeted', label: 'Read about targeted light and surgery →' },
      ],
      sources: [
        {
          href: 'https://onlinelibrary.wiley.com/doi/10.1111/jdv.19450',
          label: 'International Vitiligo Task Force: treatment recommendations 2023',
        },
      ],
      nextChapter: { id: 'questions', label: 'What to ask your dermatologist' },
    },
    {
      id: 'questions',
      index: '05 / 05',
      title: 'What to ask your dermatologist',
      bullets: [
        'Is my vitiligo segmental or non-segmental, and what supports that?',
        'Are my patches active or stable?',
        'Which options fit this type, this area and my goals?',
        'When should we review whether the treatment is working?',
      ],
      actionLinks: [
        { href: '/journey-for-my-child', label: 'Vitiligo in children: a guide for parents →' },
        { href: '/faqs', label: 'More vitiligo questions and answers →' },
      ],
      nextChapter: { id: 'related', label: 'Choose where to go next' },
    },
  ],
};
