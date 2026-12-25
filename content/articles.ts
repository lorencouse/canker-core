/**
 * The article registry.
 *
 * Articles are `page.mdx` files in their own route folder, so Next resolves
 * the routes; this list is what everything *else* needs — the index, the
 * sitemap, the JSON-LD, the "last reviewed" line. It is hand-maintained rather
 * than globbed off the filesystem so that adding an article is a deliberate
 * diff and the dates cannot drift to "whenever the build ran".
 *
 * `answer` is the direct answer the page leads with, repeated here because it
 * is also the FAQ answer in the structured data and the line in `llms.txt`.
 * Keep it under fifty words: it is what a featured snippet or an AI overview
 * lifts, and anything longer gets truncated mid-sentence.
 */
import type { ArticleSourceId } from './sources';

export type Article = {
  slug: string;
  title: string;
  /** The <title> and H1 can differ; this is the H1. */
  heading: string;
  answer: string;
  /**
   * The meta description, when `answer` runs past what a search result
   * shows: about 155 characters, after which Google and Bing truncate it.
   * Same answer-first content, shorter; `answer` stays the standfirst.
   */
  metaDescription?: string;
  published: string;
  updated: string;
  /** Question-shaped headings this page is written to answer, for FAQ markup. */
  faqs?: Array<{ question: string; answer: string }>;
  /**
   * The published sources behind the page's medical claims, from
   * `content/sources.ts`. Required: a health article with nothing to cite has
   * nothing to say yet.
   */
  sources: ArticleSourceId[];
  /**
   * Written, routed, and not published: kept out of the sitemap, the index and
   * `llms.txt`, and served `noindex`. The one page in the plan that needs a
   * clinician to read it before it ships needs somewhere to be read, and a
   * file in a docs folder is not a page.
   */
  draft?: boolean;
};

