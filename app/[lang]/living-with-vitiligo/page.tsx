'use client';

import Link from '@/components/LocaleLink';
import { RelatedLinks } from '@/components/guide/RelatedLinks';
import { Header } from '@/components/Header';
import { useLanguage } from '@/components/LanguageContext';
import { Footer } from '@/components/Footer';
import { GuideHero } from '@/components/guide/GuideHero';
import { GuideTableOfContents } from '@/components/guide/GuideTableOfContents';
import { GuideChapter } from '@/components/guide/GuideChapter';
import { GuideSources } from '@/components/guide/GuideSources';
import { GuideReviewStamp } from '@/components/guide/GuideReviewStamp';
import { GuideRelatedLinks } from '@/components/guide/GuideRelatedLinks';


const tocItems = [
  { id: 'feelings', label: '01 · Choose what matters to you.' },
  { id: 'skin-care', label: '02 · Make skin protection part of the day you choose.' },
  { id: 'daily-life-scenarios', label: '03 · Daily life scenarios.' },
  { id: 'support', label: '04 · Choose the support that is useful to you.' },
  { id: 'care', label: '05 · Build a care routine around your priorities.' },
];

export default function LivingWithVitiligoPage() {
  const { t } = useLanguage();
  return (
    <div className="min-h-screen flex flex-col bg-pastel-mesh">
      {/* Existing Original Header (Untouched) */}
      <Header />

      {/* Full-width Guide Hero matching journey-noticed & understand-vitiligo */}
      <main className="flex-1 w-full">
      <GuideHero
        crumbLabel="← All starting points"
        crumbHref="/#start"
        eyebrow="Living with vitiligo"
        heading="Living with vitiligo: daily life, sun care and camouflage"
        title="Your skin. Your choice."
        lead="There are many ways to live with vitiligo. Understand what your skin needs, explore the care available and choose what fits your everyday life."
        edition="EXPANDED PATIENT GUIDE · 4 MIN READ"
        startHref="#feelings"
        illustration={{
          src: '/images/living-with-vitiligo-hero.jpg',
          alt: 'Illustration of a woman with vitiligo looking forward toward diverse pathways: learning, skincare, physical wellness, social connection, and sun protection.',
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
              id="feelings"
              index="01 / 05"
              title="Choose what matters to you."
              nextChapter={{
                id: 'skin-care',
                label: 'Make skin protection part of the day you choose.',
              }}
            >
              <p className="my-0">{t('You might want to explore treatment, keep your current routine, or understand your skin before deciding. Your priorities can be different from someone else’s and can change over time.')}</p>
              <p className="my-0">{t('Start with what you would like your day to look like. Perhaps you want to continue a sport, spend less time on a treatment routine, or focus care on an area that matters to you. Those priorities give information a purpose.')}</p>
              <p className="my-0">{t('There is no single appearance or treatment result you have to aim for. You can decide how much attention to give your skin today, and return to a decision when you have more information.')}</p>
              <p className="my-0">{t('Three useful starting points are: What do I want to understand? Which choices are available? What would each choice involve in my life? The pages on this site help you work through those questions at your own pace.')}</p>
            </GuideChapter>

            {/* Chapter 02 */}
            <GuideChapter
              id="skin-care"
              index="02 / 05"
              title="Make skin protection part of the day you choose."
              nextChapter={{
                id: 'daily-life-scenarios',
                label: 'Daily life scenarios.',
              }}
            >
              <p className="my-0">{t('Skin that has lost pigment burns easily. Clothing and shade can work alongside broad-spectrum, water-resistant sunscreen of at least SPF 30. Reapply every two hours outdoors and after swimming or sweating.')}</p>
              <p className="my-0">{t('Choose protection that fits the activity. For a walk, that may mean a comfortable hat and sunscreen on exposed areas. For swimming, plan water-resistant protection and reapplication afterwards. For longer periods outdoors, include shade and clothing as well as sunscreen.')}</p>
              <p className="my-0">{t('Texture and comfort matter. A sunscreen you like using is easier to include in a routine. If a product irritates or leaves a cast you dislike, ask about another formulation.')}</p>
              <p className="my-0">{t('Tanning beds are not medical phototherapy. A prescribed light-treatment programme controls exposure and monitors the skin response. More sun or tanning is not a substitute for that plan.')}</p>
              <p className="my-0">{t('You can bring your usual activities into a care discussion: “I enjoy being outdoors. How can I protect my skin and keep doing that?” This turns a general instruction into a useful routine.')}</p>
              <GuideSources
                links={[
                  {
                    href: 'https://www.aad.org/public/diseases/a-z/vitiligo-self-care',
                    label: 'American Academy of Dermatology: self care',
                  },
                ]}
              />
            </GuideChapter>

            {/* Chapter 03: Daily Life scenarios */}
            <GuideChapter
              id="daily-life-scenarios"
              index="03 / 05"
              title="Daily life scenarios."
              nextChapter={{
                id: 'support',
                label: 'Choose the support that is useful to you.',
              }}
            >
              <div className="space-y-6">
                <div>
                  <h3 className="font-serif font-bold text-lg sm:text-xl text-[#0B1F6B] mb-2">
                    {t('Food and diet')}
                  </h3>
                  <p className="my-0">
                    {t('You do not need a special diet for vitiligo. No food or food combination has been shown to cause, worsen or cure it, including fish with milk, curd, sour food, lemons or amla. Eat a balanced diet with fruits, vegetables, grains and protein. Take vitamin or mineral supplements only if a doctor finds you are low in them.')}
                  </p>
                </div>

                <div>
                  <h3 className="font-serif font-bold text-lg sm:text-xl text-[#0B1F6B] mb-2">
                    {t('Covering patches with makeup (camouflage)')}
                  </h3>
                  <p className="my-0 mb-2.5">
                    {t('Camouflage is a choice, not "giving up", and you can use it during treatment.')}
                  </p>
                  <ul className="list-disc pl-5 sm:pl-6 space-y-2 text-[#1E2A4A]">
                    <li className="leading-relaxed">{t('Skin camouflage creams are thicker and longer-lasting than normal makeup.')}</li>
                    <li className="leading-relaxed">{t('Match the shade on a patch in daylight. Apply thin layers and pat the edges to blend.')}</li>
                    <li className="leading-relaxed">{t('Set with a little loose powder so it lasts and resists water.')}</li>
                    <li className="leading-relaxed">{t('Self-tanning products (DHA-based) give colour that lasts a few days and can suit hands and legs.')}</li>
                    <li className="leading-relaxed">{t('A trained camouflage adviser or dermatology nurse can help you find your shade.')}</li>
                  </ul>
                </div>

                <div>
                  <h3 className="font-serif font-bold text-lg sm:text-xl text-[#0B1F6B] mb-2">
                    {t('Protecting your skin from rubbing and injury')}
                  </h3>
                  <p className="my-0">
                    {t('In some people, friction and injury can trigger new patches (the Koebner effect). Choose looser waistbands and straps, rotate where you wear bangles or a watch, try a different bindi adhesive if patches appear there, and avoid scratching. For hair dye, do a patch test 48 hours before, consider gentler or PPD-free dyes, and keep dye off the skin.')}
                  </p>
                </div>

                <div>
                  <h3 className="font-serif font-bold text-lg sm:text-xl text-[#0B1F6B] mb-2">
                    {t('Sport, swimming and travel')}
                  </h3>
                  <p className="my-0">
                    {t('You can enjoy all sports, yoga, swimming and travel. Sweat and pool water do not harm vitiligo. Apply sunscreen before outdoor activity and reapply after swimming or sweating. If you use a prescription cream, apply it after you shower.')}
                  </p>
                </div>

                <div>
                  <h3 className="font-serif font-bold text-lg sm:text-xl text-[#0B1F6B] mb-2">
                    {t('Relationships and marriage')}
                  </h3>
                  <p className="my-0">
                    {t('Stigma around vitiligo still affects many people, especially around marriage. These facts can help in family conversations: vitiligo is not contagious, it does not affect fertility or the health of children, and it does not shorten life. Many people find it easier to share reliable information early and calmly. Counselling can help couples and families talk it through.')}
                  </p>
                </div>

                <div>
                  <h3 className="font-serif font-bold text-lg sm:text-xl text-[#0B1F6B] mb-2">
                    {t('Looking after your mind')}
                  </h3>
                  <p className="my-0 mb-2.5">
                    {t('Feeling sad, anxious, embarrassed or angry about vitiligo is common. If comments hurt, a short calm reply can help, such as: "It’s a skin condition called vitiligo. It isn’t contagious."')}
                  </p>
                  <p className="my-0">
                    {t('Talk to your doctor if you avoid going out, feel low most days, or lose interest in things you enjoy. Talking therapy, especially cognitive behavioural therapy (CBT), is known to help people with vitiligo.')}
                  </p>
                </div>
              </div>
            </GuideChapter>

            {/* Chapter 04 */}
            <GuideChapter
              id="support"
              index="04 / 05"
              title="Choose the support that is useful to you."
              nextChapter={{
                id: 'care',
                label: 'Build a care routine around your priorities.',
              }}
            >
              <p className="my-0">{t('Support can mean understanding a treatment, having someone help with appointments, exchanging experiences, or making time to talk about how you feel. You can choose the kind and amount that helps.')}</p>
              <p className="my-0">{t('A trusted person can help you remember information from an appointment or compare the practical demands of two options. A moderated peer group can offer different experiences of daily life. Another person’s result is not a prediction of your own, but their experience may help you identify a question you had not considered.')}</p>
              <p className="my-0">{t('Professional emotional support is also an option when you want help with thoughts, feelings or the effect vitiligo has on daily life. It can sit alongside skin care, regardless of whether you choose pigment treatment.')}</p>
              <p className="my-0">{t('You can be specific about what you want: someone to listen, help understanding information, or practical assistance. You also decide when sharing feels useful and how much of your experience remains private.')}</p>
              <GuideSources
                links={[
                  {
                    href: 'https://www.niams.nih.gov/health-topics/vitiligo/diagnosis-treatment-and-steps-to-take',
                    label: 'NIAMS: diagnosis and treatment',
                  },
                ]}
              />
              <RelatedLinks
                items={[
                  { href: '/journey-for-loved-ones', label: 'How to support someone with vitiligo' },
                  { href: '/journey-for-my-child', label: 'Vitiligo in children: a guide for parents' },
                  { href: '/resources', label: 'Vitiligo support groups and mental health resources' },
                ]}
              />
            </GuideChapter>

            {/* Chapter 05 */}
            <GuideChapter
              id="care"
              index="05 / 05"
              title="Build a care routine around your priorities."
              nextChapter={{
                id: 'related',
                label: 'Choose where to go next',
              }}
            >
              <p className="my-0">{t('A routine is easier to assess when you understand its purpose. Is it intended to limit new pigment loss, restore colour, maintain a result or protect your skin? Connect the daily task to the goal before deciding what fits.')}</p>
              <p className="my-0">{t('If you choose treatment, compare its place in an ordinary week: application time, clinic visits, travel, monitoring and ongoing cost. Ask which parts are essential for safe and effective use and where there may be suitable alternatives.')}</p>
              <p className="my-0">{t('For example, a person whose main constraint is travel needs a different practical conversation from someone who finds a cream irritating. Naming the constraint helps make the review specific.')}</p>
              <p className="my-0">{t('You can revisit a plan as your priorities change. Discuss changes to prescribed care with the treating clinician, and agree what the next review will assess. Choosing a new direction can be an informed decision, rather than a judgement on how well you have coped.')}</p>
              <ul className="list-disc pl-5 sm:pl-6 space-y-2.5 my-4 text-[#1E2A4A]">
                <li className="leading-relaxed">
                  <Link
                    href="/treatment-and-care"
                    className="text-[#1D5FE0] font-semibold hover:underline underline-offset-4"
                  >
                    {t('Understand the options and their demands →')}</Link>
                </li>
                <li className="leading-relaxed">
                  <Link
                    href="/latest-developments"
                    className="text-[#1D5FE0] font-semibold hover:underline underline-offset-4"
                  >
                    {t('Explore treatment developments →')}</Link>
                </li>
                <li className="leading-relaxed">
                  <Link
                    href="/#start"
                    className="text-[#1D5FE0] font-semibold hover:underline underline-offset-4"
                  >
                    {t('Find a journey that fits today →')}</Link>
                </li>
              </ul>
            </GuideChapter>

            {/* Editorial Review Stamp */}
            <GuideReviewStamp />
          </article>
        </div>

        {/* Related Starting Points */}
        <GuideRelatedLinks currentPath="/living-with-vitiligo" />
      </div>
      </main>

      {/* Existing Original Footer (Untouched) */}
      <Footer />
    </div>
  );
}
