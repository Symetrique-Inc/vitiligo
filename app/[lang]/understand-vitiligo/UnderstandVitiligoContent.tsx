'use client';

import Link from '@/components/LocaleLink';
import { RelatedLinks } from '@/components/guide/RelatedLinks';
import { Header } from '@/components/Header';
import { useLanguage } from '@/components/LanguageContext';
import { Footer } from '@/components/Footer';
import { GuideHero } from '@/components/guide/GuideHero';
import { GuideTableOfContents } from '@/components/guide/GuideTableOfContents';
import { GuideChapter } from '@/components/guide/GuideChapter';
import { GuideTable } from '@/components/guide/GuideTable';
import { GuideExample } from '@/components/guide/GuideExample';
import { GuideSources } from '@/components/guide/GuideSources';
import { GuidePigmentDiagram } from '@/components/guide/GuidePigmentDiagram';
import { GuideReviewStamp } from '@/components/guide/GuideReviewStamp';
import { GuideRelatedLinks } from '@/components/guide/GuideRelatedLinks';

const tocItems = [
  { id: 'pigment', label: '01 · What actually changes in the skin?' },
  { id: 'symptoms', label: '02 · What are the symptoms and early signs of vitiligo?' },
  { id: 'diagnosis', label: '03 · A lighter patch needs a diagnosis, not a guess.' },
  { id: 'pattern', label: '04 · Type, activity and extent answer different questions.' },
  { id: 'family', label: '05 · Is vitiligo genetic or hereditary?' },
  { id: 'cure', label: '06 · Can vitiligo be cured?' },
  { id: 'leucoderma', label: '07 · Is leucoderma the same as vitiligo?' },
  { id: 'linked-conditions', label: '08 · Is vitiligo linked to other health conditions?' },
  { id: 'koebner-effect', label: '09 · Why do patches appear where skin was hurt or rubbed?' },
  { id: 'leukotrichia', label: '10 · What does it mean if hair in a patch turns white?' },
  { id: 'activity-signs', label: '11 · How do doctors know if vitiligo is active?' },
  { id: 'journey', label: '12 · The journey is not a straight line.' },
  { id: 'myths', label: '13 · Facts that take some weight off.' },
  { id: 'goals', label: '14 · Connect the facts to a useful outcome.' },
];

