import React from 'react';
import { INDEXABLE_LOCALES } from '@/lib/routes';
import { SITE_URL } from '@/lib/site';

export function JsonLd() {
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        // Organization for agents and search engines that look for that type; MedicalOrganization is a more specific kind of it.
        '@type': ['Organization', 'MedicalOrganization'],
        '@id': `${SITE_URL}/#organization`,
        'name': 'OneVitiligo',
        'alternateName': 'One Vitiligo',
        'url': SITE_URL,
        'logo': {
          '@type': 'ImageObject',
          '@id': `${SITE_URL}/#logo`,
          'url': `${SITE_URL}/images/onevitiligo-logo.png`,
          'caption': 'OneVitiligo Logo',
        },
        'description': 'OneVitiligo is an independent global educational platform providing evidence-based vitiligo information, clinical research updates, and community support.',
        'parentOrganization': {
          '@type': 'Organization',
          '@id': 'https://thesymetrique.com/#organization',
          'name': 'Symetrique Inc.',
          'alternateName': 'Symetrique',
          'url': 'https://thesymetrique.com/',
          'description': 'Healthcare analytics and patient intelligence company.',
          'sameAs': ['https://www.linkedin.com/company/symetrique-inc/'],
        },
        'slogan': 'Every skin. Every story. One community.',
        'areaServed': 'Worldwide',
        'medicalSpecialty': ['Dermatology'],
        'publishingPrinciples': `${SITE_URL}/editorial-policy`,
        'contactPoint': {
          '@type': 'ContactPoint',
          'contactType': 'General inquiries',
          'url': `${SITE_URL}/contact`,
        },
        'knowsAbout': [
          'Vitiligo',
          'Autoimmune depigmentation',
          'Phototherapy (nbUVB)',
          'JAK Inhibitors',
          'Melanocyte biology',
        ],
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        'url': SITE_URL,
        'name': 'OneVitiligo',
        'alternateName': 'One Vitiligo',
        'description': 'Trusted, plain-language vitiligo guidance and clinical support across every journey.',
        'publisher': {
          '@id': `${SITE_URL}/#organization`,
        },
        'inLanguage': INDEXABLE_LOCALES,
      },
      {
        '@type': 'MedicalCondition',
        '@id': `${SITE_URL}/#condition`,
        'name': 'Vitiligo',
        'alternateName': ['Leukoderma', 'Autoimmune Depigmentation'],
        'code': [
          {
            '@type': 'MedicalCode',
            'code': 'L80',
            'codingSystem': 'ICD-10',
          },
          {
            '@type': 'MedicalCode',
            'code': '201400',
            'codingSystem': 'OMIM',
          },
        ],
        'associatedPathophysiology': 'Autoimmune destruction and oxidative stress causing progressive loss of epidermal melanocytes.',
        'signOrSymptom': [
          {
            '@type': 'MedicalSymptom',
            'name': 'Macular depigmentation (chalk-white patches with distinct margins)',
          },
          {
            '@type': 'MedicalSymptom',
            'name': 'Leukotrichia (premature whitening of hair in affected areas)',
          },
        ],
        'possibleTreatment': [
          {
            '@type': 'MedicalTherapy',
            'name': 'Topical Calcineurin Inhibitors (Tacrolimus, Pimecrolimus)',
          },
          {
            '@type': 'MedicalTherapy',
            'name': 'Topical Corticosteroids',
          },
          {
            '@type': 'MedicalTherapy',
            'name': 'Topical JAK Inhibitors (Ruxolitinib cream)',
          },
          {
            '@type': 'MedicalTherapy',
            'name': 'Narrowband UVB (nbUVB) Phototherapy',
          },
          {
            '@type': 'MedicalTherapy',
            'name': 'Autologous Non-Cultured Epidermal Cell Suspension (MKTP)',
          },
        ],
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

