export interface FaqItem {
  id: string;
  category: string;
  question: string;
  answer: string[];
  medicalAdvice?: string;
  relatedLinks?: { label: string; href: string }[];
  popular?: boolean;
  keywords: string[];
}

export interface FaqCategory {
  id: string;
  title: string;
  shortDescription: string;
  iconName: 'Search' | 'BookOpen' | 'Pill' | 'Activity' | 'Layers' | 'ShieldCheck' | 'RotateCcw' | 'Heart' | 'Baby';
}

export const FAQ_CATEGORIES: FaqCategory[] = [
  {
    id: 'noticing',
    title: 'Noticing White Patches',
    shortDescription: 'First signs, diagnosis, skin examinations, and what to do when you see a light patch.',
    iconName: 'Search',
  },
  {
    id: 'understanding',
    title: 'Understanding Vitiligo',
    shortDescription: 'Biology, autoimmune mechanisms, types of vitiligo, health connections, and timelines.',
    iconName: 'BookOpen',
  },
  {
    id: 'treatment',
    title: 'Treatment & Medication',
    shortDescription: 'Topical creams, phototherapy, oral pulse therapy, ruxolitinib, and day-to-day routines.',
    iconName: 'Pill',
  },
  {
    id: 'progress',
    title: 'Treatment Progress',
    shortDescription: 'Timeline of results, early signs of pigment return, managing side effects, and expectations.',
    iconName: 'Activity',
  },
  {
    id: 'advanced',
    title: 'Advanced Treatments',
    shortDescription: 'Combination therapies, oral JAK tablets, surgical grafting, and managing stubborn areas.',
    iconName: 'Layers',
  },
  {
    id: 'maintenance',
    title: 'Maintenance & Relapse',
    shortDescription: 'Protecting returned pigment, twice-weekly maintenance routines, and long-term stability.',
    iconName: 'ShieldCheck',
  },
  {
    id: 'relapse',
    title: 'When Vitiligo Returns',
    shortDescription: 'What to do if patches spread or return, fast-spreading care, and staying supported.',
    iconName: 'RotateCcw',
  },
  {
    id: 'everyday',
    title: 'Everyday Life with Vitiligo',
    shortDescription: 'Diet, sun safety, makeup camouflage, hair dyes, relationships, and emotional health.',
    iconName: 'Heart',
  },
  {
    id: 'parents-pregnancy',
    title: 'Parents & Pregnancy',
    shortDescription: 'Pediatric treatments, school support, fertility, medication safety during pregnancy, and folic acid.',
    iconName: 'Baby',
  },
];

/** Questions merged into another one, so links people saved or shared still open the right answer. */
export const FAQ_MERGED_IDS: Record<string, string> = {
  'faq-4-18': 'faq-8-6',
  'faq-6-3': 'faq-6-2',
};

export const FAQ_POPULAR_IDS = [
  'faq-2-2', // Is there a permanent cure?
  'faq-1-2', // Is vitiligo contagious? / Safed daag
  'faq-2-3', // Will vitiligo spread throughout my body?
  'faq-8-2', // Can I eat fish with curd or milk?
  'faq-2-12', // How long does vitiligo treatment take?
  'faq-7-7', // Can stress cause vitiligo?
  'faq-4-3', // Why is my face improving but not my hands?
  'faq-6-5', // Is my vitiligo cured now? Can it return?
];

