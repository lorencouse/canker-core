/**
 * The published sources the articles cite.
 *
 * Health content needs to say where its claims come from, for readers and
 * for anything that decides whether to quote it. Each entry here was opened
 * and checked against the claims of every article that cites it. A source is
 * listed on an article only when it backs something that article says, and a
 * claim no reputable source supported was softened or cut rather than given a
 * citation it does not have. Add a source only after reading it.
 *
 * Patient pages (NHS, MedlinePlus, CDC) come first, because a reader can
 * follow them. The journal reviews are there for the figures a patient page
 * does not give: the 10mm line, the 10 to 14 days, the prevalence range.
 */
export type ArticleSource = {
  /** What the citation shows: the page or paper title. */
  title: string;
  /** Who publishes it, or the authors, journal and year for a paper. */
  publisher: string;
  url: string;
};

export const ARTICLE_SOURCES = {
  'nhs-mouth-ulcers': {
    title: 'Mouth ulcers',
    publisher: 'NHS',
    url: 'https://www.nhs.uk/conditions/mouth-ulcers/'
  },
  'medlineplus-canker-sore': {
    title: 'Canker sore',
    publisher: 'MedlinePlus, U.S. National Library of Medicine',
    url: 'https://medlineplus.gov/ency/article/000998.htm'
  },
  'tarakji-2015': {
    title:
      'Guideline for the diagnosis and treatment of recurrent aphthous stomatitis for dental practitioners',
    publisher: 'Tarakji B, et al. J Int Oral Health, 2015',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4441245/'
  },
  'preeti-2011': {
    title: 'Recurrent aphthous stomatitis',
    publisher: 'Preeti L, et al. J Oral Maxillofac Pathol, 2011',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3227248/'
  },
  'slebioda-2014': {
    title:
      'Etiopathogenesis of recurrent aphthous stomatitis and the role of immunologic aspects: literature review',
    publisher: 'Ślebioda Z, et al. Arch Immunol Ther Exp, 2014',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4024130/'
  },
  'zou-2024': {
    title:
      'Association between age, gender, and oral traumatic ulcerative lesions: a retrospective study',
    publisher: 'Zou QL, et al. BMC Oral Health, 2024',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11075228/'
  },
  'bite-2022': {
    title: 'Oral mucosal lesions in childhood',
    publisher: 'Horvat Aleksijević L, et al. Dent J (Basel), 2022',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9689283/'
  },
  'mccartan-1992': {
    title:
      'The association of menstrual cycle, pregnancy, and menopause with recurrent oral aphthous stomatitis: a review and critique',
    publisher: 'McCartan BE, Sullivan A. Obstet Gynecol, 1992',
    url: 'https://pubmed.ncbi.nlm.nih.gov/1495706/'
  },
  'nhs-mouth-cancer-symptoms': {
    title: 'Symptoms of mouth cancer',
    publisher: 'NHS',
    url: 'https://www.nhs.uk/conditions/mouth-cancer/symptoms/'
  },
  'nhs-cold-sores': {
    title: 'Cold sores',
    publisher: 'NHS',
    url: 'https://www.nhs.uk/conditions/cold-sores/'
  },
  'medlineplus-oral-herpes': {
    title: 'Herpes - oral',
    publisher: 'MedlinePlus, U.S. National Library of Medicine',
    url: 'https://medlineplus.gov/ency/article/000606.htm'
  },
  'medlineplus-herpetic-stomatitis': {
    title: 'Herpetic stomatitis',
    publisher: 'MedlinePlus, U.S. National Library of Medicine',
    url: 'https://medlineplus.gov/ency/article/001383.htm'
  },
  'nhs-dental-abscess': {
    title: 'Dental abscess',
    publisher: 'NHS',
    url: 'https://www.nhs.uk/conditions/dental-abscess/'
  },
  'nhs-sore-throat': {
    title: 'Sore throat',
    publisher: 'NHS',
    url: 'https://www.nhs.uk/conditions/sore-throat/'
  },
  'nhs-tonsillitis': {
    title: 'Tonsillitis',
    publisher: 'NHS',
    url: 'https://www.nhs.uk/conditions/tonsillitis/'
  },
  'cdc-strep-throat': {
    title: 'About strep throat',
    publisher: 'U.S. Centers for Disease Control and Prevention',
    url: 'https://www.cdc.gov/group-a-strep/about/strep-throat.html'
  },
  'medlineplus-herpangina': {
    title: 'Herpangina',
    publisher: 'MedlinePlus, U.S. National Library of Medicine',
    url: 'https://medlineplus.gov/ency/article/000969.htm'
  },
  'nhs-hand-foot-mouth': {
    title: 'Hand, foot and mouth disease',
    publisher: 'NHS',
    url: 'https://www.nhs.uk/conditions/hand-foot-mouth-disease/'
  },
  'nhs-glandular-fever': {
    title: 'Glandular fever',
    publisher: 'NHS',
    url: 'https://www.nhs.uk/conditions/glandular-fever/'
  },
  'nhs-braces': {
    title: 'Braces',
    publisher: 'NHS',
    url: 'https://www.nhs.uk/conditions/orthodontics/'
  },
  'nhs-meningitis': {
    title: 'Meningitis',
    publisher: 'NHS',
    url: 'https://www.nhs.uk/conditions/meningitis/'
  }
} as const satisfies Record<string, ArticleSource>;

export type ArticleSourceId = keyof typeof ARTICLE_SOURCES;