export function UnderstandVitiligoContent() {
  const { t } = useLanguage();
  return (
    <div className="min-h-screen flex flex-col bg-pastel-mesh">
      {/* Existing Original Header (Untouched) */}
      <Header />

      {/* Full-width Guide Hero matching journey-noticed */}
      <main className="flex-1 w-full">
      <GuideHero
        crumbLabel="← All starting points"
        crumbHref="/#start"
        eyebrow="Understand vitiligo"
        heading="What is vitiligo? Causes, types and diagnosis"
        title="Understand the condition. Then understand your choices."
        lead="Vitiligo is a long-term autoimmune condition: the immune system attacks melanocytes, the cells that give skin its colour, leaving white or lighter patches. It is not contagious and is not caused by food. This guide explains why it happens, the main types and how doctors diagnose it."
        edition="EXPANDED PATIENT GUIDE · 3 MIN READ"
        startHref="#pigment"
        illustration={{
          src: '/images/understand-vitiligo-hero.jpg',
          alt: 'Illustration of a woman with vitiligo at a crossroads of choices: expert guidance, community, treatment options, camouflage, and everyday care, with an open book exploring skin changes.',
          objectPosition: 'center center',
        }}
      />

      <div className="wrap flex-1 max-w-[1160px] mx-auto px-5 sm:px-10 w-full">
        {/* Guide 2-Column Responsive Layout */}
        <div className="guide-layout grid grid-cols-1 lg:grid-cols-[230px_minmax(0,1fr)] gap-8 lg:gap-12 items-start mt-2">
          {/* Sticky Chapter Navigation on Desktop */}
          <GuideTableOfContents items={tocItems} />

          {/* Guide Article Content */}
          <article className="min-w-0">
            {/* Chapter 01 */}
            <GuideChapter
              id="pigment"
              index="01 / 14"
              title="What actually changes in the skin?"
              nextChapter={{
                id: 'symptoms',
                label: 'What are the symptoms and early signs of vitiligo?',
              }}
            >
              <p className="my-0">{t('Vitiligo is a condition in which the skin loses its natural colour in certain areas, resulting in white or lighter patches. It happens when the cells responsible for producing skin pigment (melanocytes) stop functioning or are destroyed.')}</p>
              <p className="my-0">{t('Melanocytes make melanin, the pigment in skin. In vitiligo, immune activity targets these cells and areas lose colour. This is an autoimmune process rather than an infection.')}</p>
              <p className="my-0">{t('Care can involve two linked tasks: reducing the attack on pigment-making cells and helping colour return. Understanding that difference makes treatment goals easier to follow.')}</p>

              {/* Pigment Diagram Figure */}
              <GuidePigmentDiagram />

              <GuideSources
                links={[
                  {
                    href: 'https://www.niams.nih.gov/health-topics/vitiligo',
                    label: 'NIAMS: understanding vitiligo',
                  },
                ]}
              />
              <RelatedLinks
                items={[{ href: '/understand-vitiligo/biology', label: 'How vitiligo affects melanocytes and skin colour' }]}
              />
            </GuideChapter>

            {/* Chapter 02 */}
            <GuideChapter
              id="symptoms"
              index="02 / 14"
              title="What are the symptoms and early signs of vitiligo?"
              nextChapter={{
                id: 'diagnosis',
                label: 'A lighter patch needs a diagnosis, not a guess.',
              }}
            >
              <p className="my-0">{t('The main sign of vitiligo is white or lighter patches on the skin. The patches usually do not hurt or feel dry, although some people notice itching, sometimes before a new patch appears.')}</p>
              <ul className="list-disc pl-5 sm:pl-6 space-y-2.5 my-4 text-[#1E2A4A]">
                <li className="leading-relaxed">{t('Patches are most common around the mouth and eyes, on the fingers and wrists, and in the armpits and groin.')}</li>
                <li className="leading-relaxed">{t('They often appear on both sides of the body. In segmental vitiligo they usually stay on one side or in one area.')}</li>
                <li className="leading-relaxed">{t('Hair growing in a patch, including eyebrows and eyelashes, can turn white or grey.')}</li>
                <li className="leading-relaxed">{t('New patches can appear where the skin was cut, burned or rubbed.')}</li>
              </ul>
              <p className="my-0">{t('An early patch can look like other skin conditions, so have a new one checked by a dermatologist.')}</p>
              <RelatedLinks
                items={[
                  { href: '/journey-noticed', label: 'Other causes of white patches or spots on skin' },
                ]}
              />
              <GuideSources
                links={[
                  { href: 'https://www.nhs.uk/conditions/vitiligo/', label: 'NHS: vitiligo' },
                  { href: 'https://www.bad.org.uk/pils/vitiligo', label: 'British Association of Dermatologists: patient information' },
                ]}
              />
            </GuideChapter>

            {/* Chapter 03 */}
            <GuideChapter
              id="diagnosis"
              index="03 / 14"
              title="A lighter patch needs a diagnosis, not a guess."
              nextChapter={{
                id: 'pattern',
                label: 'Type, activity and extent answer different questions.',
              }}
            >
              <p className="my-0">{t('Fungal conditions and changes after inflammation or injury can also cause lighter patches. A dermatologist uses your history and skin examination; a Wood’s lamp may help show pigment loss.')}</p>
              <ul className="list-disc pl-5 sm:pl-6 space-y-2.5 my-4 text-[#1E2A4A]">
                <li className="leading-relaxed">{t('Bring a timeline, earlier photographs and the names of products used on the area.')}</li>
                <li className="leading-relaxed">{t('Ask what supports the diagnosis and what remains uncertain.')}</li>
                <li className="leading-relaxed">{t('Ask whether any tests would change the plan.')}</li>
                <li className="leading-relaxed">{t('Leave knowing what to do next and when to return.')}</li>
              </ul>
              <p className="my-0">{t('An online photograph cannot distinguish every cause. Establish what is being treated before comparing remedies.')}</p>
              <GuideSources
                links={[
                  {
                    href: 'https://www.aad.org/public/diseases/a-z/vitiligo-treatment',
                    label: 'American Academy of Dermatology: treatment',
                  },
                ]}
              />
            </GuideChapter>

            {/* Chapter 04 */}
            <GuideChapter
              id="pattern"
              index="04 / 14"
              title="Type, activity and extent answer different questions."
              nextChapter={{
                id: 'family',
                label: 'Is vitiligo genetic or hereditary?',
              }}
            >
              <GuideTable
                headers={['Term', 'What it describes', 'Why it matters']}
                rows={[
                  [
                    'Type',
                    'Non-segmental commonly affects both sides; segmental usually follows one side or region.',
                    'Frames patterns and treatment discussions.',
                  ],
                  [
                    'Activity',
                    'Whether patches are new or enlarging.',
                    'Separates controlling change from restoring colour.',
                  ],
                  [
                    'Extent and location',
                    'How much skin and which areas.',
                    'A small facial area and widespread patches can call for different approaches.',
                  ],
                ]}
              />
              <p className="my-0">{t('These descriptions guide assessment. They do not tell you how someone feels or how much a patch affects their life.')}</p>
              <RelatedLinks
                items={[{ href: '/segmental-vitiligo', label: 'Segmental vitiligo: patches on one side of the body' }]}
              />
              <GuideSources
                links={[
                  {
                    href: 'https://dermnetnz.org/topics/vitiligo',
                    label: 'DermNet: vitiligo',
                  },
                ]}
              />
            </GuideChapter>

            {/* Chapter 05 */}
            <GuideChapter
              id="family"
              index="05 / 14"
              title="Is vitiligo genetic or hereditary?"
              nextChapter={{
                id: 'cure',
                label: 'Can vitiligo be cured?',
              }}
            >
              <p className="my-0">{t('Vitiligo can run in families, but it is not passed on directly. Having a close relative with vitiligo raises the risk, yet not everyone with a family history develops it. If you have vitiligo, it does not mean your children will have it.')}</p>
              <p className="my-0">{t('Many genes are involved, mostly ones that control the immune system. Genes alone are usually not enough. Something else, such as a skin injury or severe sunburn, may set it off.')}</p>
              <GuideSources
                links={[
                  { href: 'https://www.aad.org/public/diseases/a-z/vitiligo-causes', label: 'American Academy of Dermatology: causes' },
                  { href: 'https://www.bad.org.uk/pils/vitiligo', label: 'British Association of Dermatologists: patient information' },
                ]}
              />
              <RelatedLinks
                items={[
                  { href: '/journey-for-my-child', label: 'Vitiligo in children: a guide for parents' },
                ]}
              />
            </GuideChapter>

            {/* Chapter 06 */}
            <GuideChapter
              id="cure"
              index="06 / 14"
              title="Can vitiligo be cured?"
              nextChapter={{
                id: 'leucoderma',
                label: 'Is leucoderma the same as vitiligo?',
              }}
            >
              <p className="my-0">{t('There is no permanent cure for vitiligo yet, but it can be treated. Treatment may help stop new patches and bring back some of the skin’s colour.')}</p>
              <p className="my-0">{t('Results differ from person to person, and full colour return is not guaranteed. Colour that comes back can fade again, so some people continue with maintenance care.')}</p>
              <p className="my-0">{t('Be careful with anyone who promises a permanent cure.')}</p>
              <RelatedLinks
                items={[
                  { href: '/treatment-and-care', label: 'Vitiligo treatment options' },
                  { href: '/journey-steady', label: 'What happens after improvement' },
                ]}
              />
              <GuideSources
                links={[
                  { href: 'https://www.bad.org.uk/pils/vitiligo', label: 'British Association of Dermatologists: patient information' },
                ]}
              />
            </GuideChapter>

            {/* Chapter 07 */}
            <GuideChapter
              id="leucoderma"
              index="07 / 14"
              title="Is leucoderma the same as vitiligo?"
              nextChapter={{
                id: 'linked-conditions',
                label: 'Is vitiligo linked to other health conditions?',
              }}
            >
              <p className="my-0">{t('In India, many people use the word leucoderma (also spelled leukoderma) for vitiligo. It comes from the Greek words for “white” and “skin”.')}</p>
              <p className="my-0">{t('In medicine, leucoderma has a wider meaning: any white patch where the skin has lost its pigment. Vitiligo is one cause. Burns, other injuries and contact with certain chemicals are others. If a doctor uses this word, ask whether they mean vitiligo.')}</p>
              <GuideSources
                links={[
                  { href: 'https://dermnetnz.org/topics/leukoderma', label: 'DermNet: leukoderma' },
                ]}
              />
            </GuideChapter>

            {/* Chapter 08 */}
            <GuideChapter
              id="linked-conditions"
              index="08 / 14"
              title="Is vitiligo linked to other health conditions?"
              nextChapter={{
                id: 'koebner-effect',
                label: 'Why do patches appear where skin was hurt or rubbed?',
              }}
            >
              <p className="my-0">{t('People with vitiligo have a higher chance of other conditions where the immune system acts against the body. The most common is thyroid disease. Less common ones include type 1 diabetes, alopecia areata (patchy hair loss) and some types of anaemia.')}</p>
              <p className="my-0">{t('This is why many dermatologists suggest a thyroid blood test, even if you feel well. Tell your doctor if you notice tiredness, weight changes without reason, or feeling unusually hot or cold. Vitiligo itself does not damage your organs or shorten life.')}</p>
            </GuideChapter>

            {/* Chapter 09 */}
            <GuideChapter
              id="koebner-effect"
              index="09 / 14"
              title="Why do patches appear where skin was hurt or rubbed?"
              nextChapter={{
                id: 'leukotrichia',
                label: 'What does it mean if hair in a patch turns white?',
              }}
            >
              <p className="my-0">{t('In people who are prone to vitiligo, white patches can appear where the skin has been cut, burned, scratched, or rubbed again and again. Doctors call this the Koebner effect (say "keb-ner").')}</p>
              <p className="my-0">{t('Common places include knees and elbows after falls, and areas under tight waistbands, bra straps, belts, bangles, footwear straps or a bindi. Being gentle with your skin, choosing looser fits and protecting it from injury may help reduce new patches.')}</p>
            </GuideChapter>

            {/* Chapter 10 */}
            <GuideChapter
              id="leukotrichia"
              index="10 / 14"
              title="What does it mean if hair in a patch turns white?"
              nextChapter={{
                id: 'activity-signs',
                label: 'How do doctors know if vitiligo is active?',
              }}
            >
              <p className="my-0">{t('Sometimes the hair growing in a white patch also turns white, including eyebrows and eyelashes. Doctors call this leukotrichia.')}</p>
              <p className="my-0">{t('It matters because hair roots store the cells that usually bring colour back to the skin. When the hair is white, creams and light treatment tend to work less well in that area. For stable patches like this, a dermatologist may discuss skin grafting.')}</p>
            </GuideChapter>

            {/* Chapter 11 */}
            <GuideChapter
              id="activity-signs"
              index="11 / 14"
              title="How do doctors know if vitiligo is active?"
              nextChapter={{
                id: 'journey',
                label: 'The journey is not a straight line.',
              }}
            >
              <p className="my-0">{t('Vitiligo is called active when it is changing. Signs your dermatologist looks for:')}</p>
              <ul className="list-disc pl-5 sm:pl-6 space-y-2.5 my-4 text-[#1E2A4A]">
                <li className="leading-relaxed">{t('New patches in the last few months')}</li>
                <li className="leading-relaxed">{t('Existing patches getting bigger')}</li>
                <li className="leading-relaxed">{t('Tiny white spots grouped together, like confetti')}</li>
                <li className="leading-relaxed">{t('Patch edges that look blurred or have an in-between colour, instead of a sharp edge')}</li>
                <li className="leading-relaxed">{t('New patches appearing where the skin was injured')}</li>
              </ul>
              <p className="my-0">{t('Vitiligo is called stable when there are no new or growing patches for at least 12 months. Active vitiligo is often the best time to start treatment, because calming it early can prevent more patches.')}</p>
            </GuideChapter>

            {/* Chapter 12 */}
            <GuideChapter
              id="journey"
              index="12 / 14"
              title="The journey is not a straight line."
              nextChapter={{
                id: 'myths',
                label: 'Facts that take some weight off.',
              }}
            >
              <p className="my-0">{t('A visitor may move from diagnosis to changing patches, a quiet period, repigmentation, maintenance or renewed activity. Years since diagnosis do not automatically determine the next option.')}</p>
              <p className="my-0">{t('Someone diagnosed long ago may need an activity review today. Someone newly diagnosed may mainly need an explanation and a manageable plan. The five starting points are doors into information, not permanent labels.')}</p>
              <ul className="list-disc pl-5 sm:pl-6 space-y-2.5 my-4 text-[#1E2A4A]">
                <li className="leading-relaxed">
                  <Link
                    href="/journey-noticed"
                    className="text-[#1D5FE0] font-semibold hover:underline underline-offset-4"
                  >
                    {t('New patch or uncertain diagnosis →')}
                  </Link>
                </li>
                <li className="leading-relaxed">
                  <Link
                    href="/journey-changing"
                    className="text-[#1D5FE0] font-semibold hover:underline underline-offset-4"
                  >
                    {t('New or enlarging patches →')}
                  </Link>
                </li>
                <li className="leading-relaxed">
                  <Link
                    href="/journey-steady"
                    className="text-[#1D5FE0] font-semibold hover:underline underline-offset-4"
                  >
                    {t('Patches that seem unchanged →')}
                  </Link>
                </li>
                <li className="leading-relaxed">
                  <Link
                    href="/journey-long-journey"
                    className="text-[#1D5FE0] font-semibold hover:underline underline-offset-4"
                  >
                    {t('Reviewing previous treatment →')}
                  </Link>
                </li>
                <li className="leading-relaxed">
                  <Link
                    href="/journey-for-my-child"
                    className="text-[#1D5FE0] font-semibold hover:underline underline-offset-4"
                  >
                    {t('Supporting a child →')}
                  </Link>
                </li>
              </ul>
            </GuideChapter>

            {/* Chapter 13 */}
            <GuideChapter
              id="myths"
              index="13 / 14"
              title="Facts that take some weight off."
              nextChapter={{
                id: 'goals',
                label: 'Connect the facts to a useful outcome.',
              }}
            >
              <p className="my-0">{t('Vitiligo is not contagious. There is no proven diet that cures it. A family tendency does not mean every child will develop it.')}</p>
              <p className="my-0">{t('If someone offers a remedy, ask for its ingredients, evidence and possible harm. Avoid removing food groups because of a promise that doing so will restore colour. A confident claim is not the same as a tested treatment.')}</p>
              <GuideExample title="A practical example">
                <p>{t('“Is this a diagnosis or a possibility? What evidence supports this option for my type of vitiligo?” Those are reasonable questions even when advice sounds certain.')}</p>
              </GuideExample>
              <RelatedLinks
                items={[
                  { href: '/understand-vitiligo/stigma-and-misconceptions', label: 'Vitiligo myths and facts' },
                  { href: '/faqs', label: 'Vitiligo diet and food questions' },
                  { href: '/treatment-and-care', label: 'Vitiligo treatment options' },
                ]}
              />
              <GuideSources
                links={[
                  {
                    href: 'https://www.bad.org.uk/pils/vitiligo',
                    label: 'British Association of Dermatologists: patient information',
                  },
                ]}
              />
            </GuideChapter>

            {/* Chapter 14 */}
            <GuideChapter
              id="goals"
              index="14 / 14"
              title="Connect the facts to a useful outcome."
              nextChapter={{
                id: 'related',
                label: 'Choose where to go next',
              }}
            >
              <p className="my-0">{t('You might prioritise fewer new patches, colour in one particular area, a simpler routine, or less disruption to work or school. Write down the priority before comparing treatments.')}</p>
              <p className="my-0">{t('A good discussion connects the clinical problem, the proposed option, the practical commitment and the review point. If one is missing, you have a specific question to bring back.')}</p>
              <p className="my-3">
                <Link
                  href="/treatment-and-care"
                  className="text-[#1D5FE0] font-semibold hover:underline underline-offset-4 inline-flex items-center gap-1.5"
                >
                  {t('Compare treatment options by purpose →')}
                </Link>
              </p>
            </GuideChapter>

            {/* Editorial Review Stamp */}
            <GuideReviewStamp />
          </article>
        </div>

        {/* Related Starting Points */}
        <GuideRelatedLinks currentPath="/understand-vitiligo" />
      </div>
      </main>

      {/* Existing Original Footer (Untouched) */}
      <Footer />
    </div>
  );
}