export const FAQ_ITEMS: FaqItem[] = [
  // ==========================================
  // Category 1: Noticing White Patches
  // ==========================================
  {
    id: 'faq-1-1',
    category: 'noticing',
    question: 'I have a white patch on my skin. Is it vitiligo?',
    answer: [
      'It might be, but many other skin conditions also cause light or white patches. These include fungal infections (such as tinea versicolor), dry skin patches in children (pityriasis alba), post-inflammatory hypopigmentation left after an eczema flare or skin injury, and birthmarks.',
      'Only a dermatologist (skin specialist) can diagnose vitiligo for sure. They will examine your skin closely, often using a specialized ultraviolet light called a Wood\'s lamp. This examination is completely quick, non-invasive, and painless.',
    ],
    medicalAdvice: 'Book a consultation with a board-certified dermatologist. Take clear, well-lit photos of the patch today with a date so you can demonstrate whether it is growing or changing.',
    relatedLinks: [
      { label: 'Noticed a White Patch? Guide', href: '/journey-noticed' },
      { label: 'Understand Skin Pigment Biology', href: '/understand-vitiligo' },
    ],
    keywords: ['white patch', 'diagnosis', 'woods lamp', 'light spot', 'first signs', 'doctor', 'is it vitiligo'],
  },
  {
    id: 'faq-1-2',
    category: 'noticing',
    popular: true,
    question: 'Is it safed daag, leucoderma, or phulbehri? Is vitiligo contagious?',
    answer: [
      'Yes, these are common regional names for the same condition: vitiligo. "Leucoderma" is simply the medical Greek translation for "white skin" (leuco = white, derma = skin). In South Asia, names like safed daag, phulbehri, or venkushtam have historically been used.',
      'Vitiligo is NOT contagious. It cannot be caught, passed on by touch, sharing food, swimming, or breathing the same air. It is not an infection, not a curse, not dirty, and not a punishment. It occurs when the immune system mistakenly targets the pigment-producing cells (melanocytes) in isolated skin areas.',
    ],
    relatedLinks: [
      { label: 'Is leucoderma the same as vitiligo?', href: '/understand-vitiligo#leucoderma' },
      { label: 'Debunking Stigma & Misconceptions', href: '/understand-vitiligo/stigma-and-misconceptions' },
    ],
    keywords: ['safed daag', 'leucoderma', 'phulbehri', 'contagious', 'touch', 'infectious', 'cause'],
  },
  {
    id: 'faq-1-5',
    category: 'noticing',
    question: 'Could my light patch be a fungal infection?',
    answer: [
      'Yes, it very well could be. A very common superficial fungal infection called tinea versicolor (pityriasis versicolor) causes light, discoloured patches, most frequently on the upper chest, back, neck, and upper arms.',
      'Unlike vitiligo, fungal patches are usually slightly scaly when gently scratched and may itch, especially in warm, humid weather or after sweating. A dermatologist can easily confirm or rule this out in the clinic with a painless skin scraping examined under a microscope.',
    ],
    medicalAdvice: 'Do not use mixed over-the-counter "steroid plus antifungal" combination creams from a pharmacy without a prescription. Topical steroids can thin your skin, worsen underlying infections, and make accurate diagnosis much harder.',
    relatedLinks: [
      { label: 'Patient Guide: What Might This Patch Be?', href: '/journey-noticed' },
    ],
    keywords: ['fungal infection', 'tinea versicolor', 'pityriasis alba', 'scaling', 'itching', 'chest', 'back'],
  },
  {
    id: 'faq-1-9',
    category: 'noticing',
    question: 'Which doctor should I see, and what should I bring to my appointment?',
    answer: [
      'You should consult a dermatologist—a qualified medical doctor with specialized postgraduate residency training in skin disorders (MD, DNB, or Board-Certified FAAD).',
      'To make the most of your first visit, bring the following:',
      '• Dated photos showing when the patches first appeared and how they have developed over time.',
      '• A complete list of any creams, homeopathic remedies, ayurvedic oils, or home pastes you have applied.',
      '• Details of your medical history, especially autoimmune conditions such as thyroid disorders or diabetes.',
      '• Family medical history regarding vitiligo, premature gray hair, or autoimmune diseases.',
      '• A written list of your top questions so you don’t forget anything during your consultation.',
    ],
    relatedLinks: [
      { label: 'Doctor Visit Preparation Checklist', href: '/resources' },
      { label: 'Find a Dermatologist', href: '/resources' },
    ],
    keywords: ['dermatologist', 'doctor appointment', 'what to bring', 'checklist', 'questions'],
  },
  {
    id: 'faq-1-10',
    category: 'noticing',
    question: 'How urgent is vitiligo? Can I wait to see a doctor?',
    answer: [
      'Vitiligo is not a medical emergency, and it is not life-threatening. You do not need to rush to an emergency room.',
      'However, you should not delay seeking a dermatological assessment. Clinical evidence proves that vitiligo responds significantly better to medical treatments when therapy is started early—especially while the patches are newly formed, small, and active.',
    ],
    medicalAdvice: 'If you notice patches spreading rapidly over a few weeks or new confetti-like dots appearing, try to schedule an appointment with a dermatologist within a few days to promptly stabilize the immune response.',
    relatedLinks: [
      { label: 'Guide: Patches Changing or Spreading', href: '/journey-changing' },
    ],
    keywords: ['urgent', 'emergency', 'delay', 'wait', 'early treatment', 'spreading fast'],
  },
  {
    id: 'faq-1-13',
    category: 'noticing',
    question: 'Did a cut, burn, friction, or tight clothing cause this white patch?',
    answer: [
      'They did not cause the underlying autoimmune tendency, but physical trauma may have triggered the patch. In individuals genetically prone to vitiligo, depigmentation frequently emerges at sites of skin injury, abrasion, cuts, burns, or chronic friction. Dermatologists call this the Koebner phenomenon (isomorphic response).',
      'Frequent trigger sites include tight waistbands, bra straps, belt buckles, tight watch straps, friction from stiff shoes, repeated shaving nicks, or pressure from a traditional bindi.',
      'Being gentle with your skin, avoiding aggressive scratching, and choosing comfortable clothing can help minimize the formation of new patches.',
    ],
    relatedLinks: [
      { label: 'Understanding Triggers & Koebner Phenomenon', href: '/understand-vitiligo' },
      { label: 'Daily Care & Clothing Tips', href: '/living-with-vitiligo' },
    ],
    keywords: ['koebner phenomenon', 'cut', 'burn', 'friction', 'tight clothes', 'scratching', 'trigger'],
  },

  // ==========================================
  // Category 2: Understanding Vitiligo
  // ==========================================
  {
    id: 'faq-2-2',
    category: 'understanding',
    popular: true,
    question: 'Is there a permanent cure for vitiligo?',
    answer: [
      'Currently, there is no permanent genetic cure for vitiligo. However, highly effective evidence-based treatments exist that can arrest the progression and restore substantial skin pigment for many individuals.',
      'Modern dermatological care focuses on three distinct therapeutic milestones:',
      '1. Halting progression: Stopping active immune attack and preventing new white patches from forming.',
      '2. Repigmentation: Stimulating follicular and marginal melanocyte stem cells to produce melanin again.',
      '3. Long-term maintenance: Protecting the regained colour with low-frequency topical regimens to minimize relapse.',
      'Medical research is advancing rapidly, with breakthrough targeted topical and systemic JAK inhibitors now clinically approved and novel biologic therapies in advanced clinical trials.',
    ],
    relatedLinks: [
      { label: 'Can vitiligo be cured?', href: '/understand-vitiligo#cure' },
      { label: 'Treatment & Care Overview', href: '/treatment-and-care' },
      { label: 'Latest Drug Pipelines & Research', href: '/latest-developments' },
    ],
    keywords: ['cure', 'permanent cure', 'reversal', 'repigmentation', 'jak inhibitors', 'stop spread'],
  },
  {
    id: 'faq-2-3',
    category: 'understanding',
    popular: true,
    question: 'Will vitiligo spread all over my entire body?',
    answer: [
      'No one can predict the exact trajectory for every individual, but the majority of people do NOT experience total depigmentation across their entire body.',
      'In many people, vitiligo remains confined to a few localized patches for decades. In others, it progresses in intermittent waves or flares, often followed by long plateaus of stability.',
      'Furthermore, about 10% to 15% of individuals have Segmental Vitiligo—a subtype affecting only one dermatome or side of the body. Segmental vitiligo typically spreads for 6 to 18 months during onset and then stops spreading entirely.',
      'Modern dermatological therapies can often successfully stabilize active progression and prevent widespread dissemination.',
    ],
    relatedLinks: [
      { label: 'What makes vitiligo spread?', href: '/journey-changing#why' },
      { label: 'Segmental vitiligo', href: '/segmental-vitiligo' },
      { label: 'Guide to Active & Changing Vitiligo', href: '/journey-changing' },
      { label: 'Stable Vitiligo Management', href: '/journey-steady' },
    ],
    keywords: ['spread', 'whole body', 'segmental', 'non-segmental', 'progression', 'uncontrolled'],
  },
  {
    id: 'faq-2-5',
    category: 'understanding',
    question: 'What do "active" and "stable" vitiligo mean, and why does it matter?',
    answer: [
      '• Active Vitiligo: Means the disease is currently progressing. Existing patches are expanding, their borders look blurred or trichrome, new patches are emerging, or tiny confetti-like white dots appear.',
      '• Stable Vitiligo: Means there have been no new patches, no expansion of existing lesions, and no Koebner phenomenon for at least 12 continuous months.',
      'This distinction is critical because treatment strategies are fundamentally different. Active vitiligo requires anti-inflammatory stabilization (such as topical steroids, tacrolimus, or oral mini-pulse therapy) to halt the immune attack. Surgical treatments like skin grafting (MKTP) are strictly contraindicated in active disease and can only succeed in proven stable vitiligo.',
    ],
    relatedLinks: [
      { label: 'Understand Clinical Staging', href: '/understand-vitiligo' },
      { label: 'Surgical Options for Stable Vitiligo', href: '/treatment-and-care' },
    ],
    keywords: ['active vitiligo', 'stable vitiligo', 'stability', 'progression', 'staging'],
  },
  {
    id: 'faq-2-8',
    category: 'understanding',
    question: 'Is vitiligo linked to thyroid disease or other autoimmune disorders?',
    answer: [
      'Yes. Because vitiligo is an autoimmune condition where the body’s immune system mistakenly targets self-cells, people with vitiligo have a statistically higher likelihood of co-occurring autoimmune conditions.',
      'Autoimmune thyroid disease (such as Hashimoto’s thyroiditis or Graves’ disease) is by far the most common association, affecting approximately 15% to 20% of vitiligo patients over their lifetime.',
      'Other less frequent associations include type 1 diabetes mellitus, alopecia areata (patchy hair loss), rheumatoid arthritis, and pernicious anaemia.',
    ],
    medicalAdvice: 'Dermatologists routinely recommend baseline and periodic blood tests for thyroid-stimulating hormone (TSH) and anti-TPO antibodies. Tell your physician if you feel unusual fatigue, sudden weight changes, hair thinning, or temperature sensitivity.',
    relatedLinks: [
      { label: 'Biology & Autoimmune Mechanisms', href: '/understand-vitiligo' },
    ],
    keywords: ['thyroid', 'autoimmune', 'hashimoto', 'diabetes', 'alopecia', 'blood test', 'tsh'],
  },
  {
    id: 'faq-2-12',
    category: 'understanding',
    popular: true,
    question: 'How long will vitiligo treatment take to show results?',
    answer: [
      'Vitiligo treatment is measured in months, not days or weeks. Patients must approach care with patience and realistic expectations.',
      'Most clinical trials show that the earliest visible signs of repigmentation (such as tiny follicular freckles) typically emerge after 2 to 3 months of consistent treatment. Substantial, cosmetically pleasing repigmentation usually requires 6 to 12 months, and in some body regions, up to 18 to 24 months.',
      'This slow timeline occurs because dormant melanocyte stem cells in the hair follicles must first be freed from immune attack, receive signals to divide, migrate upwards into the epidermis, and begin synthesizing new melanin granules.',
    ],
    relatedLinks: [
      { label: 'What Treatment Demands and Delivers', href: '/treatment-and-care' },
    ],
    keywords: ['how long', 'treatment duration', 'timeline', 'patience', 'months', 'results time'],
  },
  {
    id: 'faq-2-13',
    category: 'understanding',
    question: 'Which body parts respond best and fastest to treatment?',
    answer: [
      'Anatomical location has a massive impact on treatment success:',
      '• Best & Fastest: The face and neck repigment fastest and most completely. The facial skin has exceptional blood supply and a very high density of hair follicles, which serve as the primary reservoir for melanocyte stem cells.',
      '• Moderate: The chest, back, abdomen, upper arms, and upper legs respond well, though they generally require several additional months.',
      '• Slowest & Most Resistant: The fingers, back of hands, toes, feet, lips (mucosal borders), and bony prominences (wrists, elbows, ankles). These areas have virtually no hair follicles and experience constant friction and reduced vascularity.',
      'It is completely normal and expected for facial patches to heal while hands show very little initial change.',
    ],
    relatedLinks: [
      { label: 'Comparing Body Areas & Outcomes', href: '/treatment-and-care' },
    ],
    keywords: ['face vs hands', 'body parts', 'fingers', 'hair roots', 'repigmentation rate', 'lips'],
  },
  {
    id: 'faq-2-19',
    category: 'understanding',
    question: 'I feel ashamed, anxious, and depressed since my diagnosis. Is this normal?',
    answer: [
      'Yes, these feelings are deeply common, completely understandable, and entirely valid. Because skin is intimately linked to personal identity, social confidence, and cultural perceptions, receiving a vitiligo diagnosis often triggers grief, anxiety, and social withdrawal.',
      'You are not alone, and emotional support is proven to make a measurable difference. Connecting with peer support communities, opening up to trusted friends or family, and engaging with psychodermatology specialists or cognitive behavioral therapy (CBT) can dramatically restore emotional resilience.',
    ],
    medicalAdvice: 'If you ever feel overwhelmed, hopeless, or experience thoughts of self-harm, please seek immediate help. In India, call Tele-MANAS on 14416 (toll-free, 24/7 mental health helpline) or visit your nearest medical centre.',
    relatedLinks: [
      { label: 'Mental Wellbeing & Coping Strategies', href: '/living-with-vitiligo' },
      { label: 'Global Patient Support Directory', href: '/resources' },
    ],
    keywords: ['depression', 'anxiety', 'ashamed', 'mental health', 'counseling', 'stigma', 'tele-manas'],
  },

  // ==========================================
  // Category 3: Treatment & Medication
  // ==========================================
  {
    id: 'faq-3-1',
    category: 'treatment',
    question: 'How do I apply my prescribed vitiligo cream correctly?',
    answer: [
      'Applying your topical medication correctly maximizes clinical efficacy while reducing unwanted side effects. Follow this step-by-step routine:',
      '1. Wash the area gently with a mild cleanser and pat completely dry with a soft towel.',
      '2. Apply a thin, even layer strictly over the depigmented patches, extending only 1–2 mm into the surrounding normal border.',
      '3. Gently massage the cream in circular motions until it is fully absorbed into the skin.',
      '4. Thoroughly wash your hands with soap after application (unless your hands are the treatment target).',
      '5. Avoid washing the treated area, applying cosmetics, or heavy sweating for at least 2 hours.',
      '6. Establish a regular routine—applying your cream at the exact same times every day (such as immediately after morning and evening tooth-brushing).',
    ],
    relatedLinks: [
      { label: 'Topical Creams & Application Guide', href: '/vitiligo-creams#apply' },
    ],
    keywords: ['cream application', 'how to apply', 'tacrolimus', 'steroid cream', 'routine'],
  },
  {
    id: 'faq-3-2',
    category: 'treatment',
    question: 'How much cream should I use? Does applying more work faster?',
    answer: [
      'Applying a thick layer does NOT speed up repigmentation; it only increases the likelihood of cutaneous side effects and wastes costly medication.',
      'Dermatologists use the standardized "Fingertip Unit" (FTU):',
      '• One FTU is the amount of cream squeezed from a standard tube nozzle along the tip of an adult’s index finger (from the distal skin crease to the very tip).',
      '• One FTU provides enough medication to cover an anatomical surface area equivalent to two adult palms with fingers closed.',
      'Always adhere to any weekly tube limits prescribed by your dermatologist, particularly when using potent topical steroids or topical JAK inhibitors.',
    ],
    relatedLinks: [
      { label: 'Safety Guidelines for Topical Therapies', href: '/vitiligo-creams#side-effects' },
    ],
    keywords: ['fingertip unit', 'how much cream', 'dose', 'ftu', 'excess cream', 'side effects'],
  },
  {
    id: 'faq-3-4',
    category: 'treatment',
    question: 'Why did my doctor prescribe a steroid cream "one week on, one week off"?',
    answer: [
      'Potent and super-potent topical corticosteroids (such as clobetasol propionate or mometasone) are very effective at damping down immune-mediated melanocyte destruction. However, uninterrupted daily application over weeks or months can cause cutaneous side effects, including skin thinning (atrophy), dilated blood vessels (telangiectasia), and stretch marks (striae).',
      'To prevent this, dermatologists frequently use pulsed or cyclical regimens—such as "one week on, one week off", or alternating one week of steroid with one week of non-steroidal tacrolimus. This pulsed strategy maintains strong therapeutic benefit while allowing your skin barrier time to recover.',
    ],
    relatedLinks: [
      { label: 'Steroid creams: why doctors use breaks', href: '/vitiligo-creams#steroid-breaks' },
    ],
    keywords: ['steroid cycling', 'one week on', 'skin thinning', 'pulsed steroid', 'tacrolimus alternate'],
  },
  {
    id: 'faq-3-6',
    category: 'treatment',
    question: 'What is phototherapy, and how does it work for vitiligo?',
    answer: [
      'Phototherapy is an established medical treatment using specific wavelengths of medical ultraviolet light—most commonly Narrowband UVB (nbUVB, 311 nanometers).',
      'During a session, you stand inside an enclosed medical light cabin (or place hands/feet into targeted units) for a duration ranging from a few seconds to a few minutes.',
      'Phototherapy delivers a dual therapeutic action:',
      '1. Local immunosuppression: It calms active cytotoxic T-cell attacks in the epidermis.',
      '2. Stem cell stimulation: It activates dormant melanocyte precursors located in the hair outer root sheath, prompting them to divide, produce melanin, and migrate into the depigmented skin.',
      'Treatment is typically administered 2 to 3 times weekly for 6 to 12 months.',
    ],
    relatedLinks: [
      { label: 'Phototherapy Regimens & Protocols', href: '/treatment-and-care' },
    ],
    keywords: ['phototherapy', 'narrowband uvb', 'nbuvb', 'light therapy', '311nm', 'how phototherapy works'],
  },
  {
    id: 'faq-3-7',
    category: 'treatment',
    question: 'How do I prepare for a phototherapy session?',
    answer: [
      'To ensure safety and optimal light transmission, follow these clinic rules:',
      '• Do not apply topical creams, moisturizers, perfumes, deodorants, or essential oils on treated skin within 2 hours before your session (some ingredients block UV or trigger severe photo-allergic reactions).',
      '• Always wear the specialized UV-opaque eye goggles provided by the clinic during the entire cabin illumination.',
      '• Wear the exact same style of undergarments or clothing during every session so previously unexposed skin is not suddenly burned by a high light dose.',
      '• Inform the clinical staff before every session if you have started any new oral antibiotics, blood pressure pills, or pain relievers, as many common drugs cause photosensitivity.',
      '• Report any lingering redness or stinging from your previous session before stepping into the machine.',
    ],
    relatedLinks: [
      { label: 'What happens during phototherapy', href: '/treatment-and-care#phototherapy' },
    ],
    keywords: ['phototherapy preparation', 'goggles', 'eye protection', 'uv session', 'sunscreen before phototherapy'],
  },
  {
    id: 'faq-3-9',
    category: 'treatment',
    question: 'Can I just sit in natural sunlight instead of getting phototherapy?',
    answer: [
      'No, you should never attempt uncontrolled sunbathing as a substitute for medical phototherapy.',
      'Natural sunlight contains an unpredictable, variable spectrum of UVA, UVB, and intense infrared radiation that changes depending on the time of day, season, and cloud cover. Because vitiligo patches lack melanin, they have zero natural UV protection and burn rapidly.',
      'Severe sunburn triggers acute cellular inflammation, which can induce the Koebner phenomenon and cause vitiligo to spread aggressively.',
      'While some dermatologists in rural areas prescribe strictly timed morning sunlight (heliotherapy) with specific protective protocols, this must only be done under direct medical instruction.',
    ],
    relatedLinks: [
      { label: 'Sun Protection & Safety', href: '/living-with-vitiligo' },
    ],
    keywords: ['sunlight', 'sitting in sun', 'heliotherapy', 'sunburn', 'sun substitute'],
  },
  {
    id: 'faq-3-11',
    category: 'treatment',
    question: 'My doctor prescribed steroid tablets only on weekends. Why?',
    answer: [
      'This regimen is known as Oral Mini-Pulse (OMP) therapy—most commonly using low-dose dexamethasone or betamethasone taken on two consecutive days each week (e.g., Saturday and Sunday mornings).',
      'Dermatologists prescribe OMP specifically when vitiligo is actively spreading or unstable. Taking oral corticosteroids in intermittent mini-pulses delivers a strong burst of anti-inflammatory control to halt rapid disease progression, while giving the body five days off to prevent systemic steroid side effects such as adrenal suppression and Cushingoid symptoms.',
    ],
    medicalAdvice: 'Never adjust your pulse steroid dose or stop abruptly on your own. Immediately report significant weight gain, persistent sleeplessness, elevated blood pressure, severe mood changes, or stomach pain to your doctor.',
    relatedLinks: [
      { label: 'Oral treatments for vitiligo', href: '/treatment-and-care#systemic' },
    ],
    keywords: ['oral mini pulse', 'omp', 'weekend steroids', 'dexamethasone', 'betamethasone', 'rapid spread'],
  },
  {
    id: 'faq-3-13',
    category: 'treatment',
    question: 'What is ruxolitinib (Opzelura) cream, and how does it work?',
    answer: [
      'Ruxolitinib 1.5% cream (brand name Opzelura) is the first FDA- and EMA-approved targeted medical therapy specifically indicated for the treatment of non-segmental vitiligo in adults and adolescents aged 12 years and older.',
      'It belongs to a class of medications called Janus Kinase (JAK) inhibitors. Ruxolitinib directly blocks the JAK1 and JAK2 intracellular enzymatic pathways that downstream interferon-gamma (IFN-γ) uses to instruct immune cells to destroy melanocytes. By silencing this signal, it allows melanocyte stem cells to regenerate.',
      'It is applied as a thin layer twice daily to affected patches, limited to a maximum of 10% of total body surface area at one time. Clinical trials show progressive repigmentation emerging between 24 and 52 weeks.',
    ],
    relatedLinks: [
      { label: 'Ruxolitinib cream: results and what to ask', href: '/vitiligo-creams#ruxolitinib' },
      { label: 'Latest Drug Approvals', href: '/latest-developments' },
    ],
    keywords: ['ruxolitinib', 'opzelura', 'jak inhibitor', 'topical jak', 'fda approved', 'mechanism'],
  },
  {
    id: 'faq-3-16',
    category: 'treatment',
    question: 'How do I remember to use my topical treatment every day?',
    answer: [
      'Consistency over many months is the single most important factor for treatment success. Helpful behavioral strategies include:',
      '• Habit Stacking: Anchor your cream application to an established daily habit, such as right after brushing your teeth in the morning and at night.',
      '• Visual Triggers: Store your cream in plain sight next to your toothbrush or bedside table (out of reach of young children).',
      '• Smartphone Alarms: Set two recurring daily alarms labeled with positive reminders.',
      '• Monthly Photo Journal: Take standardized photos on the 1st of every month. Seeing subtle repigmentation freckles provides powerful motivation to keep going.',
    ],
    relatedLinks: [
      { label: 'How to use your vitiligo cream', href: '/vitiligo-creams#apply' },
    ],
    keywords: ['treatment adherence', 'remember cream', 'habits', 'consistency', 'alarms'],
  },
  {
    id: 'faq-3-17',
    category: 'treatment',
    question: 'How should I take photos to accurately track my treatment progress?',
    answer: [
      'Standardized photographic tracking is invaluable for you and your dermatologist:',
      '• Schedule: Take photos once a month, on the exact same date.',
      '• Consistent Lighting: Use natural daylight near a window, avoiding harsh camera flash or yellow incandescent lamps.',
      '• Standardized Pose: Keep the same distance, angle, and relaxed body posture each time.',
      '• Two Perspectives: Capture one wide framing photo showing the anatomical landmark, and one clear, sharp close-up of the patch.',
      '• Dedicated Folder: Store photos in a dedicated album labeled by date and body area so you can easily show your doctor during follow-up visits.',
    ],
    relatedLinks: [
      { label: 'Patient Appointment Toolkit', href: '/resources' },
    ],
    keywords: ['progress photos', 'track vitiligo', 'photography', 'documentation', 'medical photos'],
  },

  // ==========================================
  // Category 4: Treatment Progress
  // ==========================================
  {
    id: 'faq-4-1',
    category: 'progress',
    question: 'It has been one month and nothing has changed. Is my treatment working?',
    answer: [
      'Yes, this is completely normal and expected. Do not be discouraged or stop your regimen.',
      'During the first 4 to 8 weeks of therapy, medications are working beneath the visible skin surface to extinguish the microscopic immune inflammation and calm cytotoxic T-cell activity. Only after this autoimmune attack is quenched can dormant melanocyte stem cells begin waking up, dividing, and migrating.',
      'Visible freckles of colour rarely show up before 8 to 12 weeks of continuous daily care. Stopping early forfeits the progress already achieved under the skin.',
    ],
    relatedLinks: [
      { label: 'Vitiligo treatment timeline', href: '/treatment-and-care#timeline' },
    ],
    keywords: ['one month', 'no change', 'working', 'first month', 'slow progress', 'quitting'],
  },
  {
    id: 'faq-4-2',
    category: 'progress',
    question: 'What does returning skin colour look like at first?',
    answer: [
      'Repigmentation typically presents in one of three classic patterns:',
      '1. Perifollicular Repigmentation (Most Common): Tiny pinpoint brown dots or freckles emerge inside the white patch, centered directly around hair follicles. Over weeks, these freckles enlarge, multiply, and merge like islands forming a continent.',
      '2. Marginal Repigmentation: Colour slowly creeps inward from the hyperpigmented outer borders of the patch, gradually reducing the total circumference.',
      '3. Diffuse Clouding: The chalky-white patch softens into a light pink or faint tan hue across its entire surface before deepening to match natural skin tone.',
    ],
    relatedLinks: [
      { label: 'Repigmentation Signs & Milestones', href: '/treatment-and-care' },
    ],
    keywords: ['returning colour', 'early signs', 'perifollicular', 'freckles', 'brown dots', 'pigment return'],
  },
  {
    id: 'faq-4-3',
    category: 'progress',
    popular: true,
    question: 'My face is improving quickly, but my hands show no change. Why?',
    answer: [
      'This discrepancy is one of the most common experiences in vitiligo care and is entirely physiological.',
      'When skin repigments, the new melanocytes originate primarily from stem cells housed inside hair follicle sheaths. Facial skin has an extraordinary density of hair follicles and a rich capillary blood supply, providing an abundant reservoir of pigment cells.',
      'In contrast, the hands, fingers, wrists, and feet have very few hair follicles. In addition, our hands endure constant friction, frequent hand-washing, and reduced microcirculation, making repigmentation significantly slower and requiring more intensive, long-term combination care.',
    ],
    relatedLinks: [
      { label: 'Anatomical Variations in Care', href: '/treatment-and-care' },
    ],
    keywords: ['face vs hands', 'slow hands', 'acral vitiligo', 'fingers', 'hair follicles', 'blood supply'],
  },
  {
    id: 'faq-4-4',
    category: 'progress',
    question: 'The newly returned colour looks darker than my normal skin. Is that a problem?',
    answer: [
      'No, this is not a problem at all. In fact, it is a very reassuring sign that your melanocytes have successfully reactivated.',
      'Newly awakened melanocytes often enter a temporary phase of hyperactive melanin synthesis, especially during phototherapy or tacrolimus treatment. Over subsequent months, as the skin completes natural shedding cycles and maintenance routines take effect, the pigment naturally softens and harmonizes with your baseline complexion.',
    ],
    relatedLinks: [
      { label: 'Vitiligo treatment timeline', href: '/treatment-and-care#timeline' },
    ],
    keywords: ['darker skin', 'hyperpigmentation', 'mismatched colour', 'freckles darker', 'melanin hyperactivity'],
  },
  {
    id: 'faq-4-5',
    category: 'progress',
    question: 'My cream burns or stings when I apply it. Should I stop?',
    answer: [
      'A mild burning, warm tingling, or transient itch is very common with topical calcineurin inhibitors (tacrolimus and pimecrolimus) during the first 1 to 2 weeks of use. This sensation usually subsides as the cutaneous nerves adapt.',
      'Practical tips to minimize stinging:',
      '• Ensure the skin is 100% dry before application (wait 20 minutes after bathing).',
      '• Avoid hot water showers or saunas right before or after applying.',
      '• Keep the ointment tube in the refrigerator—the cool temperature provides instant soothing.',
      '• Note that consuming alcoholic beverages can trigger temporary facial flushing and stinging while using tacrolimus.',
    ],
    medicalAdvice: 'Contact your dermatologist if you experience blistering, swelling, persistent oozing, or worsening pain rather than mild stinging.',
    relatedLinks: [
      { label: 'Side effects of vitiligo creams', href: '/vitiligo-creams#side-effects' },
    ],
    keywords: ['burning cream', 'tacrolimus stinging', 'itching', 'refrigerator tip', 'side effects'],
  },
  {
    id: 'faq-4-9',
    category: 'progress',
    question: 'My skin turned pink or red after phototherapy. Is that normal?',
    answer: [
      'A mild, asymptomatic pink flush that appears 4 to 8 hours after your session and completely fades within 24 hours is the ideal clinical goal (called minimal erythema dose). It confirms that the UV dose was sufficient to activate the immune cells without causing tissue injury.',
      'However, if the redness is bright red, tender to the touch, painful, or persists for more than 24 hours, the UV dose was too high.',
    ],
    medicalAdvice: 'Always report redness to your clinic technician before your next session so they can hold or decrease the millijoule dose. If you develop blisters, severe peeling, or intense burning, contact your dermatologist immediately and skip your next scheduled session.',
    relatedLinks: [
      { label: 'Treatment side effects and what to do', href: '/treatment-and-care#side-effects' },
    ],
    keywords: ['redness after phototherapy', 'pink skin', 'erythema', 'uv dose', 'blisters'],
  },
  {
    id: 'faq-4-10',
    category: 'progress',
    question: 'Phototherapy is tanning my normal skin and making patches look more obvious. What should I do?',
    answer: [
      'This temporary contrast increase is very common. Normal surrounding skin contains active melanocytes that tan quickly when exposed to ultraviolet light, while the depigmented patches are still in the early phases of waking up.',
      'Do not panic—this contrast peak is temporary. As your white patches begin repigmenting and overall UV dosing stabilizes, the color differential closes. In the interim, dermatological camouflage makeup or high-SPF sunscreen applied strictly to the pigmented border can help balance your appearance.',
    ],
    relatedLinks: [
      { label: 'Cosmetic Camouflage Techniques', href: '/living-with-vitiligo' },
    ],
    keywords: ['tanning normal skin', 'contrast increase', 'patch more obvious', 'camouflage'],
  },
  {
    id: 'faq-4-15',
    category: 'progress',
    question: 'I forgot to apply my cream for an entire week. Have I ruined my progress?',
    answer: [
      'No, you have definitely not ruined your progress. Vitiligo management is a marathon spanning many months, and a temporary interruption will not erase biological gains.',
      'Simply resume your prescribed daily routine immediately. Never apply a double dose or slather on excessive layers to "make up" for missed days, as this only increases irritation risks. If frequent forgetting is a challenge, implement the reminder strategies discussed in Question 3.16.',
    ],
    relatedLinks: [
      { label: 'Missed days and leftover creams', href: '/vitiligo-creams#missed' },
    ],
    keywords: ['missed doses', 'forgot cream for a week', 'ruined treatment', 'resume medication'],
  },
  {
    id: 'faq-4-23',
    category: 'progress',
    question: 'I have spent significant money and see little change. Should I stop?',
    answer: [
      'Your financial and emotional exhaustion is completely valid. Long-term medical therapy can be stressful and expensive.',
      'Before making a final decision, evaluate two benchmarks: First, have you completed at least 6 months of uninterrupted care? Second, has active spreading halted? Even if new colour has not yet appeared, stopping the spread is a major clinical victory that prevents irreversible melanocyte loss.',
      'If your current protocol is financially unsustainable, discuss lower-cost alternatives with your dermatologist, such as generic topical agents, government hospital phototherapy, or home nbUVB panels.',
    ],
    medicalAdvice: 'Consult with your dermatologist before stopping abruptly. They can help you transition to a sustainable, low-cost maintenance strategy.',
    relatedLinks: [
      { label: 'Check eligibility, access and cost', href: '/treatment-and-care#access' },
    ],
    keywords: ['expensive treatment', 'spent money', 'frustrated', 'cost', 'home phototherapy', 'low cost'],
  },

  // ==========================================
  // Category 5: Advanced Treatments
  // ==========================================
  {
    id: 'faq-5-1',
    category: 'advanced',
    question: 'Nothing has worked so far. Is my vitiligo completely untreatable?',
    answer: [
      'Not necessarily. Biological responses vary widely among individuals, and failing a first-line topical cream or basic protocol does not mean your condition is untreatable.',
      'Dermatologists have multiple therapeutic tiers to explore, including combining targeted phototherapy with dual topicals, transitioning to newer targeted JAK inhibitors, oral pulse therapies, or evaluating surgical cell grafting if your patches are stable.',
      'Furthermore, if your patches have stopped spreading, that alone is a clinical success that preserves healthy surrounding skin.',
    ],
    medicalAdvice: 'Request a comprehensive treatment review or consider seeking a second opinion from a specialist vitiligo clinic at a major tertiary medical centre or academic teaching hospital.',
    relatedLinks: [
      { label: 'Advanced Treatments & Surgery', href: '/treatment-and-care' },
      { label: 'Find a Specialist Vitiligo Clinic', href: '/resources' },
    ],
    keywords: ['untreatable', 'nothing worked', 'treatment failure', 'second opinion', 'specialist clinic'],
  },
  {
    id: 'faq-5-2',
    category: 'advanced',
    question: 'Why does a treatment work wonders for someone else but not for me?',
    answer: [
      'Vitiligo is a complex, heterogeneous autoimmune disease. Several clinical variables dictate how your skin responds:',
      '• Anatomical location (facial areas have deep hair follicle reservoirs, whereas hands and feet have almost none).',
      '• Duration of lesions (patches present for 10 years have deeper melanocyte depletion than patches formed 6 months ago).',
      '• Leukotrichia (whether hair follicles inside the patch have turned white).',
      '• Disease activity (active inflammation requires stabilization before repigmentation can occur).',
      '• Individual genetic variations in drug metabolism and immune receptors.',
      'None of this is your fault. Recognizing these factors helps your doctor pivot to a tailored protocol that fits your skin profile.',
    ],
    relatedLinks: [
      { label: 'Vitiligo treatment options compared', href: '/treatment-and-care' },
      { label: 'Long-term vitiligo: outlook and next steps', href: '/journey-long-journey' },
    ],
    keywords: ['why treatment works for others', 'response variation', 'leukotrichia', 'individual response'],
  },
  {
    id: 'faq-5-3',
    category: 'advanced',
    question: 'Will combining multiple treatments work better than using one alone?',
    answer: [
      'In the vast majority of clinical studies, yes. Combination therapy is the gold standard in modern vitiligo management.',
      'Combining phototherapy (nbUVB) with a topical agent (such as topical tacrolimus, corticosteroids, or ruxolitinib cream) yields significantly higher rates and faster speeds of repigmentation than monotherapy alone. Phototherapy wakes up the melanocyte stem cells, while the topical cream protects emerging cells from localized immune attack.',
    ],
    relatedLinks: [
      { label: 'Vitiligo treatment options compared', href: '/treatment-and-care' },
      { label: 'Vitiligo creams: types, use and side effects', href: '/vitiligo-creams' },
    ],
    keywords: ['combination therapy', 'combining treatments', 'nbuvb plus cream', 'synergy', 'gold standard'],
  },
  {
    id: 'faq-5-4',
    category: 'advanced',
    question: 'Can I take oral systemic JAK inhibitor tablets for vitiligo?',
    answer: [
      'Oral JAK inhibitor tablets (such as upadacitinib, ritlecitinib, or tofacitinib) are systemic medications that suppress the immune attack from inside the body. In Europe, oral upadacitinib (Rinvoq) achieved historical regulatory approval in 2026 for extensive non-segmental vitiligo in patients aged 12 and older. Availability differs by country.',
      'Because systemic tablets enter the bloodstream, they carry risks of systemic side effects and require regular routine blood tests. They are not suitable for everyone—for example, they are not used during pregnancy and require special caution in people with certain serious infections or cardiovascular (heart) risks.',
    ],
    medicalAdvice: 'Oral JAK tablets are reserved strictly for severe, extensive, or rapidly spreading vitiligo and are contraindicated in pregnancy. Only your dermatologist can evaluate whether you are a safe candidate.',
    relatedLinks: [
      { label: 'Systemic Treatments & Clinical Pipeline', href: '/latest-developments' },
    ],
    keywords: ['jak tablets', 'oral jak', 'upadacitinib', 'rinvoq', 'ritlecitinib', 'systemic treatment', 'pregnancy', 'pregnancy safety'],
  },
  {
    id: 'faq-5-5',
    category: 'advanced',
    question: 'Is surgical skin grafting an option for my vitiligo?',
    answer: [
      'Surgical intervention is an exceptional option, but ONLY for strictly stable vitiligo. To qualify for surgery, you must demonstrate at least 12 continuous months with zero new patches, no expansion of existing patches, and no Koebner phenomenon.',
      'Surgical techniques include:',
      '• Non-Cultured Epidermal Cellular Suspension (NCES / MKTP): A small biopsy from normal skin is enzymatically processed into a melanocyte-rich liquid suspension and spread over the dermabraded white patch.',
      '• Suction Blister Epidermal Grafting (SBEG): Blister roofs containing melanocytes are transplanted.',
      '• Punch Grafting: Small 1–1.5 mm skin cores are placed into holes within the white patch.',
      'Surgery is especially curative for Segmental Vitiligo, yielding repigmentation rates above 80% to 90% in experienced centres.',
    ],
    medicalAdvice: 'Consult a dermatosurgeon experienced in vitiligo grafting to assess whether your patches meet international stability criteria.',
    relatedLinks: [
      { label: 'Segmental vitiligo', href: '/segmental-vitiligo' },
      { label: 'Surgical Techniques & Eligibility', href: '/treatment-and-care' },
    ],
    keywords: ['surgery', 'skin grafting', 'mktp', 'nces', 'punch graft', 'blister graft', 'stable vitiligo surgery'],
  },
  {
    id: 'faq-5-7',
    category: 'advanced',
    question: 'The hair inside my white patch has turned white. Does that matter?',
    answer: [
      'Yes, it matters significantly. White hair within a depigmented patch is called leukotrichia.',
      'It indicates that the autoimmune process has penetrated deep into the hair follicle and destroyed the melanocyte stem cell reservoir at the hair bulb. Because medical therapies (creams and phototherapy) rely on these hair root stem cells to generate new pigment, areas with leukotrichia respond very poorly to medical treatment alone.',
      'For stable patches with leukotrichia, surgical cell transplantation (MKTP) or follicular unit transplantation is frequently required to reintroduce new healthy melanocytes.',
    ],
    relatedLinks: [
      { label: 'White hair in a vitiligo patch', href: '/understand-vitiligo#leukotrichia' },
      { label: 'Segmental vitiligo', href: '/segmental-vitiligo' },
    ],
    keywords: ['white hair', 'leukotrichia', 'hair follicle reservoir', 'stubborn patch'],
  },
  {
    id: 'faq-5-10',
    category: 'advanced',
    question: 'Should I seek care at a major tertiary hospital or specialized vitiligo centre?',
    answer: [
      'Seeking a consultation at a university medical centre or specialized pigmentation clinic is highly recommended if:',
      '• You have adhered to primary treatments for 6 to 12 months with negligible response.',
      '• Your vitiligo is spreading aggressively across multiple body zones despite medication.',
      '• You are seeking evaluation for surgical grafting (MKTP) or the latest clinical trial molecules.',
      '• The condition is severely impacting your psychological wellbeing, and you need combined psychodermatological care.',
    ],
    relatedLinks: [
      { label: 'Clinical Registries & Specialist Directory', href: '/resources' },
    ],
    keywords: ['specialist hospital', 'tertiary centre', 'medical college', 'pigmentation clinic'],
  },
  {
    id: 'faq-5-12',
    category: 'advanced',
    question: 'I want to stop all medical treatments and just live with my vitiligo. Is that okay?',
    answer: [
      'Yes, 100%. Choosing to discontinue medical therapies and embrace your natural skin is a completely valid, empowered personal decision shared by thousands of people worldwide.',
      'Vitiligo does not damage your internal organs or shorten your lifespan. If daily creams and clinic visits cause you more stress than benefit, stepping away is entirely acceptable.',
      'If you choose this path, continue two simple health habits: wear high-SPF sunscreen to safeguard depigmented skin from UV damage, and maintain occasional doctor visits to monitor baseline thyroid health.',
    ],
    relatedLinks: [
      { label: 'Living Confidently with Vitiligo', href: '/living-with-vitiligo' },
      { label: 'Real Patient Journeys', href: '/expert-insights' },
    ],
    keywords: ['stopping treatment', 'giving up treatment', 'acceptance', 'living with vitiligo', 'valid choice'],
  },
  {
    id: 'faq-5-13',
    category: 'advanced',
    question: 'What is depigmentation therapy, and who is it for?',
    answer: [
      'Depigmentation is a specialized, irreversible medical therapy reserved strictly for individuals with universal or extensive vitiligo (typically covering 80% or more of the total body surface area).',
      'Instead of trying to restore pigment to isolated patches, depigmentation therapy removes the remaining pigmented spots using medical agents (such as monobenzone cream or specialized Q-switched ruby lasers), creating a uniform, single porcelain skin tone.',
      'Because depigmentation is permanent and confers lifelong vulnerability to sunburn, it requires rigorous psychological counseling and extensive medical deliberation before initiation.',
    ],
    medicalAdvice: 'Depigmentation therapy must only be undertaken under the strict supervision of an experienced dermatologist following comprehensive psychological assessment.',
    relatedLinks: [
      { label: 'Vitiligo treatment options compared', href: '/treatment-and-care' },
    ],
    keywords: ['depigmentation', 'monobenzone', 'universal vitiligo', 'permanent removal of pigment', 'even tone'],
  },
  {
    id: 'faq-5-14',
    category: 'advanced',
    question: 'How do I know when it is time to stop one treatment and try another?',
    answer: [
      'Dermatologists recommend evaluating therapeutic efficacy using standardized timelines:',
      '• Topical Corticosteroids / TCIs: Evaluate at 3 months. If there is no early sign of repigmentation or stabilization, reconsider.',
      '• Phototherapy (nbUVB): Evaluate at 3 to 6 months (after approximately 30 to 50 sessions).',
      '• Topical Ruxolitinib: Evaluate at 24 weeks per clinical trial protocols.',
      'If standardized monthly photographs confirm zero improvement after an adequate trial period, your dermatologist will discuss switching molecules, combining modalities, or considering surgical candidacy.',
    ],
    relatedLinks: [
      { label: 'What happens after a response', href: '/treatment-and-care#maintenance' },
      { label: 'Long-term vitiligo: outlook and next steps', href: '/journey-long-journey' },
    ],
    keywords: ['when to stop', 'switching treatments', 'trial duration', 'evaluating progress'],
  },

  // ==========================================
  // Category 6: Maintenance & Relapse
  // ==========================================
  {
    id: 'faq-6-1',
    category: 'maintenance',
    question: 'My skin colour has fully returned. Can I stop treatment now?',
    answer: [
      'Congratulations on your repigmentation! However, please do NOT stop all treatment abruptly.',
      'Clinical studies demonstrate that approximately 40% of vitiligo patients who discontinue treatment immediately upon regaining colour experience pigment loss (relapse) within the first year.',
      'To safeguard your results, your dermatologist will transition you from intensive daily treatment to a proactive "maintenance therapy" protocol.',
    ],
    relatedLinks: [
      { label: 'Maintaining Stable Vitiligo', href: '/journey-steady' },
    ],
    keywords: ['colour returned', 'stop treatment', 'maintenance', 'relapse prevention', 'color back'],
  },
  {
    id: 'faq-6-2',
    category: 'maintenance',
    question: 'What is maintenance treatment, and how long do I need it?',
    answer: [
      'Maintenance treatment involves applying a topical medication at a drastically reduced frequency—typically just twice a week (e.g., Saturday and Sunday nights)—to the areas that successfully regained colour.',
      'Topical tacrolimus 0.1% ointment applied twice weekly is the best-studied maintenance regimen in dermatology. In randomized controlled trials, this proactive protocol reduced the rate of pigment relapse from 40% down to less than 10% over six months. In select body zones, twice-weekly topical steroid pulses are also utilized.',
      'Most dermatologists advise continuing for a minimum of 6 to 12 months after achieving full repigmentation. Some individuals with highly volatile vitiligo may benefit from longer maintenance periods. Because applying medication only twice weekly has negligible risk of skin thinning or systemic absorption, it is considered very safe for long-term proactive protection.',
    ],
    relatedLinks: [
      { label: 'Maintenance after vitiligo treatment', href: '/treatment-and-care#maintenance' },
    ],
    keywords: ['maintenance treatment', 'twice weekly', 'tacrolimus maintenance', 'proactive therapy', 'how long maintenance', 'duration of maintenance', 'long term tacrolimus'],
  },
  {
    id: 'faq-6-4',
    category: 'maintenance',
    question: 'Will the returned colour match my natural skin tone perfectly?',
    answer: [
      'In most patients, the returned pigment matches the surrounding skin remarkably well over time. However, during the initial weeks of repigmentation, the new skin may appear slightly darker (hypermelanosis) or slightly lighter.',
      'As your skin undergoes natural cellular turnover and the active stimulation of light or medication ceases, the tone naturally evens out. Minor discrepancies usually become imperceptible at conversational distances.',
    ],
    relatedLinks: [
      { label: 'Vitiligo treatment timeline', href: '/treatment-and-care#timeline' },
    ],
    keywords: ['colour match', 'even skin tone', 'blending', 'natural complexion'],
  },
  {
    id: 'faq-6-5',
    category: 'maintenance',
    popular: true,
    question: 'Is my vitiligo permanently cured once the colour returns? Can it come back?',
    answer: [
      'While your skin colour has returned, the underlying genetic and immunological blueprint remains part of your biology. Specialized immune cells called Resident Memory T-cells (Trm) can persist in the skin tissue for long periods in a quiet, dormant state.',
      'If these memory cells are re-triggered by physical trauma, intense sunburn, or severe emotional stress, they can reignite localized inflammation. This is why proactive maintenance and prompt action at the first sign of a flare are essential.',
    ],
    relatedLinks: [
      { label: 'Long-Term Vitiligo Outlook', href: '/journey-long-journey' },
    ],
    keywords: ['permanent cure', 'can it return', 'resident memory t cells', 'relapse', 'immune memory'],
  },
  {
    id: 'faq-6-6',
    category: 'maintenance',
    question: 'What factors increase my chance of losing colour again?',
    answer: [
      'The most frequent triggers for vitiligo relapse include:',
      '• Stopping treatment abruptly rather than tapering to a twice-weekly maintenance protocol.',
      '• Severe sunburn or direct UV injury on vulnerable skin.',
      '• Physical trauma, deep cuts, burns, or chronic friction (Koebner effect).',
      '• Severe, protracted psychological distress or serious systemic viral infections.',
      '• Facial and neck areas, which re-pigment fastest, can also relapse rapidly if maintenance is neglected.',
    ],
    relatedLinks: [
      { label: 'Stable vitiligo: care and choices', href: '/journey-steady' },
    ],
    keywords: ['relapse risk factors', 'losing colour again', 'triggers for relapse'],
  },
  {
    id: 'faq-6-7',
    category: 'maintenance',
    question: 'Can I stop phototherapy without losing my repigmentation?',
    answer: [
      'Yes, phototherapy is not meant to continue indefinitely. Once target repigmentation is reached, clinics slowly taper sessions over several weeks (from 3 times weekly to 2, then 1, then stopping).',
      'Because ongoing maintenance with UV light carries cumulative radiation considerations, dermatologists transition patients to twice-weekly topical maintenance creams (like tacrolimus) to keep the immune attack dormant without further UV exposure.',
    ],
    medicalAdvice: 'Always agree your tapering and maintenance plan with your dermatologist and phototherapy clinic before stopping.',
    relatedLinks: [
      { label: 'Maintenance after vitiligo treatment', href: '/treatment-and-care#maintenance' },
    ],
    keywords: ['stopping phototherapy', 'tapering nbuvb', 'phototherapy maintenance'],
  },
  {
    id: 'faq-6-10',
    category: 'maintenance',
    question: 'Do I still need sunscreen once my skin colour has returned?',
    answer: [
      'Yes! Newly repigmented skin remains delicate and vulnerable for several months. Preventing acute sunburn protects the newly established melanocytes and dramatically reduces the risk of inflammation-induced relapse.',
      'Continue using a broad-spectrum SPF 30 to SPF 50 sunscreen on exposed areas daily.',
    ],
    relatedLinks: [
      { label: 'Sun care with vitiligo', href: '/living-with-vitiligo' },
    ],
    keywords: ['sunscreen after repigmentation', 'sun protection maintenance'],
  },
  {
    id: 'faq-6-11',
    category: 'maintenance',
    question: 'Can I get a tattoo or undergo laser hair removal if my vitiligo is stable?',
    answer: [
      'Dermatologists advise extreme caution regarding cosmetic tattoos, microblading, piercings, and laser procedures. The needle punctures of tattooing and the heat energy of lasers represent direct mechanical and thermal skin trauma, which can easily induce the Koebner phenomenon and trigger new, permanent white patches directly in the tattooed area.',
      'If you are considering any elective cosmetic procedure, discuss the risks thoroughly with your dermatologist first.',
    ],
    medicalAdvice: 'Talk to your dermatologist before any tattoo, piercing, microblading, or cosmetic laser procedure.',
    relatedLinks: [
      { label: 'Why patches appear where skin was hurt', href: '/understand-vitiligo#koebner-effect' },
    ],
    keywords: ['tattoos', 'microblading', 'laser hair removal', 'piercings', 'koebner risk'],
  },
  {
    id: 'faq-6-12',
    category: 'maintenance',
    question: 'What early warning signs indicate I should restart treatment immediately?',
    answer: [
      'Contact your dermatologist promptly if you observe any of the following signs of disease reactivation:',
      '• A brand-new pale or white spot appearing anywhere on the body.',
      '• An existing repigmented patch beginning to expand or lose pigment at its edges.',
      '• Appearance of tiny, punctate white dots resembling confetti.',
      '• Borders of previous patches turning blurry, hazy, or pinkish.',
      '• Localized tingling or itching sensation in a specific skin area prior to pigment loss.',
    ],
    medicalAdvice: 'Early intervention during the first weeks of disease reactivation can halt the flare rapidly before deep melanocyte loss occurs.',
    relatedLinks: [
      { label: 'Signs that vitiligo is active', href: '/understand-vitiligo#activity-signs' },
      { label: 'When patches are changing', href: '/journey-changing' },
    ],
    keywords: ['early warning signs', 'restart treatment', 'confetti dots', 'blurry edges', 'flare up'],
  },

  // ==========================================
  // Category 7: When Vitiligo Returns
  // ==========================================
  {
    id: 'faq-7-1',
    category: 'relapse',
    question: 'My white patches are returning. What did I do wrong?',
    answer: [
      'You did nothing wrong. Please do not blame yourself. Vitiligo is an intrinsic, fluctuating autoimmune disorder with natural cycles of activity and remission. Relapse occurs frequently even in patients who followed every medical instruction meticulously.',
      'The crucial response is to act without delay. Reactivated vitiligo often responds very favorably to medical re-treatment, and catching it early yields rapid control.',
    ],
    relatedLinks: [
      { label: 'When patches are changing', href: '/journey-changing' },
    ],
    keywords: ['relapse blame', 'did i do wrong', 'guilt', 'patches returning', 'flare'],
  },
  {
    id: 'faq-7-2',
    category: 'relapse',
    question: 'New patches have appeared in brand-new places. What should I do?',
    answer: [
      'The appearance of new patches indicates that your vitiligo has transitioned from a stable phase back into an active phase.',
      'Active vitiligo is actually the most responsive time for medical therapy because the immune system can be promptly stabilized before deep melanocyte stem cell loss occurs.',
    ],
    medicalAdvice: 'Schedule a visit with your dermatologist soon. Take high-resolution photos of all newly formed patches with dates so your doctor can evaluate the velocity of the flare.',
    relatedLinks: [
      { label: 'Managing Active Progression', href: '/journey-changing' },
    ],
    keywords: ['new patches', 'active phase', 'new places', 'doctor visit'],
  },
  {
    id: 'faq-7-3',
    category: 'relapse',
    question: 'My patches are spreading very fast over just a few weeks. What should I do?',
    answer: [
      'Rapid, aggressive spread over a few weeks demands urgent dermatological intervention. When vitiligo moves this swiftly, topical creams alone are often insufficient.',
      'Dermatologists have targeted oral therapies—most notably short-course Oral Mini-Pulse (OMP) steroids or oral immunosuppressants—specifically designed to slam the brakes on active, hyperactive immune attacks.',
    ],
    medicalAdvice: 'Contact your dermatologist’s clinic and request an urgent appointment within days rather than weeks.',
    relatedLinks: [
      { label: 'When patches are changing', href: '/journey-changing' },
    ],
    keywords: ['fast spreading', 'rapid progression', 'urgent flare', 'oral mini pulse'],
  },
  {
    id: 'faq-7-4',
    category: 'relapse',
    question: 'Will the same treatment that worked before work again for a relapse?',
    answer: [
      'In most cases, yes! Clinical experience shows that skin which previously demonstrated biological capacity to repigment typically retains that capability. Your dermatologist will likely restart your previously successful protocol, and may add a synergistic modality (such as combining phototherapy with a topical cream) to accelerate stabilization.',
    ],
    relatedLinks: [
      { label: 'What happens after a response', href: '/treatment-and-care#maintenance' },
    ],
    keywords: ['same treatment work again', 'restarting therapy', 'second round'],
  },
  {
    id: 'faq-7-5',
    category: 'relapse',
    question: 'I see tiny white dots that look like confetti. What does that mean?',
    answer: [
      'A cluster of tiny, 1–3 mm white dots scattered around an existing patch or on normal skin is termed "confetti-like depigmentation".',
      'In dermatological research, confetti-like lesions are a well-recognized biomarker of actively progressing, rapidly spreading vitiligo. It is a biological alert signal indicating that the immune attack is currently intense.',
    ],
    medicalAdvice: 'Photograph these clusters immediately and show them to your dermatologist for prompt disease-stabilizing therapy.',
    relatedLinks: [
      { label: 'Signs that vitiligo is active', href: '/understand-vitiligo#activity-signs' },
    ],
    keywords: ['confetti vitiligo', 'white dots', 'rapid spread marker', 'active biomarker'],
  },
  {
    id: 'faq-7-6',
    category: 'relapse',
    question: 'The edges of my patches look blurry instead of sharp. What does that mean?',
    answer: [
      'Stable vitiligo patches typically have sharp, crisp, well-demarcated chalk-white borders. When the edges of a patch appear hazy, poorly defined, or have an intermediate light-brown or reddish zone (trichrome vitiligo), it signifies active immune expansion at the boundary.',
      'Informing your dermatologist about blurry borders allows them to escalate your anti-inflammatory regimen.',
    ],
    medicalAdvice: 'Mention blurry or hazy patch edges to your dermatologist promptly, as it can change your treatment plan.',
    relatedLinks: [
      { label: 'Signs that vitiligo is active', href: '/understand-vitiligo#activity-signs' },
    ],
    keywords: ['blurry edges', 'trichrome vitiligo', 'hazy borders', 'active border'],
  },
  {
    id: 'faq-7-7',
    category: 'relapse',
    popular: true,
    question: 'My new patches appeared after severe emotional stress, illness, or surgery. Are they connected?',
    answer: [
      'Yes, the connection is scientifically verified. Severe psychological distress, acute systemic illnesses (such as severe viral infections), major surgical procedures, and physical burns release surges of neuroendocrine stress hormones, systemic inflammatory cytokines, and free radicals (oxidative stress).',
      'In individuals genetically susceptible to vitiligo, this systemic inflammatory storm can tilt dormant memory T-cells into an active state, precipitating a new flare. While you cannot eliminate all life stressors, adopting stress management practices and practicing gentle skin care can buffer your immune system.',
    ],
    relatedLinks: [
      { label: 'Psychodermatology & Mental Resilience', href: '/living-with-vitiligo' },
    ],
    keywords: ['stress and vitiligo', 'illness trigger', 'surgery trigger', 'oxidative stress', 'emotional shock'],
  },
  {
    id: 'faq-7-8',
    category: 'relapse',
    question: 'Did stopping my maintenance treatment cause this relapse?',
    answer: [
      'Stopping maintenance therapy likely increased the vulnerability of your skin, as maintenance keeps resident memory T-cells suppressed. However, relapses can occasionally occur even on maintenance. Please remember: this is NOT your fault.',
      'Treat this flare as a clear clinical indicator to partner with your doctor on a longer, more structured maintenance strategy.',
    ],
    relatedLinks: [
      { label: 'Maintenance after vitiligo treatment', href: '/treatment-and-care#maintenance' },
    ],
    keywords: ['stopped maintenance', 'caused relapse', 'proactive care'],
  },
  {
    id: 'faq-7-10',
    category: 'relapse',
    question: 'Should I restart my old leftover creams or tablets before seeing the doctor?',
    answer: [
      'It is safest to contact your dermatologist’s clinic before restarting medication—particularly oral steroid tablets, leftover antibiotics, or potent topical steroid tubes. Prescription creams have expiration dates, and what was appropriate for an old stable patch may not be the optimal formulation for a new active flare.',
    ],
    medicalAdvice: 'Call or send a message to your dermatologist’s office describing the flare and ask whether you should resume your previous topical cream while awaiting your consultation.',
    relatedLinks: [
      { label: 'Missed days and leftover creams', href: '/vitiligo-creams#missed' },
    ],
    keywords: ['leftover cream', 'restart medication', 'self medicate', 'doctor approval'],
  },
  {
    id: 'faq-7-12',
    category: 'relapse',
    question: 'I feel completely hopeless and exhausted. This keeps happening.',
    answer: [
      'Living with a chronic, visible condition that undergoes unpredictable cycles of improvement and recurrence is emotionally exhausting. Feeling discouraged, frustrated, or grief-stricken is a completely natural reaction.',
      'Remember that vitiligo is a long-term journey with both difficult and rewarding seasons. A setback today does not negate the progress you have made or the medical options available to you tomorrow. Peer support groups, psychodermatology counseling, and talking therapies (such as CBT) provide proven relief.',
    ],
    medicalAdvice: 'If you ever experience overwhelming despair or thoughts of self-harm, please connect with professional support immediately. In India, contact Tele-MANAS on 14416 (toll-free, 24/7), or go to your nearest emergency department.',
    relatedLinks: [
      { label: 'Living with Long-Term Vitiligo', href: '/journey-long-journey' },
      { label: 'Patient Advocacy Groups', href: '/resources' },
    ],
    keywords: ['hopeless', 'exhausted', 'burnout', 'relapse fatigue', 'mental support'],
  },

  // ==========================================
  // Category 8: Everyday Life, Parenting & Pregnancy
  // ==========================================
  {
    id: 'faq-8-1',
    category: 'everyday',
    question: 'What foods should I avoid if I have vitiligo?',
    answer: [
      'From a scientific and dermatological standpoint: You do NOT need to avoid any specific food because of vitiligo. There is zero clinical evidence linking any dietary item to the onset or worsening of vitiligo.',
      'Traditional cultural myths suggesting you must eliminate sour foods, citrus fruits, tomatoes, onions, garlic, or white foods have been rigorously debunked. Restricting wholesome fruits and vegetables deprives your body of essential vitamins, antioxidants, and micronutrients needed for healthy immune regulation and cellular repair.',
      'Instead, focus on a vibrant, balanced, nutrient-dense diet containing leafy vegetables, colorful berries, legumes, whole grains, and lean proteins.',
    ],
    relatedLinks: [
      { label: 'Food Myths vs Scientific Facts', href: '/understand-vitiligo/stigma-and-misconceptions' },
    ],
    keywords: ['food to avoid', 'diet', 'sour foods', 'citrus', 'tomatoes', 'nutrition'],
  },
  {
    id: 'faq-8-2',
    category: 'everyday',
    popular: true,
    question: 'Can I eat fish with curd or milk? Does it cause white patches?',
    answer: [
      'Yes, you can absolutely eat fish and milk or curd together. The myth that consuming fish and dairy products together produces "safed daag" (vitiligo) is an ancient cultural folklore with absolutely zero scientific or medical basis.',
      'Vitiligo is an autoimmune condition caused by genetic susceptibility, immune dysregulation, and oxidative stress affecting melanocytes. Millions of people across coastal communities in Bengal, Kerala, and Scandinavia consume fish and dairy together daily without developing vitiligo.',
      'Enjoy your meals with complete peace of mind as part of a healthy, balanced diet.',
    ],
    relatedLinks: [
      { label: 'Cultural Myths & Evidence-Based Facts', href: '/understand-vitiligo/stigma-and-misconceptions' },
    ],
    keywords: ['fish and milk', 'fish and curd', 'milk myth', 'safed daag food', 'folklore'],
  },
  {
    id: 'faq-8-6',
    category: 'everyday',
    question: 'Which sunscreen should I use, and should I put it directly on my white patches?',
    answer: [
      'Yes, put sunscreen directly on your white patches. Depigmented skin has no protective melanin pigment, so it burns quickly, and sunburn can trigger the Koebner phenomenon (new patches where skin is injured).',
      'When selecting a sunscreen for daily protection, look for these key specifications:',
      '• Broad-Spectrum Coverage: Protecting against both UVB (which causes burning) and UVA (which causes deep photoaging and cellular damage).',
      '• SPF Rating: SPF 30 or higher for general daily use; SPF 50+ is recommended for depigmented patches during outdoor exposure.',
      '• Formulation: Mineral sunscreens containing physical blockers (Zinc Oxide and Titanium Dioxide) are gentle and rarely cause stinging on sensitive skin. Lightweight gel or fluid formulas work best in warm, humid climates.',
      '• Timing: Apply 15–20 minutes prior to outdoor exposure, and reapply every 2 to 3 hours or after swimming and sweating.',
    ],
    relatedLinks: [
      { label: 'Sun Safety & Protective Clothing', href: '/living-with-vitiligo' },
    ],
    keywords: ['which sunscreen', 'sunscreen on patches', 'mineral sunscreen', 'zinc oxide', 'broad spectrum', 'spf 50', 'sunburn risk', 'uv protection', 'sun protection tips'],
  },
  {
    id: 'faq-8-7',
    category: 'everyday',
    question: 'How can I cover my vitiligo patches with cosmetic camouflage or makeup?',
    answer: [
      'Medical skin camouflage is specially designed to cover depigmented patches with opaque, long-wearing, water-resistant pigments that look entirely natural.',
      'Best practice tips for flawless application:',
      '• Match Undertones in Natural Daylight: Test shades on the border of your patch under daylight, ensuring an exact match with your natural undertone (warm, cool, or neutral).',
      '• Stippling Technique: Apply a thin layer with a sponge or brush, gently patting (stippling) rather than dragging across the skin.',
      '• Set with Finishing Powder: Dust with a colorless translucent fixing powder to lock the camouflage in place and resist sweat and water.',
      '• Self-Tanning Agents: DHA-based sunless tanning lotions can stain the outer keratin layer, providing water-resistant color that lasts 3 to 5 days.',
      'Using camouflage is safe, does not interfere with topical medications (apply creams 1 hour prior), and is not "giving up"—it is a powerful tool for social confidence.',
    ],
    relatedLinks: [
      { label: 'Camouflage Guide & Techniques', href: '/living-with-vitiligo' },
    ],
    keywords: ['makeup', 'camouflage', 'foundation', 'cover patches', 'dha self tanner', 'waterproof'],
  },
  {
    id: 'faq-8-9',
    category: 'everyday',
    question: 'Can I dye my hair if I have vitiligo?',
    answer: [
      'Proceed with caution. Permanent dark hair dyes frequently contain a chemical called para-phenylenediamine (PPD), a known contact allergen and industrial chemical linked in scientific literature to chemical leukoderma (toxic melanocyte destruction).',
      'If you choose to dye your hair:',
      '• Always perform a 48-hour patch test behind your ear before full application.',
      '• Opt for PPD-free, ammonia-free, or certified organic plant-based dyes.',
      '• Ensure the dye does not contact the scalp or facial skin for extended periods.',
    ],
    relatedLinks: [
      { label: 'Everyday life with vitiligo', href: '/living-with-vitiligo' },
    ],
    keywords: ['hair dye', 'ppd', 'chemical leukoderma', 'grey hair', 'hair colour'],
  },
  {
    id: 'faq-8-10',
    category: 'everyday',
    question: 'Can I wear tight clothes, watches, bangles, belts, or a traditional bindi?',
    answer: [
      'Yes, you can, but pay attention to friction points. Continuous, heavy rubbing, tight elastic pressure, or adhesive irritation can trigger localized Koebnerization, prompting new white patches to form directly along the contact line.',
      'Practical adjustments:',
      '• Choose soft, breathable, looser-fitting clothing around the waist and collar.',
      '• Rotate which wrist you wear heavy watches or metallic bangles on.',
      '• If patches appear where you place your bindi, switch to natural kumkum powder or test alternative gentle adhesives.',
    ],
    relatedLinks: [
      { label: 'Why patches appear where skin was hurt', href: '/understand-vitiligo#koebner-effect' },
      { label: 'Everyday life with vitiligo', href: '/living-with-vitiligo' },
    ],
    keywords: ['tight clothes', 'bindi', 'bangles', 'belts', 'watches', 'friction koebner'],
  },
  {
    id: 'faq-8-12',
    category: 'everyday',
    question: 'Will vitiligo affect my marriage prospects or relationships?',
    answer: [
      'It does not have to. People with vitiligo have joyful, thriving marriages, partnerships, and families across the globe. Vitiligo does not affect fertility or the ability to raise healthy children.',
      'Unfortunately, cultural misconceptions and stigma still exist in some communities. Having open, honest, and medically grounded conversations early in a relationship—backed by clinical facts from reputable sources like OneVitiligo—helps dispel family anxieties and fosters authentic partnerships.',
    ],
    relatedLinks: [
      { label: 'Family & Partner Guidance', href: '/journey-for-loved-ones' },
      { label: 'Pregnancy and fertility with vitiligo', href: '/faqs#faq-9-11' },
    ],
    keywords: ['marriage', 'relationships', 'dating', 'having children', 'stigma in marriage'],
  },
  {
    id: 'faq-8-14',
    category: 'everyday',
    question: 'People stare in public and make intrusive comments. How can I cope?',
    answer: [
      'Public stares and unsolicited advice can be hurtful and exhausting. Practical coping strategies include:',
      '• Prepare a Crisp, Calm Response: A simple 5-second reply eliminates awkwardness: "It’s a harmless skin condition called vitiligo. It isn’t contagious, and it doesn’t hurt."',
      '• Recognize the Source: Stares usually stem from unfamiliarity and surprise rather than malice.',
      '• Establish Boundaries: You are never obligated to answer personal questions or listen to unverified miracle home remedies.',
      '• Seek Community: Connecting with others through peer vitiligo groups provides powerful shared solidarity.',
    ],
    relatedLinks: [
      { label: 'Navigating Social Stares & Confidence', href: '/living-with-vitiligo' },
    ],
    keywords: ['staring in public', 'comments', 'coping with stares', 'social boundaries', 'advocacy'],
  },
  {
    id: 'faq-8-15',
    category: 'everyday',
    question: 'I find myself avoiding social events and feeling down most days. What should I do?',
    answer: [
      'Social avoidance and persistent sadness are recognized symptoms of clinical depression and social anxiety, both of which are significantly more prevalent in individuals navigating pigmentary skin changes.',
      'Vitiligo impacts far more than just the skin barrier—it influences mental and emotional health. Please speak with your doctor openly about how you feel emotionally, not just physically. Cognitive Behavioral Therapy (CBT) and supportive counseling produce remarkable improvements in quality of life.',
    ],
    medicalAdvice: 'If you ever feel in crisis, helpless, or have thoughts of self-harm, please reach out for immediate support. In India, call Tele-MANAS on 14416 (toll-free, 24/7), or go to your nearest medical emergency room.',
    relatedLinks: [
      { label: 'Coping and emotional support', href: '/living-with-vitiligo' },
      { label: 'Support groups and resources', href: '/resources' },
    ],
    keywords: ['social avoidance', 'isolation', 'feeling low', 'depression help', 'tele-manas'],
  },
  {
    id: 'faq-8-22',
    category: 'everyday',
    question: 'Are herbal oils like babchi (bakuchi / Psoralea corylifolia) safe to use?',
    answer: [
      'Babchi contains potent natural chemical compounds called psoralens. While psoralens were historically used in early phototherapy, raw unstandardized herbal preparations are notoriously dangerous.',
      'When applied to the skin and exposed to sunlight, unregulated babchi oil frequently triggers severe chemical phototoxic burns, blistering, permanent scarring, and paradoxical expansion of vitiligo patches.',
    ],
    medicalAdvice: 'Do not use raw babchi oil or unregulated herbal remedies without explicit medical supervision from a licensed dermatologist. If you experience burning or blistering, stop use immediately and consult a doctor.',
    relatedLinks: [
      { label: 'Vitiligo myths and facts', href: '/understand-vitiligo/stigma-and-misconceptions' },
    ],
    keywords: ['babchi', 'bakuchi', 'herbal oils', 'ayurvedic oil', 'blistering', 'psoralens', 'burns'],
  },
  // ==========================================
  // Category 9: Parents & Pregnancy
  // ==========================================
  {
    id: 'faq-9-1',
    category: 'parents-pregnancy',
    question: 'My child has been diagnosed with vitiligo. Are treatments safe for children?',
    answer: [
      'Yes, there are safe, well-tolerated, and effective pediatric treatments for children with vitiligo.',
      'Dermatologists frequently prescribe non-steroidal topical calcineurin inhibitors (such as tacrolimus 0.03% ointment) for pediatric use, particularly on the face, neck, and skin folds, because it carries zero risk of skin thinning. When topical steroids are needed, doctors prescribe gentle formulations for strictly limited periods.',
      'Children often demonstrate superior repigmentation responses compared to adults, especially when care begins promptly.',
    ],
    medicalAdvice: 'Always adhere strictly to pediatric dosages and review schedules set by your child’s pediatric dermatologist.',
    relatedLinks: [
      { label: 'Parent’s Guide to Vitiligo in Children', href: '/journey-for-my-child' },
    ],
    keywords: ['child with vitiligo', 'pediatric vitiligo', 'safe for children', 'tacrolimus child', 'parenting'],
  },
  {
    id: 'faq-9-2',
    category: 'parents-pregnancy',
    question: 'Can children receive phototherapy?',
    answer: [
      'Yes, in many cases. Narrowband UVB phototherapy is safely administered to children, typically starting from approximately 6 years of age once the child is developmentally mature enough to stand still inside the cabin and reliably keep their protective UV eye goggles in place.',
      'Clinic staff work closely with parents, and in many facilities, a parent can remain directly outside or beside the open cabin door during the brief seconds of illumination.',
    ],
    relatedLinks: [
      { label: 'Vitiligo treatment choices for children', href: '/journey-for-my-child#options' },
    ],
    keywords: ['child phototherapy', 'pediatric nbuvb', 'minimum age for phototherapy'],
  },
  {
    id: 'faq-9-4',
    category: 'parents-pregnancy',
    question: 'Should I treat my child’s vitiligo now or wait until they are older?',
    answer: [
      'Clinical evidence indicates that early treatment produces higher rates of repigmentation. However, the decision must balance clinical factors with your child’s emotional wellbeing, patch locations, and personal comfort.',
      'If a young child has small, stable patches that cause them no distress, some families choose mindful observation with sun protection. Both active treatment and mindful waiting are valid approaches. Discuss options openly with your pediatric dermatologist and, if age-appropriate, involve your child in the conversation.',
    ],
    relatedLinks: [
      { label: 'Making Choices for Your Child', href: '/journey-for-my-child' },
    ],
    keywords: ['treat child now or wait', 'child decision', 'watch and wait'],
  },
  {
    id: 'faq-9-5',
    category: 'parents-pregnancy',
    question: 'How should I explain vitiligo to my young child?',
    answer: [
      'Use simple, reassuring, and positive language:',
      '"Your skin has a few special spots where it took a little break from making colour. It doesn’t hurt, you can’t catch it, and you can’t give it to anyone else."',
      'Encourage them to ask questions and answer honestly without anxiety. Reading illustrated picture books celebrating skin diversity helps children feel confident, cherished, and complete just as they are.',
    ],
    relatedLinks: [
      { label: 'Explaining vitiligo to a child', href: '/journey-for-my-child#explain' },
    ],
    keywords: ['explain vitiligo to child', 'child conversation', 'parenting words'],
  },
  {
    id: 'faq-9-6',
    category: 'parents-pregnancy',
    question: 'My child is being teased or asked questions at school. What can I do?',
    answer: [
      'Proactive school communication is key:',
      '• Meet with the Class Teacher & School Nurse: Educate them that vitiligo is strictly non-contagious and autoimmune.',
      '• Classroom Education: Ask if the teacher can read a short, positive educational story about skin diversity to normalize differences.',
      '• Practice a Confident Reply: Rehearse a simple reply with your child: "It’s called vitiligo. My skin just makes less colour here."',
      '• Monitor Emotional Health: Watch for changes in sleep, school avoidance, or withdrawal, and involve a child counselor if needed.',
    ],
    relatedLinks: [
      { label: 'A practical plan for school', href: '/journey-for-my-child#school' },
    ],
    keywords: ['school teasing', 'bullying at school', 'talking to teachers', 'classroom vitiligo'],
  },
  {
    id: 'faq-9-11',
    category: 'parents-pregnancy',
    question: 'Can I get pregnant if I have vitiligo? Does it affect fertility?',
    answer: [
      'Yes, absolutely. Vitiligo does not impact female or male fertility, sexual health, normal conception, or your ability to carry a healthy baby to full term.',
      'If you are planning to conceive, schedule a consultation with your dermatologist beforehand so that any ongoing medications can be safely adjusted before pregnancy.',
    ],
    relatedLinks: [
      { label: 'Everyday life with vitiligo', href: '/living-with-vitiligo' },
    ],
    keywords: ['pregnancy', 'pregnancy safety', 'pregnancy and vitiligo', 'fertility', 'getting pregnant', 'conception'],
  },
  {
    id: 'faq-9-12',
    category: 'parents-pregnancy',
    question: 'Which vitiligo treatments are considered safe during pregnancy?',
    answer: [
      'Certain vitiligo treatments are considered safe during pregnancy, such as Narrowband UVB phototherapy and limited, conservative use of mild-to-moderate topical steroids.',
      'Conversely, systemic JAK inhibitor tablets, oral mini-pulse steroids, and certain off-label immunosuppressants are avoided and must be discontinued prior to conception.',
    ],
    medicalAdvice: 'Never start, discontinue, or alter any vitiligo medication during pregnancy without direct guidance from your obstetrician and dermatologist.',
    relatedLinks: [
      { label: 'Vitiligo treatment options compared', href: '/treatment-and-care' },
      { label: 'Vitiligo creams: types, use and side effects', href: '/vitiligo-creams' },
    ],
    keywords: ['pregnancy', 'pregnancy safety', 'safe treatments in pregnancy', 'pregnancy safe nbuvb', 'creams during pregnancy'],
  },
  {
    id: 'faq-9-13',
    category: 'parents-pregnancy',
    question: 'I just discovered I am pregnant. Should I stop using my vitiligo cream?',
    answer: [
      'Contact your dermatologist and obstetrician as soon as possible to safely review all current topical and oral medications. If you are taking oral JAK tablets or oral steroids, call your doctor before taking your next scheduled dose.',
    ],
    medicalAdvice: 'Do not wait for your next routine monthly follow-up—call your dermatologist’s clinic this week.',
    relatedLinks: [
      { label: 'Vitiligo creams: types, use and side effects', href: '/vitiligo-creams' },
    ],
    keywords: ['pregnancy', 'pregnancy safety', 'just found out pregnant', 'stop cream pregnancy', 'emergency check'],
  },
  {
    id: 'faq-9-14',
    category: 'parents-pregnancy',
    question: 'Do I need extra folic acid supplements if I receive phototherapy during pregnancy?',
    answer: [
      'Yes. Clinical studies demonstrate that ultraviolet light exposure can accelerate the photo-degradation of folate (folic acid) in the blood. Because folic acid is critical for healthy fetal development and preventing neural tube defects during early pregnancy, pregnant women (or women who could become pregnant) who undergo phototherapy require supplemental folic acid.',
    ],
    medicalAdvice: 'Ask your obstetrician and dermatologist to confirm the optimal daily folic acid dosage for your treatment schedule.',
    relatedLinks: [
      { label: 'What happens during phototherapy', href: '/treatment-and-care#phototherapy' },
    ],
    keywords: ['pregnancy', 'pregnancy safety', 'folic acid', 'folate phototherapy', 'pregnancy nbuvb', 'neural tube'],
  },
  {
    id: 'faq-9-15',
    category: 'parents-pregnancy',
    question: 'Will pregnancy cause my vitiligo to spread or get worse?',
    answer: [
      'In the majority of women, vitiligo remains relatively stable throughout pregnancy. Due to physiological shifts in hormonal levels and natural pregnancy-related immune modulation, some women observe slight improvement, while others experience a mild postpartum flare.',
      'Keep up routine sun protection and take monthly photos so your doctor can monitor your skin calmly and safely.',
    ],
    relatedLinks: [
      { label: 'When patches are changing', href: '/journey-changing' },
    ],
    keywords: ['pregnancy', 'pregnancy safety', 'will pregnancy worsen vitiligo', 'postpartum flare', 'pregnancy hormones'],
  },
];
