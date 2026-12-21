/**
 * The published sources behind every piece of health guidance the app
 * shows: how long a sore usually takes, when to see a dentist or doctor,
 * and the trigger and treatment lists in the check-in.
 *
 * App Review rejected 1.0 under guideline 1.4.1 (2026-12-03) because that
 * guidance carried no citations. Every screen that gives it cites from this
 * one list, and Settings > Health sources shows the whole of it, so a new
 * line of advice has an obvious place to say where it comes from. Add a
 * source here only when the copy it backs has been checked against the page
 * itself.
 */

export type HealthSourceId = 'medlineplus' | 'nhs';

export type HealthSource = {
  id: HealthSourceId;
  /** The short name a citation shows. */
  name: string;
  /** Who publishes it, for the sources page. */
  publisher: string;
  /** The page's own title. */
  title: string;
  url: string;
};

export const HEALTH_SOURCES: Record<HealthSourceId, HealthSource> = {
  medlineplus: {
    id: 'medlineplus',
    name: 'MedlinePlus',
    publisher: 'U.S. National Library of Medicine',
    title: 'Canker sore',
    url: 'https://medlineplus.gov/ency/article/000998.htm'
  },
  nhs: {
    id: 'nhs',
    name: 'NHS',
    publisher: 'National Health Service (UK)',
    title: 'Mouth ulcers',
    url: 'https://www.nhs.uk/conditions/mouth-ulcers/'
  }
};

/**
 * What each source backs, in the app's own words. The sources page renders
 * this, so the claim and its citation cannot drift apart.
 */
export const HEALTH_GUIDANCE: {
  topic: string;
  summary: string;
  sources: HealthSourceId[];
}[] = [
  {
    topic: 'How long a sore usually takes',
    summary:
      'Most canker sores heal on their own within about two weeks. Some take up to three.',
    sources: ['medlineplus', 'nhs']
  },
  {
    topic: 'When to see a dentist or doctor',
    summary:
      'A sore that has not gone after about two weeks, keeps coming back, is larger than usual, or comes with a fever or rash is worth having looked at.',
    sources: ['medlineplus', 'nhs']
  },
  {
    topic: 'A sore that returns to the same spot',
    summary:
      'A sharp tooth, rough filling, brace or denture can keep injuring one place. A dentist can check for it.',
    sources: ['nhs']
  },
  {
    topic: 'Triggers in the check-in',
    summary:
      'Stress, tiredness, biting the cheek, dental work, hormonal changes, spicy or acidic food and toothpaste with sodium lauryl sulphate are among the commonly reported triggers.',
    sources: ['nhs', 'medlineplus']
  },
  {
    topic: 'Treatments in the check-in',
    summary:
      'Salt-water rinses, antiseptic mouthwash, numbing or painkilling gels, steroid treatments, painkillers and soft food are among the commonly used remedies.',
    sources: ['nhs', 'medlineplus']
  }
];
