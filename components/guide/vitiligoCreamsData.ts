import type { JourneyPageData } from './journeyData';

/**
 * Vitiligo creams guide. The medical text is moved or adapted from the treatment guide and the
 * FAQ (data/faqData.ts); it adds no new medical claims.
 */
export const vitiligoCreamsData: JourneyPageData = {
  slug: 'vitiligo-creams',
  metaTitle: 'Vitiligo creams',
  metaDescription:
    'Compare steroid, tacrolimus, pimecrolimus and ruxolitinib creams for vitiligo: what each does, how to apply it, side effects and how long results take.',
  crumbLabel: 'Treatment and care',
  crumbHref: '/treatment-and-care',
  eyebrow: 'Vitiligo creams',
  seoHeading: 'Vitiligo creams and ointments',
  heroTitle: 'Know which cream you have. And what it can do.',
  lead: 'Skin medicines for vitiligo are not all the same. Compare what each type does, how to use it well, and which side effects need a call to your doctor.',
  edition: 'PATIENT GUIDE · 5 MIN READ',
  startHref: '#types',
  illustration: {
    src: '/images/treatment-and-care-hero.jpg',
    alt: 'Illustration of vitiligo treatment and care pathways: dermatological consultation, topical treatments, phototherapy, cosmetic camouflage, sun protection, balanced nutrition, and mindful living.',
    objectPosition: 'center center',
  },
  tocItems: [
    { id: 'types', label: '01 · Which creams are used for vitiligo?' },
    { id: 'apply', label: '02 · How do I apply the cream correctly?' },
    { id: 'steroid-breaks', label: '03 · Why “one week on, one week off”?' },
    { id: 'ruxolitinib', label: '04 · What should I know about ruxolitinib cream?' },
    { id: 'results', label: '05 · How long until a cream works?' },
    { id: 'side-effects', label: '06 · Which side effects matter?' },
    { id: 'missed', label: '07 · Missed days and leftover creams' },
  ],
  chapters: [
    {
      id: 'types',
      index: '01 / 07',
      title: 'Which creams are used for vitiligo?',
      table: {
        headers: ['Type of cream', 'What it does', 'Good to know'],
        rows: [
          [
            'Steroid creams (topical corticosteroids)',
            'Reduce local inflammation and can support colour return.',
            'May suit limited areas. Prolonged or inappropriate use can cause skin thinning, stretch marks or visible vessels.',
          ],
          [
            'Tacrolimus and pimecrolimus (calcineurin inhibitors)',
            'Calm the immune response without steroids.',
            'Often considered for sensitive sites because they do not thin skin. Temporary burning or stinging can occur. Use for vitiligo is off label in some jurisdictions.',
          ],
          [
            'Ruxolitinib (a JAK inhibitor cream)',
            'Blocks a signal the immune system uses to attack pigment cells.',
            'For eligible people with non-segmental vitiligo from age 12, where it is approved.',
          ],
        ],
      },
      paragraphsAfterTable: [
        'Your written instructions should name the medicine, strength, exact areas, application schedule, planned duration and review date. Instructions for the body are not automatically suitable for eyelids or folds.',
        'Creams are often combined with light treatment. Phototherapy encourages pigment cells to return, while the cream helps protect them from the immune attack.',
      ],
      actionLinks: [
        { href: '/treatment-and-care', label: 'Compare creams with light treatment and surgery →' },
      ],
      sources: [
        { href: 'https://www.nhs.uk/conditions/vitiligo/treatment/', label: 'NHS: treatment' },
        {
          href: 'https://onlinelibrary.wiley.com/doi/10.1111/jdv.19450',
          label: 'International Vitiligo Task Force: treatment recommendations 2023',
        },
      ],
      nextChapter: { id: 'apply', label: 'How do I apply the cream correctly?' },
    },
    {
      id: 'apply',
      index: '02 / 07',
      title: 'How do I apply the cream correctly?',
      paragraphsBefore: ['Follow your own prescription first. These general steps help most creams work well:'],
      bullets: [
        'Apply to clean, dry skin.',
        'Use a thin layer only on the white patches, plus a small margin around the edge.',
        'Rub in gently until it disappears. Wash your hands afterwards, unless you are treating your hands.',
        'Try not to wash the area for a couple of hours.',
        'Use it at the same times each day. Linking it to brushing your teeth helps you remember.',
      ],
      subsections: [
        {
          title: 'How much, and where?',
          qaItems: [
            {
              question: 'How much?',
              answer:
                'A thin layer is enough. More cream does not work faster and can cause side effects. A "fingertip unit" (cream squeezed along the top part of an adult’s index finger) covers about two adult palms.',
            },
            {
              question: 'Near the eyes, lips or genitals?',
              answer: 'These areas have thin skin. Use only the product and schedule your doctor gave for that area.',
            },
            {
              question: 'Two different creams?',
              answer:
                'Two creams may look similar but serve different roles. Keep their original labels and ask which goes on which area. If directions conflict with what you remember from the appointment, check with the prescriber or pharmacist.',
            },
          ],
        },
      ],
      nextChapter: { id: 'steroid-breaks', label: 'Why “one week on, one week off”?' },
    },
    {
      id: 'steroid-breaks',
      index: '03 / 07',
      title: 'Why “one week on, one week off”?',
      paragraphsBefore: [
        'Strong steroid creams can thin the skin if used every day for a long time. Doctors often use cycles, such as one week on and one week off, or alternating weeks with tacrolimus. Keep a calendar so you know which week you are on.',
        'Ask what irritation is expected and what warrants contacting the clinic. More frequent application does not automatically improve a result.',
      ],
      nextChapter: { id: 'ruxolitinib', label: 'What should I know about ruxolitinib cream?' },
    },
    {
      id: 'ruxolitinib',
      index: '04 / 07',
      title: 'What should I know about ruxolitinib cream?',
      paragraphsBefore: [
        'Ruxolitinib 1.5% cream (brand name Opzelura) is a topical JAK inhibitor. The US indication covers non-segmental vitiligo from age 12; treatment is limited to up to 10% body surface area. The EU indication also specifies facial involvement.',
        'In the pivotal studies described by the FDA, about 30% reached at least 75% improvement in a facial score at week 24, versus about 10% using vehicle cream. This is not a guarantee or a measure of total-body clearance.',
        'Response may require more than 24 weeks. The US label uses twice-daily application. The current local label, maximum treated area, other medicines and safety history must be checked.',
        'Before deciding, ask whether your type and extent fit the indication, how much cream the plan requires, what it will cost over time and when the clinician would reassess benefit. Read the safety summary in the updates page before equating “a cream” with “risk free”.',
      ],
      actionLinks: [
        { href: '/latest-developments#ruxolitinib', label: 'Read the approval and safety context →' },
      ],
      sources: [
        {
          href: 'https://www.fda.gov/drugs/news-events-human-drugs/fda-approves-topical-treatment-addressing-repigmentation-vitiligo-patients-aged-12-and-older',
          label: 'FDA: ruxolitinib approval and trial results',
        },
        { href: 'https://www.ema.europa.eu/en/medicines/human/EPAR/opzelura', label: 'EMA: ruxolitinib cream' },
      ],
      nextChapter: { id: 'results', label: 'How long until a cream works?' },
    },
    {
      id: 'results',
      index: '05 / 07',
      title: 'How long until a cream works?',
      paragraphsBefore: [
        'Vitiligo treatment takes months, not weeks. In the first 1-2 months there is usually no visible change, because treatment is calming the immune attack first. Tiny brown dots, often around hair roots, are an early sign of colour returning.',
        'The face and neck usually respond best. The hands, fingers, feet, lips and areas over bones respond more slowly and less completely. It is normal for your face to improve before your hands.',
        'Keep monthly photos in the same light and position. They show small changes you might otherwise miss.',
      ],
      actionLinks: [
        { href: '/treatment-and-care#timeline', label: 'See the month-by-month treatment timeline →' },
      ],
      nextChapter: { id: 'side-effects', label: 'Which side effects matter?' },
    },
    {
      id: 'side-effects',
      index: '06 / 07',
      title: 'Which side effects matter?',
      table: {
        headers: ['Treatment', 'Common and usually mild', 'Contact your doctor if'],
        rows: [
          [
            'Tacrolimus or pimecrolimus',
            'Burning, warmth or itching in the first 1-2 weeks; facial flushing with alcohol',
            'Blisters, oozing, swelling, or burning getting worse',
          ],
          [
            'Steroid creams',
            'Usually none when used as directed',
            'Skin looks thin or shiny, stretch marks, visible small veins, acne-like spots',
          ],
          ['JAK cream', 'Acne, cold-like symptoms', 'Fever or shingles'],
        ],
      },
      paragraphsAfterTable: [
        'Do not stop, start or change prescription doses yourself. Ask your treating clinic first.',
      ],
      nextChapter: { id: 'missed', label: 'Missed days and leftover creams' },
    },
    {
      id: 'missed',
      index: '07 / 07',
      title: 'Missed days and leftover creams',
      paragraphsBefore: [
        'If you missed some days, go back to your prescribed routine. Never apply a double dose or a thicker layer to make up for missed days, as this only increases the risk of irritation.',
        'Do not extend or restart an old prescription without advice. Creams have expiry dates, and what suited an old stable patch may not suit a new active one.',
        'If you are pregnant or planning a pregnancy, ask your dermatologist and obstetrician to review every cream and tablet you use.',
      ],
      actionLinks: [
        { href: '/journey-for-my-child#options', label: 'Vitiligo treatment choices for children →' },
        { href: '/faqs', label: 'Vitiligo FAQs: creams, pregnancy and daily care →' },
      ],
      nextChapter: { id: 'related', label: 'Choose where to go next' },
    },
  ],
};