export const ARTICLES: Article[] = [
  {
    slug: 'canker-sore-wont-go-away',
    title: 'A canker sore that will not go away',
    heading: 'Two weeks, and it is still there',
    answer:
      'Most canker sores close within 7 to 14 days. Past two weeks at the same width, or past three weeks at all, the useful move is an examination rather than another week of waiting \u2014 and two dated measurements are what make that appointment short.',
    metaDescription:
      'Most canker sores close in 7 to 14 days. Past two weeks at the same width, or three weeks at all, get it examined, and bring two dated measurements.',
    published: '2026-09-17',
    updated: '2026-12-07',
    sources: [
      'nhs-mouth-ulcers',
      'medlineplus-canker-sore',
      'nhs-mouth-cancer-symptoms',
      'tarakji-2015'
    ],
    faqs: [
      {
        question: 'How long is too long for a canker sore?',
        answer:
          'Three weeks is the line worth treating as firm. Before that, the distinction that matters is not how long it has been there but whether it is measurably narrowing: a wide sore can take the full fortnight and a few days more while genuinely closing, and a sore that reads the same width on two dates a week apart is not on that course at all.'
      },
      {
        question: 'Why is my canker sore not healing?',
        answer:
          'The commonest reason is that it is healing and you cannot see it. A crater fills in from the edges by well under a millimetre a day, which is invisible to memory and obvious against a ruler. The next commonest is that something keeps reopening it \u2014 a tooth edge, a bracket, a denture rim, or a tongue that will not leave it alone \u2014 so the wound restarts rather than continues.'
      },
      {
        question: 'Why do canker sores take so long to heal?',
        answer:
          'Because a mouth ulcer is an open wound in tissue that is in constant use, kept wet, and disturbed by every meal. Healing is the crater filling in from its edges, so the time it takes is set mostly by how wide it got: filling a 10mm crater is more work than filling a 3mm one.'
      },
      {
        question: 'Should I see a dentist or a doctor about a mouth ulcer?',
        answer:
          'Either can look at it, and a dentist is usually quicker to get and better placed to find a sharp edge holding it open. A doctor is the better first call when there are ulcers elsewhere, several at once, a fever, a rash, or a change in how often you get them, because those are questions about the rest of the body rather than about the mouth.'
      },
      {
        question: 'What should I bring to the appointment?',
        answer:
          'The date you first felt it, the widest width you measured and the date you measured it, the width now, and where exactly it is. That is a thirty-second history that answers most of what will be asked, and it is the part nobody can reconstruct in the chair.'
      }
    ]
  },
  {
    slug: 'stress-and-canker-sores',
    title: 'Stress and canker sores: what a log can and cannot prove',
    heading: 'Stress, and what a log can and cannot prove',
    answer:
      'Stress is a widely reported trigger for canker sores, and no article can tell you whether it caused yours. That is answerable only across several sores, the three days before each, and how often your ordinary days are stressful too.',
    metaDescription:
      'Stress is a widely reported canker sore trigger, but only a log can test it: several sores, the days before each, and how often normal days are stressful.',
    published: '2026-09-17',
    updated: '2026-12-07',
    sources: [
      'nhs-mouth-ulcers',
      'medlineplus-canker-sore',
      'preeti-2011',
      'slebioda-2014'
    ],
    faqs: [
      {
        question: 'Can stress cause canker sores?',
        answer:
          'Stress is one of the triggers named most often, and reviews of recurrent aphthous ulcers list it as a factor linked to flare-ups, while cautioning that it may act as a trigger or modifier rather than a cause. Association is not the same as cause, and neither is enough to tell an individual that stress is behind theirs \u2014 it makes stress a reasonable thing to test in your own record rather than an established explanation for your sores.'
      },
      {
        question: 'Why does stress seem to come before every one of mine?',
        answer:
          'Often because stressful days are common. If three days in a typical week are stressful, then roughly eight in ten three-day windows contain one, so almost any sore \u2014 whatever set it off \u2014 arrives after a stressful day. A tally only means something when it beats the rate you would get from your own calendar with no connection at all.'
      },
      {
        question: 'How long after stress does a canker sore appear?',
        answer:
          'There is no well-established figure, which is part of what makes it so hard to spot from memory. Canker Core looks at the three days before each sore for that reason. The day the pain shows up is not the day that mattered, so the stressful stretch people blame is frequently the wrong one and the relevant day has already been forgotten.'
      },
      {
        question: 'Can reducing stress stop canker sores?',
        answer:
          'For some people fewer stressful stretches come with fewer sores, and there is no way to know in advance whether you are one of them. It is testable, though: a record of sores and days across several months shows whether your rate changed with your circumstances, which is a far better question than whether stress causes ulcers in general.'
      },
      {
        question: 'How many sores does it take to find a trigger?',
        answer:
          'Five at an absolute minimum and ten before it is worth believing, each with dates, and with the quiet days logged too. Without the days that had no sore, a trigger tally has nothing to be compared against and will confirm whatever you already suspected.'
      }
    ]
  },
  {
    slug: 'canker-sores-and-your-period',
    title: 'Canker sores and your period: do yours track your cycle?',
    heading: 'Canker sores and your cycle',
    answer:
      'Some people get canker sores at the same point in every cycle, and studies disagree on how common that is. It is one of the few trigger questions with a clean test, because cycle day is knowable for every sore \u2014 three or four cycles of dates settle what memory cannot.',
    metaDescription:
      'Some people get canker sores at the same point in every cycle. Three or four cycles of dated sores show whether you do, where memory cannot.',
    published: '2026-09-17',
    updated: '2026-12-07',
    sources: [
      'nhs-mouth-ulcers',
      'medlineplus-canker-sore',
      'preeti-2011',
      'slebioda-2014',
      'mccartan-1992'
    ],
    faqs: [
      {
        question: 'Can your period cause canker sores?',
        answer:
          'Some people who get recurrent canker sores get them in a consistent relationship to their cycle, and some studies link flare-ups to the stretch before a period, while a review found no association established. The general finding does not tell you whether you are one of them \u2014 only your own dates do.'
      },
      {
        question: 'When in the cycle do they usually appear?',
        answer:
          'Where a pattern exists at all, it is most often in the luteal phase, the stretch between ovulation and the start of bleeding. What matters more than the phase is the consistency: the same few days of every cycle is a pattern, and scattered across different phases is not.'
      },
      {
        question: 'How do I tell whether mine follow my cycle?',
        answer:
          'Record the first day of each period and the day each sore first appeared, then count the days between them. Three or four cycles is usually enough to see it: if the gaps land within a few days of each other every time, that is a real pattern, and if they are spread across the cycle, the connection is not there.'
      },
      {
        question: 'Do hormonal contraceptives change them?',
        answer:
          'Some reviews report fewer ulcers in women taking hormonal contraceptives, but the evidence is thin and there is no reliable general answer, which makes a starting or stopping date one of the more informative things to have in a log. A rate that changes clearly a couple of months either side of that date is the sort of before-and-after nothing else in this subject offers.'
      },
      {
        question: 'Is it the hormones or something else in that week?',
        answer:
          'That is the honest difficulty. For many people the premenstrual week also carries poorer sleep, more stress and different eating along with the hormonal change, and a log that records those as well is the only way to see whether the cycle is doing the work or merely keeping company with whatever is.'
      }
    ]
  },
  {
    slug: 'canker-sore-keeps-getting-bigger',
    title: 'A canker sore getting bigger: when growing is normal',
    heading: 'It is getting bigger',
    answer:
      'Growing over the first few days is what canker sores do: they open, widen, then stop. Widening after about day four is, as a rule of thumb, the size change worth acting on. Pain is not a size measurement \u2014 only two widths, two days apart, are.',
    metaDescription:
      'Canker sores widen over their first few days, then stop. Growth after about day four is worth acting on, and only two dated widths show it.',
    published: '2026-09-17',
    updated: '2026-12-07',
    sources: [
      'medlineplus-canker-sore',
      'nhs-mouth-ulcers',
      'tarakji-2015',
      'preeti-2011'
    ],
    faqs: [
      {
        question: 'Is it normal for a canker sore to get bigger?',
        answer:
          'In the first three days, yes, and it is the single most common reason people decide something has gone wrong when nothing has. An ulcer opens as a small crater and widens as the surface breaks down around it, reaching its full size within the first few days before it starts filling in from the edges.'
      },
      {
        question: 'When should I worry about a canker sore getting bigger?',
        answer:
          'When it is still widening after about day four, when it passes 10mm across, or when it is spreading rather than widening as one round sore. Those are worth an examination rather than another week of waiting \u2014 not because they are likely to be serious, but because they are outside the course this page describes.'
      },
      {
        question: 'How big do canker sores get?',
        answer:
          'Most are under 1cm across, typically about 4 to 5mm, and heal in 10 to 14 days without scarring. Over 10mm is the uncommon major kind, which is deeper and slower, can last up to six weeks, may scar, and is worth showing to a dentist.'
      },
      {
        question: 'Why does it feel bigger than it looks?',
        answer:
          'Because pain tracks where a sore is far more than how wide it is. A 3mm ulcer where your teeth close on it hurts more than a broad shallow one on the inside of a cheek, and pain usually eases within a few days, well before the crater closes. Feeling worse and getting bigger are separate events that happen to overlap early on.'
      },
      {
        question: 'How do I know whether it is actually growing?',
        answer:
          'Measure the widest point in millimetres in decent light, write it down with the date, and measure again two days later. Eyeballing a sore against a ruler is good to about a millimetre, so a one-millimetre difference is noise and two millimetres is real. A single look tells you nothing in either direction.'
      }
    ]
  },
  {
    slug: 'canker-sore-in-throat',
    title: 'Canker sore in the throat or on a tonsil: what else it can be',
    heading: 'A sore at the back of the mouth',
    answer:
      'An ulcer at the back of the mouth can be a canker sore, but one on a tonsil often is not. Canker sores favour the soft palate and the arches beside the tonsil, arrive without a fever, and usually close within two weeks. A fever changes the question.',
    metaDescription:
      'An ulcer at the back of the mouth can be a canker sore; one on a tonsil often is not. Canker sores come without a fever and heal within two weeks.',
    published: '2026-10-12',
    updated: '2026-12-07',
    sources: [
      'nhs-mouth-ulcers',
      'nhs-sore-throat',
      'nhs-tonsillitis',
      'cdc-strep-throat',
      'medlineplus-herpangina',
      'nhs-hand-foot-mouth',
      'nhs-glandular-fever',
      'medlineplus-herpetic-stomatitis',
      'nhs-meningitis',
      'medlineplus-canker-sore',
      'tarakji-2015'
    ],
    faqs: [
      {
        question: 'Can you get a canker sore in your throat?',
        answer:
          'Yes, on the soft lining at the back of the mouth — the soft palate and the arches either side of the tonsil. That tissue is the movable, non-keratinised kind canker sores favour. A sore on the tonsil itself is a different matter, because the tonsil is not that tissue and the things that commonly affect it are infections rather than ulcers.'
      },
      {
        question: 'Is a white spot on my tonsil a canker sore?',
        answer:
          'Often it is not. White or yellow spots on a tonsil are often the patches of a throat infection, or a tonsil stone, neither of which is an ulcer. An ulcer is a break in the surface — a crater with an edge. A coating wipes or lifts; a crater does not.'
      },
      {
        question: 'Is it a canker sore or tonsillitis?',
        answer:
          'Fever is the dividing line worth trusting. A canker sore is a local sore and does not cause a fever, swollen glands or feeling generally unwell. A throat infection usually does, and it usually affects both sides and the whole of swallowing rather than one identifiable spot.'
      },
      {
        question: 'How long should a sore at the back of the mouth take?',
        answer:
          'If it is a canker sore, the same week or two as anywhere else, with the pain easing within a few days. Anything at the back of the mouth that has not healed within three weeks should be looked at, whatever it looks like.'
      },
      {
        question: 'When should I see someone about a sore throat?',
        answer:
          'Soon for a fever, swollen glands, a sore throat that has not improved after a week, or a sore near the back of your throat that is not like ulcers you have had before. The same day for trouble breathing or swallowing, drooling, difficulty speaking or opening your mouth, a severe sore throat that is quickly getting worse, or a stiff neck with a fever.'
      }
    ]
  },
  {
    slug: 'canker-sore-on-gum',
    title: 'Canker sore on the gum line: which tooth to check',
    heading: 'A canker sore on the gum line',
    answer:
      'A sore sitting right on the gum is often not an ordinary canker sore. Gum is tough tissue bound down onto bone, and canker sores prefer lining that moves — so one there usually has something holding it there. Find the edge that touches it and the sore follows.',
    metaDescription:
      'A sore on the gum is often not an ordinary canker sore. Gum is bound to bone, so a sore there usually has an edge holding it open. Find the tooth.',
    published: '2026-09-19',
    updated: '2026-12-25',
    sources: [
      'nhs-mouth-ulcers',
      'medlineplus-canker-sore',
      'nhs-dental-abscess',
      'medlineplus-herpetic-stomatitis',
      'tarakji-2015',
      'preeti-2011'
    ],
    faqs: [
      {
        question: 'Can you get a canker sore on your gums?',
        answer:
          'Yes, but it is the less usual place for one. The gum is keratinised tissue bound tightly to the bone, and ordinary aphthous ulcers favour the loose, movable lining of the inner lip and cheek. A sore on the gum is more often a spot where something keeps injuring the tissue — a tooth edge, a bracket, a denture clasp, hard brushing — than a canker sore arriving on its own.'
      },
      {
        question: 'Why do I keep getting a sore on the gum above one tooth?',
        answer:
          'Because tissue rarely breaks down in one fixed place unless something keeps happening in that place. A sore that returns to the gum beside the same tooth is describing an object, not a pattern of health: a sharp cusp, a rough filling or crown margin, a bracket, a clasp, or a retainer wire. A dentist can feel an edge in a minute that you cannot see at all.'
      },
      {
        question: 'How can I tell which tooth is causing it?',
        answer:
          'Run a clean fingertip along the biting edges and then along the necks of the two or three teeth nearest the sore, on the side the sore is on. Anything that catches a fingernail is catching the gum the same way whenever you eat or speak. Note which tooth it is and ask a dentist to feel that spot.'
      },
      {
        question: 'Is a sore on my gum a canker sore or an abscess?',
        answer:
          'An ulcer is a shallow crater with a pale floor, and the gum around it looks normal. An abscess is swelling rather than a crater — a bump, often with intense pain, a bad taste, sensitivity to hot or cold, or a swollen face or jaw. That needs a dentist urgently, not a fortnight of waiting.'
      },
      {
        question: 'How long does a sore on the gum line take to heal?',
        answer:
          'On its own, the same week or two as anywhere else in the mouth. Held against a sharp edge, it heals on that edge’s schedule instead, which is why a gum sore can seem to last for months when what is really happening is that the same few millimetres keep reopening.'
      }
    ]
  },
  {
    slug: 'canker-sore-on-roof-of-mouth',
    title: 'Canker sore on the roof of your mouth: what is usual there',
    heading: 'A canker sore on the roof of your mouth',
    answer:
      'Yes, usually on the soft part at the back. The front is firm tissue over bone, where canker sores are only occasional, so ask what touched it: hot food, a bad bite or a denture. Most mouth ulcers clear up within a week or two.',
    metaDescription:
      'Canker sores on the roof of the mouth favour the soft part at the back. At the firm front, ask what touched it: hot food, a bad bite or a denture.',
    published: '2026-12-25',
    updated: '2026-12-25',
    sources: [
      'nhs-mouth-ulcers',
      'medlineplus-canker-sore',
      'tarakji-2015',
      'slebioda-2014',
      'zou-2024'
    ],
    faqs: [
      {
        question: 'Can you get a canker sore on the roof of your mouth?',
        answer:
          'Yes. The soft palate, at the back, is one of the usual places, because it is lining that moves. The hard palate, at the front, is keratinised tissue fixed over bone, and canker sores appear there only occasionally.'
      },
      {
        question: 'Can hot food cause a sore on the roof of the mouth?',
        answer:
          'Yes. The NHS lists burns from food and drink among the everyday causes of a single mouth ulcer. In a study of 1,543 people with mouth sores caused by injury, 43 of the 61 sores caused by heat were on the palate.'
      },
      {
        question: 'How long does a sore on the roof of the mouth last?',
        answer:
          'Most mouth ulcers clear up on their own within a week or two, wherever they are. Canker sores more than 1cm across take longer, and the soft palate is one of the places those tend to appear. See a dentist or GP about any mouth ulcer that lasts longer than three weeks.'
      }
    ]
  },
  // Publishes on 2027-01-08. Until then no published page may link to it.
  {
    slug: 'canker-sore-inside-cheek',
    title: 'Canker sore inside the cheek: what keeps catching it',
    heading: 'A canker sore inside the cheek',
    answer:
      'The inside of the cheek is one of the most common places for a canker sore, and the part of the mouth your teeth catch most. Most mouth ulcers clear up within a week or two. If one keeps returning to the same spot, check the tooth beside it.',
    metaDescription:
      'The cheek is one of the most common places for a canker sore, and the part your teeth catch most. What rubs it, and what a sore there usually does.',
    published: '2027-01-08',
    updated: '2027-01-08',
    draft: true,
    sources: [
      'nhs-mouth-ulcers',
      'medlineplus-canker-sore',
      'tarakji-2015',
      'zou-2024',
      'bite-2022'
    ],
    faqs: [
      {
        question: 'Why do I get canker sores inside my cheek?',
        answer:
          'Canker sores favour soft lining that moves, and the cheek is a large area of it. It also sits right beside the teeth, and biting the cheek is one of the things that can bring a canker sore on.'
      },
      {
        question: 'Can biting your cheek cause a canker sore?',
        answer:
          'Yes. MedlinePlus lists biting the tongue or cheek among the things that can bring on a canker sore, and the NHS puts biting the inside of your cheek first in its list of everyday causes of a single mouth ulcer.'
      },
      {
        question: 'What is the white line on the inside of my cheek?',
        answer:
          'A white line level with where your upper and lower teeth meet, running back from the corner of the mouth, is a common and harmless feature called the linea alba. It is not a sore.'
      },
      {
        question: 'How long does a canker sore inside the cheek last?',
        answer:
          'Most mouth ulcers clear up on their own within a week or two, and full healing can take up to three weeks. One that keeps being caught by a tooth may not get narrower. See a dentist or GP about any mouth ulcer that lasts longer than three weeks.'
      }
    ]
  },
  {
    slug: 'canker-sore-from-braces',
    title: 'Canker sores from braces: why they come back in the same spot',
    heading: 'Canker sores from braces',
    answer:
      'A canker sore from braces usually sits where a bracket or wire rubs the cheek or lip. Mouth ulcers like this normally clear within a week or two once the rubbing stops. If one keeps coming back in the same spot, show your orthodontist which bracket.',
    metaDescription:
      'A sore from braces sits where a bracket or wire rubs. It usually clears in a week or two once the rubbing stops. Same spot again? Show the orthodontist.',
    published: '2026-12-08',
    updated: '2026-12-08',
    sources: ['nhs-mouth-ulcers', 'nhs-braces', 'medlineplus-canker-sore'],
    faqs: [
      {
        question: 'Can braces cause canker sores?',
        answer:
          'Yes. The NHS lists braces among the everyday causes of a single mouth ulcer, alongside a sharp tooth, a rough filling and badly fitting dentures. Brackets and wires give the inside of the lips and cheeks new edges to rub against, and a sore forms where one of them presses.'
      },
      {
        question:
          'Why does a sore from braces keep coming back in the same spot?',
        answer:
          'Because the edge causing it has not moved. A sore that heals and reopens in the same few millimetres points at one bracket, hook or wire end. Sores that land on the same spot every time suggest a mechanical cause, and that is something an orthodontist can fix.'
      },
      {
        question: 'How can I tell which bracket or wire is rubbing?',
        answer:
          'Note exactly where the sore is, then close your mouth gently and feel with your tongue or a clean fingertip for the bracket, hook or wire end that lines up with it. Check the back teeth too: a wire end can work loose or stick out past the last bracket.'
      },
      {
        question: 'How long do mouth ulcers from braces last?',
        answer:
          'Most mouth ulcers clear up on their own within a week or two, according to the NHS, and MedlinePlus puts full healing at one to three weeks. That assumes the rubbing stops: a sore still held against an edge keeps reopening, so it does not narrow.'
      },
      {
        question: 'When should I tell my orthodontist about a sore?',
        answer:
          'At your next visit if a sore keeps returning to the same place, and sooner if a bracket or wire is broken, your gums are very red, swollen or painful, or your teeth still hurt more than a few days after an adjustment. See a dentist or GP for any mouth ulcer lasting longer than three weeks.'
      }
    ]
  },
  {
    slug: 'canker-sore-vs-cold-sore',
    title: 'Canker sore vs cold sore: how to tell which one you have',
    heading: 'Canker sore or cold sore?',
    answer:
      'Canker sores are inside the mouth, on tissue that moves — inner lip, cheek, tongue. Cold sores are on the lip border or the skin outside it, and blister before they crust. Canker sores are not contagious and not caused by a virus; cold sores are both.',
    metaDescription:
      'Canker sores are inside the mouth and not contagious. Cold sores sit on the lip border, blister then crust, and are viral and contagious.',
    published: '2026-09-18',
    updated: '2026-12-07',
    sources: [
      'nhs-cold-sores',
      'medlineplus-oral-herpes',
      'nhs-mouth-ulcers',
      'medlineplus-canker-sore',
      'tarakji-2015'
    ],
    faqs: [
      {
        question:
          'What is the difference between a canker sore and a cold sore?',
        answer:
          'Place and sequence. A canker sore is an ulcer on the soft lining inside the mouth and it never blisters — it opens as a shallow crater with a white or yellow floor. A cold sore is on the lip border or the skin just outside it, and it starts as a cluster of small blisters that break and crust over. Canker sores are not contagious; cold sores are.'
      },
      {
        question: 'Is a sore on my lip a canker sore or a cold sore?',
        answer:
          'Which side of the lip border it sits on decides it. Inside the lip, against the wet lining, is canker sore territory. On the border itself or out on the dry skin is where cold sores appear, and a canker sore essentially never does.'
      },
      {
        question: 'Is a fever blister the same thing as a cold sore?',
        answer:
          'Yes. Fever blister, cold sore and herpes labialis are three names for the same thing, which is why comparisons usually list all three. Only the canker sore in the comparison is a different condition.'
      },
      {
        question: 'Are canker sores contagious?',
        answer:
          'No. You cannot catch a canker sore from anyone or give one to anyone — not by kissing, not by sharing a drink or a fork. A cold sore is contagious from the first tingle until it has fully healed.'
      },
      {
        question: 'How long does a cold sore last compared with a canker sore?',
        answer:
          'A cold sore usually goes in one to two weeks and should start to heal within ten days. A canker sore takes a week or two, and a large one longer. Both tend to hurt most early and improve before they look closed.'
      }
    ]
  },
  {
    slug: 'are-canker-sores-herpes',
    title: 'Are canker sores herpes? No — and how to be sure',
    heading: 'Are canker sores herpes?',
    answer:
      'No. Canker sores are not caused by the herpes virus and are not contagious, so there is nothing to catch or pass on. The sore people confuse them with is the cold sore on the lip border, which is herpes. Only a clinician can say anything about anyone’s HSV status.',
    metaDescription:
      'No. Canker sores are not caused by the herpes virus and are not contagious. The cold sore on the lip border is the one that is herpes.',
    published: '2026-09-18',
    updated: '2026-12-07',
    sources: [
      'medlineplus-canker-sore',
      'medlineplus-herpetic-stomatitis',
      'medlineplus-oral-herpes',
      'nhs-cold-sores',
      'nhs-mouth-ulcers',
      'tarakji-2015',
      'preeti-2011'
    ],
    faqs: [
      {
        question: 'Are canker sores herpes?',
        answer:
          'No. A canker sore — an aphthous ulcer — is not caused by a virus at all, and it is not contagious. The herpes sore it gets confused with is the cold sore, which appears on the lip border or the skin outside it rather than on the lining inside the mouth.'
      },
      {
        question:
          'Can you catch a canker sore from kissing or sharing a drink?',
        answer:
          'No. There is nothing infectious in a canker sore, so kissing, sharing a glass, a fork or a toothbrush does not pass one on. A cold sore is a different matter: it is contagious from the first tingle until it has fully healed.'
      },
      {
        question: 'Can herpes cause sores inside the mouth?',
        answer:
          'It can, which is the honest part most pages leave out. A first herpes infection can cause many small ulcers across the mouth and gums along with fever and feeling unwell, usually in children, and that combination is worth seeing someone about the same week. A single ordinary ulcer on the inside of the lip or cheek, with no fever, is not that.'
      },
      {
        question: 'How do you know whether it is a canker sore or oral herpes?',
        answer:
          'Nothing you can read will settle it, including this page. The distinction clinicians use is the pattern — one ulcer on soft, movable lining and otherwise feeling fine, versus a crop of ulcers with fever — and where there is any doubt it is answered by an examination and, if needed, a swab, not by comparing photographs.'
      }
    ]
  },
  {
    slug: 'why-do-i-keep-getting-canker-sores',
    title: 'Why you keep getting canker sores in the same spot',
    heading: 'Why you keep getting canker sores',
    answer:
      'Two patterns hide behind that question. Sores that keep returning to one spot usually point at something local — a sharp tooth, a bracket, a cheek you keep catching. Sores that turn up anywhere point at whole-mouth triggers. Telling them apart takes a map and a few dates, not memory.',
    metaDescription:
      'Sores that return to one spot point at something local, like a sharp tooth or a bracket. Sores anywhere point at whole-mouth triggers. A map tells which.',
    published: '2026-09-18',
    updated: '2026-12-07',
    sources: [
      'nhs-mouth-ulcers',
      'medlineplus-canker-sore',
      'tarakji-2015',
      'preeti-2011',
      'slebioda-2014'
    ],
    faqs: [
      {
        question: 'Why do I keep getting canker sores in my mouth?',
        answer:
          'Recurrence is the usual form of the condition rather than a complication of it: for most people who get canker sores at all, getting them again is what it does. The useful question is not what causes them in general but what is different about the days before yours appear — and whether they land in one place or anywhere.'
      },
      {
        question: 'Why does a canker sore keep coming back in the same spot?',
        answer:
          'Because something at that spot keeps happening. A chipped or sharp tooth edge, a rough filling, a brace bracket or wire, the rim of a night guard, or a cheek you bite in the same place. A dentist can feel an edge you cannot see, which makes this the pattern with the quickest fix.'
      },
      {
        question: 'Why do I keep getting canker sores every week?',
        answer:
          'Weekly sores are a frequency question, not a cause question: there is no gap in which to find a trigger. Several a month, sores that stop you eating, or ulcers alongside symptoms elsewhere in the body are the cases worth taking to a doctor rather than waiting out.'
      },
      {
        question: 'Why do I get multiple canker sores at once?',
        answer:
          'A crop of several at once usually argues against a local cause — one sharp tooth does not produce five sores in five places. It points at whatever was going on in the two or three days before they appeared. Log each one separately; they will be at different stages and heal at different rates.'
      }
    ]
  },
  {
    slug: 'canker-sore-stages',
    title: 'Canker sore stages: what each one looks like, drawn',
    heading: 'The stages of a canker sore, drawn',
    answer:
      'A canker sore runs through five stages: often a tingle before anything shows, the ulcer opening and hurting most, a few days at full width, then filling in from the edges until it closes, usually within 10 to 14 days.',
    metaDescription:
      'Five canker sore stages, drawn: tingling, opening and peak pain, full width, filling in from the edges, then closed, usually within 10 to 14 days.',
    published: '2026-09-18',
    updated: '2026-12-07',
    sources: [
      'medlineplus-canker-sore',
      'nhs-mouth-ulcers',
      'tarakji-2015',
      'preeti-2011'
    ],
    faqs: [
      {
        question: 'What are the stages of a canker sore?',
        answer:
          'Prodrome, ulceration, peak, granulation, and healed. A tingle can come before anything is visible; the crater opens and hurts most; it sits at full width for a few days; it fills in from the edges; and the tissue is usually closed within 10 to 14 days.'
      },
      {
        question: 'How long does each stage of a canker sore last?',
        answer:
          'No source publishes a length for each stage, so treat any split as a sketch: a short tingle, a few days opening, a few days at full size, then several days filling in. The published figure is the whole: a minor sore usually heals in 10 to 14 days.'
      },
      {
        question: 'What does a canker sore look like when it first starts?',
        answer:
          'Usually like nothing. The first stage is felt rather than seen — a tingle or a tight spot. A small pale bump or a patch of redness may appear before the crater opens.'
      },
      {
        question: 'Does a canker sore turn white when it is healing?',
        answer:
          'No. The white or yellow floor is there from the moment the ulcer opens; it is a fibrin-rich membrane, not new tissue. What signals healing is that white area getting smaller, not its appearance.'
      }
    ]
  },
  {
    slug: 'how-long-do-canker-sores-last',
    title: 'How long do canker sores last? A day-by-day timeline',
    heading: 'How long a canker sore actually lasts',
    answer:
      'Most canker sores heal in 7 to 14 days. Most are under 1cm across and close within two weeks; one over 1cm can take up to six weeks. Pain usually eases within a few days, well before the sore closes.',
    metaDescription:
      'Most canker sores heal in 7 to 14 days; most are under 1cm across. Pain usually eases within a few days, well before the sore closes.',
    published: '2026-09-18',
    updated: '2026-12-07',
    sources: [
      'nhs-mouth-ulcers',
      'medlineplus-canker-sore',
      'tarakji-2015',
      'preeti-2011'
    ],
    faqs: [
      {
        question: 'How long does a canker sore last?',
        answer:
          'Seven to fourteen days for most people. Ulcers under 1cm across usually heal within two weeks; ulcers over 1cm can take up to six weeks.'
      },
      {
        question: 'How long does canker sore pain last?',
        answer:
          'Pain usually eases within a few days and often goes in 7 to 10 days, while complete healing can take one to three weeks. Pain fading is not the same as healing.'
      },
      {
        question: 'When is a canker sore lasting too long?',
        answer:
          'Past three weeks. A sore that has not begun shrinking by two weeks, or that is still growing, is worth showing to a dentist.'
      }
    ]
  },
  {
    slug: 'is-my-canker-sore-healing',
    title: 'How to tell whether a canker sore is healing',
    heading: 'How to tell whether a canker sore is healing',
    answer:
      'You cannot tell from one look. A healing sore gets narrower, its edge softens from angry red to pale pink, and it hurts less. The only reliable test is to measure its width twice, two days apart, and compare.',
    metaDescription:
      'You cannot tell from one look. A healing canker sore narrows, its edge pales and it hurts less. Measure its width twice, two days apart, and compare.',
    published: '2026-09-18',
    updated: '2026-12-07',
    sources: ['medlineplus-canker-sore', 'nhs-mouth-ulcers', 'tarakji-2015'],
    faqs: [
      {
        question: 'How do you know when a canker sore is healing?',
        answer:
          'It narrows. The white or yellow centre shrinks, the red halo around it fades to pink, and the pain drops. Measuring the width two days apart is the only way to be sure.'
      },
      {
        question: 'Do canker sores get worse before they get better?',
        answer:
          'Often, yes. A sore commonly widens and hurts most over its first few days, then holds steady before it starts closing. Getting worse early is normal; still getting worse after about day four is, as a rule of thumb, worth having looked at.'
      },
      {
        question: 'What does a healing canker sore look like?',
        answer:
          'Smaller, flatter, and paler. The crater fills in from the edges, so the white centre shrinks before the sore disappears entirely.'
      }
    ]
  }
];

export const articleBySlug = (slug: string) =>
  ARTICLES.find((a) => a.slug === slug);

/**
 * What the outside world is told exists. Everything that advertises a URL —
 * the sitemap, the index, `llms.txt` — reads this rather than `ARTICLES`, so
 * marking an entry `draft` is enough to keep it unpublished; `articleBySlug`
 * still resolves it, because the page itself has to render.
 */
export const PUBLISHED_ARTICLES = ARTICLES.filter((a) => !a.draft);
