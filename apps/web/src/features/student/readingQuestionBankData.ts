export interface ReadingQuestion {
  id: number;
  number: number;
  passageId: number;
  question: string;
  options: string[];
  correctAnswer: 'A' | 'B' | 'C' | 'D' | 'E';
  explanation: string;
}

export interface ReadingPassage {
  id: number;
  passageNumber: number;
  title: string;
  questionRange: string;
  text: string;
  wordCount: number;
  questions: ReadingQuestion[];
}

export const READING_QUESTION_BANK_PASSAGES: ReadingPassage[] = [
  {
    id: 1,
    passageNumber: 1,
    title: "Magellan’s Voyage: The First Circumnavigation of the Globe",
    questionRange: "Questions 1-7",
    wordCount: 295,
    text: `In the 16th century, an age of great marine and terrestrial exploration, Ferdinand Magellan led the first expedition to sail around the world. As a young Portuguese noble, he served the king of Portugal, but he became involved in the quagmire of political intrigue at court and lost the king’s favor. After he was dismissed from service by the king of Portugal, he offered to serve the future Emperor Charles V of Spain.

A papal decree of 1493 had assigned all land in the New World west of 50 degrees W longitude to Spain and all the land east of that line to Portugal. Magellan offered to prove that the East Indies fell under Spanish authority. On September 20, 1519, Magellan set sail from Spain with five ships. More than a year later, one of these ships was exploring the topography of South America in search of a water route across the continent. This ship sank, but the remaining four ships searched along the southern peninsula of South America. Finally they found the passage they sought near 50 degrees S latitude. Magellan named this passage the Strait of All Saints, but today it is known as the Strait of Magellan.

One ship deserted while in this passage and returned to Spain, so fewer sailors were privileged to gaze at that first panorama of the Pacific Ocean. Those who remained crossed the meridian now known as the International Date Line in the early spring of 1521 after 98 days on the Pacific Ocean. During those long days at sea, many of Magellan’s men died of starvation and disease.

Later, Magellan became involved in an insular conflict in the Philippines and was killed in a tribal battle. Only one ship and 17 sailors under the command of the Basque navigator Elcano survived to complete the westward journey to Spain and thus prove once and for all that the world is round, with no precipice at the edge.`,
    questions: [
      {
        id: 1,
        number: 1,
        passageId: 1,
        question: "The 16th century was an age of great ______ exploration.",
        options: [
          "cosmic",
          "land",
          "mental",
          "common man",
          "None of the above"
        ],
        correctAnswer: "B",
        explanation: "The word terrestrial means “relating to land.” No other choices match marine or terrestrial."
      },
      {
        id: 2,
        number: 2,
        passageId: 1,
        question: "Magellan lost the favor of the king of Portugal when he became involved in a political ________.",
        options: [
          "entanglement",
          "discussion",
          "negotiation",
          "problem",
          "None of the above"
        ],
        correctAnswer: "A",
        explanation: "The word quagmire means “a bog or marsh” in a literal sense. Figuratively, it refers to an involved situation that’s difficult to escape, so entanglement is a synonym that’s more specifically similar than the other choices."
      },
      {
        id: 3,
        number: 3,
        passageId: 1,
        question: "The Pope divided New World lands between Spain and Portugal according to their location on one side or the other of an imaginary geographical line 50 degrees west of Greenwich that extends in a _________ direction.",
        options: [
          "north and south",
          "crosswise",
          "easterly",
          "south east",
          "north and west"
        ],
        correctAnswer: "A",
        explanation: "Longitudes are imaginary geographical lines running north and south, while latitudes run east and west. The other choices do not equal either latitude or longitude in direction."
      },
      {
        id: 4,
        number: 4,
        passageId: 1,
        question: "One of Magellan’s ships explored the _________ of South America for a passage across the continent.",
        options: [
          "coastline",
          "mountain range",
          "physical features",
          "islands",
          "None of the above"
        ],
        correctAnswer: "C",
        explanation: "Topography refers to the physical features of a land mass. It does not mean coastline (A), mountain range (B), or islands (D)."
      },
      {
        id: 5,
        number: 5,
        passageId: 1,
        question: "Four of the ships sought a passage along a southern ______.",
        options: [
          "coast",
          "inland",
          "body of land with water on three sides",
          "border",
          "Answer not available"
        ],
        correctAnswer: "C",
        explanation: "A peninsula is a piece of land connected to the mainland by an isthmus and projecting into the ocean such that it is surrounded on three sides by water. A peninsula is not a coast (A), it is not found inland (B), and it is not a border (D)."
      },
      {
        id: 6,
        number: 6,
        passageId: 1,
        question: "The passage was found near 50 degrees S of ________.",
        options: [
          "Greenwich",
          "The equator",
          "Spain",
          "Portugal",
          "Madrid"
        ],
        correctAnswer: "B",
        explanation: "The passage was found near 50 degrees S latitude. Latitudes are measured horizontally, in relation to the equator or central imaginary line, equidistant between the North and South Poles. Longitudes are measured vertically. Greenwich (A), the location of zero degrees longitude, adopted as the global standard, is both incorrect and never named in the passage. Spain (C), Portugal (D), and Madrid (E) in Spain are also incorrect."
      },
      {
        id: 7,
        number: 7,
        passageId: 1,
        question: "In the spring of 1521, the ships crossed the _______ now called the International Date Line.",
        options: [
          "imaginary circle passing through the poles",
          "imaginary line parallel to the equator",
          "area",
          "land mass",
          "Answer not available"
        ],
        correctAnswer: "A",
        explanation: "Meridians are imaginary geographical lines that run from the North Pole to the South Pole. The International Date Line roughly follows the 180° meridian, although it bends in several places. Lines parallel to the equator (B) are lines of latitude. The International Date Line is neither an area (C) nor a land mass (D)."
      }
    ]
  },
  {
    id: 2,
    passageNumber: 2,
    title: "Marie Curie",
    questionRange: "Questions 8-14",
    wordCount: 308,
    text: `Marie Curie was one of the most accomplished scientists in history. Together with her husband, Pierre, she discovered radium, an element widely used for treating cancer, and studied uranium and other radioactive substances. Pierre and Marie’s amicable collaboration later helped to unlock the secrets of the atom.

Marie was born in 1867 in Warsaw, Poland, where her father was a professor of physics. At an early age, she displayed a brilliant mind and a blithe personality. Her great exuberance for learning prompted her to continue with her studies after high school. She became disgruntled, however, when she learned that the university in Warsaw was closed to women. Determined to receive a higher education, she defiantly left Poland and in 1891 entered the Sorbonne, a French university, where she earned her master’s degree and doctorate in physics.

Marie was fortunate to have studied at the Sorbonne with some of the greatest scientists of her day, one of whom was Pierre Curie. Marie and Pierre were married in 1895 and spent many productive years working together in the physics laboratory. A short time after they discovered radium, Pierre was killed by a horse-drawn wagon in 1906. Marie was stunned by this horrible misfortune and endured heartbreaking anguish. Despondently she recalled their close relationship and the joy that they had shared in scientific research. The fact that she had two young daughters to raise by herself greatly increased her distress.

Curie’s feeling of desolation finally began to fade when she was asked to succeed her husband as a physics professor at the Sorbonne. She was the first woman to be given a professorship at the world-famous university. In 1911 she received the Nobel Prize in chemistry for isolating radium. Although Marie Curie eventually suffered a fatal illness from her long exposure to radium, she never became disillusioned about her work. Regardless of the consequences, she had dedicated herself to science and to revealing the mysteries of the physical world.`,
    questions: [
      {
        id: 8,
        number: 8,
        passageId: 2,
        question: "The Curies’ _________ collaboration helped to unlock the secrets of the atom.",
        options: [
          "friendly",
          "competitive",
          "courteous",
          "industrious",
          "chemistry"
        ],
        correctAnswer: "A",
        explanation: "Amicable means friendly. It does not mean competitive (i.e., oppositional, ambitious, or aggressive), courteous (i.e., polite), industrious (i.e., hard-working), or chemistry. Their collaboration was in physics, but moreover, the passage specifically describes their collaboration as amicable."
      },
      {
        id: 9,
        number: 9,
        passageId: 2,
        question: "Marie had a bright mind and a ______ personality.",
        options: [
          "strong",
          "lighthearted",
          "humorous",
          "strange",
          "envious"
        ],
        correctAnswer: "B",
        explanation: "Blithe means light-hearted. It does not mean strong (A), humorous (C), strange (D), or envious (E)."
      },
      {
        id: 10,
        number: 10,
        passageId: 2,
        question: "When she learned that she could not attend the university in Warsaw, she felt _________.",
        options: [
          "hopeless",
          "annoyed",
          "depressed",
          "worried",
          "None of the above"
        ],
        correctAnswer: "B",
        explanation: "Disgruntled means annoyed. It does not mean hopeless (A), depressed (C), or worried (D)."
      },
      {
        id: 11,
        number: 11,
        passageId: 2,
        question: "Marie _________ by leaving Poland and traveling to France to enter the Sorbonne.",
        options: [
          "challenged authority",
          "intelligence",
          "behaved",
          "distressed",
          "Answer not available"
        ],
        correctAnswer: "A",
        explanation: "Marie challenged authority by going to study at the Sorbonne, because Warsaw’s university did not admit women. The passage indicates this challenge by describing her defiantly leaving Poland for France; i.e., she was defying authority. The passage does not indicate she showed intelligence (B), “behaved” (C), or was distressed (D) or upset by her move."
      },
      {
        id: 12,
        number: 12,
        passageId: 2,
        question: "_________ she remembered their joy together.",
        options: [
          "Dejectedly",
          "Worried",
          "Tearfully",
          "Happily",
          "Irefully"
        ],
        correctAnswer: "A",
        explanation: "A synonym for despondently is dejectedly, meaning sadly, with despair or depression. The passage indicates this by describing Curie’s emotional state as one of “heartbreaking anguish” over her husband’s sudden accidental death. She is not described in this passage as worried (B) by her memories, or recalling them tearfully (C), happily (D), or irefully (E), i.e. angrily."
      },
      {
        id: 13,
        number: 13,
        passageId: 2,
        question: "Her _________ began to fade when she returned to the Sorbonne to succeed her husband.",
        options: [
          "misfortune",
          "anger",
          "wretchedness",
          "disappointment",
          "ambition"
        ],
        correctAnswer: "C",
        explanation: "The closest synonym for the “feeling of desolation” (despair) described in the passage is wretchedness. Misfortune (A) or ill fate/luck is not as close. Anger (B) is a separate emotion from desolation. Disappointment (D) is also different from desolation, meaning feeling let-down rather than hopeless. Ambition (E) is drive to succeed or accomplish things. It was not Curie’s ambition that faded upon returning to the Sorbonne but her depression."
      },
      {
        id: 14,
        number: 14,
        passageId: 2,
        question: "Even though she became fatally ill from working with radium, Marie Curie was never _________.",
        options: [
          "troubled",
          "worried",
          "disappointed",
          "sorrowful",
          "disturbed"
        ],
        correctAnswer: "C",
        explanation: "Disillusioned means disappointed. It does not mean troubled (A), i.e. concerned or disturbed; worried (B) or anxious; sorrowful (D) or sad; or disturbed (E)."
      }
    ]
  },
  {
    id: 3,
    passageNumber: 3,
    title: "Mount Vesuvius and the Destruction of Pompeii",
    questionRange: "Questions 15-19",
    wordCount: 310,
    text: `Mount Vesuvius, a volcano located between the ancient Italian cities of Pompeii and Herculaneum, has received much attention because of its frequent and destructive eruptions. The most famous of these eruptions occurred in A.D. 79.

The volcano had been inactive for centuries. There was little warning of the coming eruption, although one account unearthed by archaeologists says that a hard rain and a strong wind had disturbed the celestial calm during the preceding night. Early the next morning, the volcano poured a huge river of molten rock down upon Herculaneum, completely burying the city and filling the harbor with coagulated lava.

Meanwhile, on the other side of the mountain, cinders, stone and ash rained down on Pompeii. Sparks from the burning ash ignited the combustible rooftops quickly. Large portions of the city were destroyed in the conflagration. Fire, however, was not the only cause of destruction. Poisonous sulfuric gases saturated the air. These heavy gases were not buoyant in the atmosphere and therefore sank toward the earth and suffocated people.

Over the years, excavations of Pompeii and Herculaneum have revealed a great deal about the behavior of the volcano. By analyzing data, much as a zoologist dissects an animal specimen, scientists have concluded that the eruption changed large portions of the area’s geography. For instance, it turned the Sarno River from its course and raised the level of the beach along the Bay of Naples. Meteorologists studying these events have also concluded that Vesuvius caused a huge tidal wave that affected the world’s climate.

In addition to making these investigations, archaeologists have been able to study the skeletons of victims by using distilled water to wash away the volcanic ash. By strengthening the brittle bones with acrylic paint, scientists have been able to examine the skeletons and draw conclusions about the diet and habits of the residents. Finally, the excavations at both Pompeii and Herculaneum have yielded many examples of classical art, such as jewelry made of bronze, which is an alloy of copper and tin. The eruption of Mount Vesuvius and its tragic consequences have provided everyone with a wealth of data about the effects that volcanoes can have on the surrounding area. Today, volcanologists can locate and predict eruptions, saving lives and preventing the destruction of other cities and cultures.`,
    questions: [
      {
        id: 15,
        number: 15,
        passageId: 3,
        question: "According to the passage, what most directly caused many of the people in Pompeii to suffocate?",
        options: [
          "The flowing molten lava from Mount Vesuvius",
          "The poisonous sulfuric gases in the air",
          "The huge tidal wave along the Bay of Naples",
          "The river of molten rock that buried Herculaneum",
          "Answer not available"
        ],
        correctAnswer: "B",
        explanation: "The third paragraph explicitly links the gases to the suffocation of the people in Pompeii. The passage states that the “river of molten rock” (lava) poured down specifically upon Herculaneum, not Pompeii. While the passage mentions a “huge tidal wave,” it states that this “affected the world’s climate,” not that it caused suffocation in Pompeii."
      },
      {
        id: 16,
        number: 16,
        passageId: 3,
        question: "The poisonous gases were not _________ in the air.",
        options: [
          "able to float",
          "visible",
          "able to evaporate",
          "invisible",
          "able to condense"
        ],
        correctAnswer: "A",
        explanation: "Buoyant means able to float. The passage indicates this by indicating that the gases therefore, sank toward earth and suffocated people. Buoyant does not mean visible (B) or possible to see. Able to float/buoyant does not mean able to evaporate (C). Evaporation means turning to vapor, which only liquids can do. Gases are already vapors. Buoyant does not mean invisible (D) or unseen. Able to float does not mean able to condense (E), i.e. turn from vapor to liquid."
      },
      {
        id: 17,
        number: 17,
        passageId: 3,
        question: "Scientists analyzed data about Vesuvius in the same way that a zoologist _________ a specimen.",
        options: [
          "describes in detail",
          "studies by cutting apart",
          "photographs",
          "chart",
          "Answer not available"
        ],
        correctAnswer: "B",
        explanation: "Dissect means to cut apart for study. It does not mean to describe in detail (A), to photograph (C), or to chart (D) a specimen."
      },
      {
        id: 18,
        number: 18,
        passageId: 3,
        question: "_________ have concluded that the volcanic eruption caused a tidal wave.",
        options: [
          "Scientists who study oceans",
          "Scientists who study atmospheric conditions",
          "Scientists who study ash",
          "Scientists who study animal behavior",
          "Answer not available in article"
        ],
        correctAnswer: "B",
        explanation: "Meteorologists are scientists who study atmospheric conditions, particularly weather. Scientists who study oceans (A) are oceanographers, i.e. marine scientists. Scientists who study ash (C) do not exist as members of a separate discipline. Climate scientists and many others concerned with its effects study volcanic ash. Scientists who study animal behavior (D) are ethologists or animal behaviorists and do not study ash."
      },
      {
        id: 19,
        number: 19,
        passageId: 3,
        question: "Scientists have used _________ water to wash away volcanic ash from the skeletons of victims.",
        options: [
          "bottled",
          "volcanic",
          "purified",
          "sea",
          "fountain"
        ],
        correctAnswer: "C",
        explanation: "Distilled water is purified water. Distilled water is not equivalent to bottled (A), volcanic (B), sea (D), or fountain (E) water."
      }
    ]
  },
  {
    id: 4,
    passageNumber: 4,
    title: "The Spanish Armada",
    questionRange: "Questions 20-24",
    wordCount: 334,
    text: `Conflict had existed between Spain and England since the 1570s. England wanted a share of the wealth that Spain had been taking from the lands it had claimed in the Americas.

Elizabeth I, Queen of England, encouraged her staunch admiral of the navy, Sir Francis Drake, to raid Spanish ships and towns. Though these raids were on a small scale, Drake achieved dramatic success, adding gold and silver to England’s treasury and diminishing Spain’s supremacy.

Religious differences also caused conflict between the two countries. Whereas Spain was Roman Catholic, most of England had become Protestant. King Philip II of Spain wanted to claim the throne and make England a Catholic country again. To satisfy his ambition and also to retaliate against England’s theft of his gold and silver, King Philip began to build his fleet of warships, the Spanish Armada, in January 1586.

Philip intended his fleet to be indestructible. In addition to building new warships, he marshaled 130 sailing vessels of all types and recruited more than 19,000 robust soldiers and 8,000 sailors. Although some of his ships lacked guns and others lacked ammunition, Philip was convinced that his Armada could withstand any battle with England.

The martial Armada set sail from Lisbon, Portugal, on May 9, 1588, but bad weather forced it back to port. The voyage resumed on July 22 after the weather became more stable.

The Spanish fleet met the smaller, faster, and more maneuverable English ships in battle off the coast of Plymouth, England, first on July 31 and again on August 2. The two battles left Spain vulnerable, having lost several ships and with its ammunition depleted. On August 7, while the Armada lay at anchor on the French side of the Strait of Dover, England sent eight burning ships into the midst of the Spanish fleet to set it on fire. Blocked on one side, the Spanish ships could only drift away, their crews in panic and disorder. Before the Armada could regroup, the English attacked again on August 8.

Although the Spaniards made a valiant effort to fight back, the fleet suffered extensive damage. During the eight hours of battle, the Armada drifted perilously close to the rocky coastline. At the moment when it seemed that the Spanish ships would be driven onto the English shore, the wind shifted, and the Armada drifted out into the North Sea. The Spaniards recognized the superiority of the English fleet and returned home, defeated.`,
    questions: [
      {
        id: 20,
        number: 20,
        passageId: 4,
        question: "Sir Francis Drake added wealth to the treasury and diminished Spain’s _________.",
        options: [
          "unlimited power",
          "unrestricted growth",
          "territory",
          "treaties",
          "Answer not available in article"
        ],
        correctAnswer: "A",
        explanation: "Supremacy means unlimited power (A), not unrestricted growth (B). The passage states that Drake diminished Spain’s supremacy, but does not specifically mention diminishing its territory (C). Drake’s raids enriched England and reduced Spain’s power; no mention is made of eliminating any treaties (D)."
      },
      {
        id: 21,
        number: 21,
        passageId: 4,
        question: "King Philip recruited many ______ soldiers and sailors.",
        options: [
          "warlike",
          "strong",
          "accomplished",
          "timid",
          "inexperienced"
        ],
        correctAnswer: "B",
        explanation: "Robust means strong (B). It does not mean warlike (A), accomplished (C) or competent, timid (D) or fearful, or inexperienced (E)."
      },
      {
        id: 22,
        number: 22,
        passageId: 4,
        question: "The ______ Armada set sail on May 9, 1588.",
        options: [
          "complete",
          "warlike",
          "independent",
          "isolated",
          "Answer not available"
        ],
        correctAnswer: "B",
        explanation: "Martial means warlike or war-related (B). It does not mean complete (A), independent (C), or isolated (D)."
      },
      {
        id: 23,
        number: 23,
        passageId: 4,
        question: "The two battles left the Spanish fleet _________.",
        options: [
          "open to change",
          "triumphant",
          "open to attack",
          "defeated",
          "discouraged"
        ],
        correctAnswer: "C",
        explanation: "Vulnerable means open to attack or susceptible to harm. It does not mean open to change (A) or receptive, triumphant (B) or victorious, defeated (D) or beaten-they were vulnerable to attack first and then consequently were defeated-or discouraged (E), i.e. disheartened or dispirited."
      },
      {
        id: 24,
        number: 24,
        passageId: 4,
        question: "The Armada was ______ on one side.",
        options: [
          "closed off",
          "damaged",
          "alone",
          "circled",
          "Answer not available in this article"
        ],
        correctAnswer: "A",
        explanation: "The passage indicates the Armada was blocked on one side. In other words, it was closed off rather than damaged (B) (it was damaged extensively, not on one side); alone (C) or circled (D), neither of which can be done on only one side."
      }
    ]
  },
  {
    id: 5,
    passageNumber: 5,
    title: "The Battle of Marathon",
    questionRange: "Questions 25-29",
    wordCount: 260,
    text: `The victory of the small Greek democracy of Athens over the mighty Persian Empire in 490 B.C. is one of the most famous events in history. Darius, king of the Persian Empire, was furious because Athens had interceded for the other Greek city-states in revolt against Persian domination. In anger the king sent an enormous army to defeat Athens. He thought it would take drastic steps to pacify the rebellious part of the empire.

Persia was ruled by one man. In Athens, however, all citizens helped to rule. Ennobled by this participation, Athenians were prepared to die for their city-state. Perhaps this was the secret of the remarkable victory at Marathon, which freed them from Persian rule. On their way to Marathon, the Persians tried to fool some Greek city-states by claiming to have come in peace. The frightened citizens of Delos refused to believe this. Not wanting to abet the conquest of Greece, they fled from their city and did not return until the Persians had left. They were wise, for the Persians next conquered the city of Eritrea and captured its people.

Tiny Athens stood alone against Persia. The Athenian people went to their sanctuaries. There they prayed for deliverance. They asked their gods to expedite their victory. The Athenians refurbished their weapons and moved to the plain of Marathon, where their little band would meet the Persians. At the last moment, soldiers from Plataea reinforced the Athenian troops.

The Athenian army attacked, and Greek citizens fought bravely. The power of the mighty Persians was offset by the love that the Athenians had for their city. Athenians defeated the Persians in both archery and hand combat. Greek soldiers seized Persian ships and burned them, and the Persians fled in terror. Herodotus, a famous historian, reports that 6,400 Persians died, compared to only 192 Athenians.`,
    questions: [
      {
        id: 25,
        number: 25,
        passageId: 5,
        question: "Athens had _________ the other Greek city-states against the Persians.",
        options: [
          "refused help to",
          "intervened on behalf of",
          "wanted to fight",
          "given orders for all to fight",
          "defeated"
        ],
        correctAnswer: "B",
        explanation: "“Interceded for” means intervened on behalf of, not refused help to (A), wanted to fight (C), given orders for all to fight (D), or defeated (E)."
      },
      {
        id: 26,
        number: 26,
        passageId: 5,
        question: "Darius took drastic steps to ________ the rebellious Athenians.",
        options: [
          "weaken",
          "destroy",
          "subdue",
          "irritate",
          "Answer not available"
        ],
        correctAnswer: "C",
        explanation: "In this passage, pacify means to subdue, or to bring under control by force of arms. It does not mean to make weaker (A), to destroy (B), or to irritate (D)."
      },
      {
        id: 27,
        number: 27,
        passageId: 5,
        question: "Their participation _________ to the Athenians.",
        options: [
          "gave comfort",
          "gave honor",
          "gave strength",
          "gave fear",
          "gave hope"
        ],
        correctAnswer: "B",
        explanation: "Ennobled means gave honor to or made noble. It does not mean gave comfort (A) or solace, gave strength (C), i.e. fortified or reinforced, gave fear (D) or frightened, or gave hope (E) or encouraged."
      },
      {
        id: 28,
        number: 28,
        passageId: 5,
        question: "The people of Delos did not want to ______ the conquest of Greece.",
        options: [
          "end",
          "encourage",
          "think about",
          "daydream about",
          "Answer not available"
        ],
        correctAnswer: "B",
        explanation: "To abet means to enable, support, or encourage, usually in crime or doing something wrong. It does not mean to end (A), think about (C), or daydream about (D) something."
      },
      {
        id: 29,
        number: 29,
        passageId: 5,
        question: "The Athenians were _________ by some soldiers who arrived from Plataea.",
        options: [
          "welcomed",
          "strengthened",
          "held",
          "captured",
          "Answer not available"
        ],
        correctAnswer: "B",
        explanation: "Reinforced means strengthened, not welcomed (A), held (C), or captured (D)."
      }
    ]
  },
  {
    id: 6,
    passageNumber: 6,
    title: "What Started the Trojan War?",
    questionRange: "Questions 30-32",
    wordCount: 247,
    text: `According to Greek myth, the strife between the Trojans and the Greeks started at the wedding of Peleus, King of Thessaly, and Thetis, a sea nymph. All of the gods and goddesses had been invited to the wedding celebration in Troy except Eris, goddess of discord. She had been omitted from the guest list because her presence always embroiled mortals and immortals alike in conflict.

To take revenge on those who had slighted her, Eris decided to cause a skirmish. Into the middle of the banquet hall, she threw a golden apple marked “for the most beautiful.” All of the goddesses began to haggle over who should possess it. The gods and goddesses reached a stalemate when the choice was narrowed to Hera, Athena, and Aphrodite. Someone was needed to settle the controversy by picking a winner. The job eventually fell to Paris, son of King Priam of Troy, who was said to be a good judge of beauty. Paris did not have an easy job. Each goddess, eager to win the golden apple, tried aggressively to bribe him.

“I’ll grant you vast kingdoms to rule,” promised Hera. “Vast kingdoms are nothing in comparison with my gift,” contradicted Athena. “Choose me and I’ll see that you win victory and fame in war.” Aphrodite outdid her adversaries, however. She won the golden apple by offering Helen, daughter of Zeus and the most beautiful mortal in the land, to Paris. Paris, anxious to claim Helen, set off for Sparta in Greece.

Although Paris learned that Helen was married, he nevertheless accepted the hospitality of her husband, King Menelaus of Sparta. Therefore, Menelaus was outraged for a number of reasons when Paris departed, taking Helen and much of the king’s wealth back to Troy. Menelaus collected his loyal forces and set sail for Troy to begin the war to reclaim Helen.`,
    questions: [
      {
        id: 30,
        number: 30,
        passageId: 6,
        question: "Eris was known for _________ both mortals and immortals.",
        options: [
          "embroiling in conflict",
          "strengthening",
          "comforting",
          "ignoring",
          "Answer not available"
        ],
        correctAnswer: "A",
        explanation: "The passage says that Eris’s presence “always embroiled mortals and immortals alike in conflict.” To embroil people in conflict is to involve them in conflict. She was not strengthening (B), comforting (C), or ignoring (D) them."
      },
      {
        id: 31,
        number: 31,
        passageId: 6,
        question: "Each goddess tried ______ to bribe Paris.",
        options: [
          "boldly",
          "effectively",
          "secretly",
          "carefully",
          "Answer not available"
        ],
        correctAnswer: "A",
        explanation: "Aggressively means boldly. It does not mean effectively (B) or successfully, secretly (C), or carefully (D)."
      },
      {
        id: 32,
        number: 32,
        passageId: 6,
        question: "Athena _________ Hera, promising Paris victory and fame in war.",
        options: [
          "disregarded the statement of",
          "defeated",
          "agreed with",
          "restated the statement of",
          "questioned the statement of"
        ],
        correctAnswer: "A",
        explanation: "Contradicted means Athena disregarded Hera’s statement and disputed or countered it. It does not mean she defeated (B) her statement, agreed with (C) it, restated (D) it, or questioned (E) it."
      }
    ]
  },
  {
    id: 7,
    passageNumber: 7,
    title: "The Identity of Anastasia",
    questionRange: "Questions 33-37",
    wordCount: 298,
    text: `One of the most intriguing stories of the Russian Revolution concerns the identity of Anastasia, the youngest daughter of Czar Nicholas II. During his reign over Russia, the czar had planned to revoke many of the harsh laws established by previous czars. Some workers and peasants, however, clamored for more rapid social reform. In 1918, a group of these people known as Bolsheviks overthrew the government. On July 17 or 18, they murdered the czar and what was thought to be his entire family.

Although witnesses vouched that all the members of the czar’s family had been executed, there were rumors suggesting that Anastasia had survived. Over the years, a number of women claimed to be Grand Duchess Anastasia. Perhaps the most famous claimant was Anastasia Tschaikovsky, who was also known as Anna Anderson.

In 1920, 18 months after the czar’s execution, this terrified young woman was rescued from drowning in a Berlin river. She spent two years in a hospital, where she attempted to reclaim her health and shattered mind. The doctors and nurses thought that she resembled Anastasia and questioned her about her background. She disclaimed any connection with the czar’s family. Eight years later, however, she claimed that she was Anastasia. She said that she had been rescued by two Russian soldiers after the czar and the rest of her family had been killed. Two brothers named Tschaikovsky had carried her into Romania. She had married one of the brothers, who had taken her to Berlin and left her there, penniless and without a vocation. Unable to invoke the aid of her mother’s family in Germany, she had tried to drown herself.

During the next few years, scores of the czar’s relatives, ex-servants, and acquaintances interviewed her. Many of these people said that her looks and mannerisms were evocative of the Anastasia that they had known. Her grandmother and other relatives denied that she was the real Anastasia, however.

Tired of being accused of fraud, Anastasia immigrated to the United States in 1928 and took the name Anna Anderson. She still wished to prove that she was Anastasia, though, and returned to Germany in 1933 to bring suit against her mother’s family. There she declaimed to the court, asserting that she was indeed Anastasia and deserved her inheritance.

In 1957, the court decided that it could neither confirm nor deny Anastasia’s identity. Although it will probably never be known whether this woman was the Grand Duchess Anastasia, her search to establish her identity has been the subject of numerous books, plays, and movies.`,
    questions: [
      {
        id: 33,
        number: 33,
        passageId: 7,
        question: "Some Russian peasants and workers ______ for social reform.",
        options: [
          "longed",
          "cried out",
          "begged",
          "hoped",
          "thought much"
        ],
        correctAnswer: "B",
        explanation: "To clamor for means to cry out for something. It does not mean to long for (A) it, beg (C) for it, hope (D) for it, or think much (E) “for,” of, or about it."
      },
      {
        id: 34,
        number: 34,
        passageId: 7,
        question: "Witnesses ______ that all members of the czar’s family had been executed.",
        options: [
          "gave assurance",
          "thought",
          "hoped",
          "convinced some",
          "Answer not available"
        ],
        correctAnswer: "A",
        explanation: "To vouch means to give assurance. It does not mean to think (B), hope (C), or convince some (D)."
      },
      {
        id: 35,
        number: 35,
        passageId: 7,
        question: "Tschaikovsky initially ______ any connection with the czar’s family.",
        options: [
          "denied",
          "stopped",
          "noted",
          "justified",
          "Answer not available"
        ],
        correctAnswer: "A",
        explanation: "Disclaimed means denied, i.e. refused or declared untrue. It does not mean stopped (B), noted (C), or justified (D), i.e. substantiated or confirmed, the opposite of denied."
      },
      {
        id: 36,
        number: 36,
        passageId: 7,
        question: "She was unable to ______ the aid of her relatives.",
        options: [
          "locate",
          "speak about",
          "call upon",
          "identify",
          "know"
        ],
        correctAnswer: "C",
        explanation: "She was unable to invoke, i.e. to call upon, the aid of relatives. To invoke does not mean to locate (A) or find; to speak about (B) or discuss; to identify (D), i.e. recognize; or to know (E)."
      },
      {
        id: 37,
        number: 37,
        passageId: 7,
        question: "In court she _________, maintaining that she was Anastasia and deserved her inheritance.",
        options: [
          "spoke forcefully",
          "speak about",
          "gave testimony",
          "gave evidence",
          "Answer not available"
        ],
        correctAnswer: "A",
        explanation: "Declaimed means “spoke forcefully.” It does not mean to speak about (B), to give testimony (C), or to give evidence (D)."
      }
    ]
  },
  {
    id: 8,
    passageNumber: 8,
    title: "The Fall of French Royalty",
    questionRange: "Questions 38-39",
    wordCount: 226,
    text: `King Louis XVI and Queen Marie Antoinette ruled France from 1774 to 1789, a time when the country was fighting bankruptcy. The royal couple did not let France’s insecure financial situation limit their immoderate spending, however. Even though the minister of finance repeatedly warned the king and queen against wasting money, they continued to spend great fortunes on their personal pleasure. This lavish spending greatly enraged the people of France. They felt that the royal couple bought its luxurious lifestyle at the poor people’s expense.

Marie Antoinette, the beautiful but exceedingly impractical queen, seemed uncaring about her subjects’ misery. While French citizens begged for lower taxes, the queen embellished her palace with extravagant works of art. She also surrounded herself with artists, writers, and musicians, who encouraged the queen to spend money even more profusely.

While the queen’s favorites glutted themselves on huge feasts at the royal table, many people in France were starving. The French government taxed the citizens outrageously. These high taxes paid for the entertainments the queen and her court so enjoyed. When the minister of finance tried to stop these royal spendthrifts, the queen replaced him. The intense hatred that the people felt for Louis XVI and Marie Antoinette kept building until it led to the French Revolution. During this time of struggle and violence (1789-1799), thousands of aristocrats, as well as the king and queen themselves, lost their lives at the guillotine. Perhaps if Louis XVI and Marie Antoinette had reined in their extravagant spending, the events that rocked France would not have occurred.`,
    questions: [
      {
        id: 38,
        number: 38,
        passageId: 8,
        question: "The people surrounding the queen encouraged her to spend money ______.",
        options: [
          "wisely",
          "abundantly",
          "carefully",
          "foolishly",
          "joyfully"
        ],
        correctAnswer: "B",
        explanation: "Profusely means abundantly, copiously, or excessively. It does not mean wisely (A) or carefully (C), which are both opposite in meaning to the excessive connotation of profuse spending. Foolishly (D) can be associated with spending profusely, but does not have the same meaning. Profusely does not mean joyfully (E)."
      },
      {
        id: 39,
        number: 39,
        passageId: 8,
        question: "The minister of finance tried to curb these royal ______.",
        options: [
          "aristocrats",
          "money wasters",
          "enemies",
          "individuals",
          "spenders"
        ],
        correctAnswer: "B",
        explanation: "Spendthrifts means money wasters. It does not mean aristocrats (A), i.e. nobles or privileged people. It does not mean enemies (C) or adversaries. It does not mean individuals (D) or persons. “Spenders” (E) denotes people who spend, but does not convey the sense of wasteful spending or squandering in the same way that “spendthrifts” does."
      }
    ]
  },
  {
    id: 9,
    passageNumber: 9,
    title: "The Invention of the Airplane",
    questionRange: "Questions 40-45",
    wordCount: 317,
    text: `Many great inventions are initially greeted with ridicule and disbelief. The invention of the airplane was no exception. Although many people who heard about the first powered flight on December 17, 1903 were excited and impressed, others reacted with peals of laughter. The idea of flying an aircraft was repulsive to some people. Such people called Wilbur and Orville Wright, the inventors of the first flying machine, impulsive fools. Negative reactions, however, did not stop the Wrights. Impelled by their desire to succeed, they continued their experiments in aviation.

Orville and Wilbur Wright had always had a compelling interest in aeronautics and mechanics. As young boys they earned money by making and selling kites and mechanical toys. Later, they designed a newspaper-folding machine, built a printing press, and operated a bicycle-repair shop. In 1896, when they read about the death of Otto Lilienthal, the brothers’ interest in flight grew into a compulsion.

Lilienthal, a pioneer in hang-gliding, had controlled his gliders by shifting his body in the desired direction. This idea was repellent to the Wright brothers, however, and they searched for more efficient methods to control the balance of airborne vehicles. In 1900 and 1901, the Wrights tested numerous gliders and developed control techniques. The brothers’ inability to obtain enough lift power for the gliders almost led them to abandon their efforts.

After further study, the Wright brothers concluded that the published tables of air pressure on curved surfaces must be wrong. They set up a wind tunnel and began a series of experiments with model wings. Because of their efforts, the old tables were repealed in time and replaced by the first reliable figures for air pressure on curved surfaces. This work, in turn, made it possible for the brothers to design a machine that would fly. In 1903 the Wrights built their first airplane, which cost less than $1,000. They even designed and built their own source of propulsion-a lightweight gasoline engine. When they started the engine on December 17, the airplane pulsated wildly before taking off. The plane managed to stay aloft for 12 seconds, however, and it flew 120 feet.

By 1905, the Wrights had perfected the first airplane that could turn, circle, and remain airborne for half an hour at a time. Others had flown in balloons and hang gliders, but the Wright brothers were the first to build a full-size machine that could fly under its own power. As the contributors of one of the most outstanding engineering achievements in history, the Wright brothers are accurately called the fathers of aviation.`,
    questions: [
      {
        id: 40,
        number: 40,
        passageId: 9,
        question: "The idea of flying an aircraft was ______ to some people.",
        options: [
          "boring",
          "distasteful",
          "exciting",
          "needless",
          "Answer not available"
        ],
        correctAnswer: "B",
        explanation: "Repulsive means distasteful. It does not mean boring (A), exciting (C), or needless (D)."
      },
      {
        id: 41,
        number: 41,
        passageId: 9,
        question: "People thought that the Wright brothers had ______.",
        options: [
          "acted without thinking",
          "been negatively influenced",
          "been too cautious",
          "been mistaken",
          "acted in a negative way"
        ],
        correctAnswer: "A",
        explanation: "Impulsive means acting on impulse, i.e. acting without thinking. People thinking the Wrights “impulsive fools” does not mean they thought the Wrights had been negatively influenced (B), too cautious (C), mistaken (D), or had acted in a negative way (E)."
      },
      {
        id: 42,
        number: 42,
        passageId: 9,
        question: "The Wrights’ interest in flight grew into a ______.",
        options: [
          "financial empire",
          "plan",
          "need to act",
          "foolish thought",
          "Answer not available"
        ],
        correctAnswer: "C",
        explanation: "A compulsion is a strong, irresistible need to act. It is not a financial empire (A), a simple plan (B), or a foolish thought (D). “Need to act” best captures the idea that their interest became something they felt driven to pursue."
      },
      {
        id: 43,
        number: 43,
        passageId: 9,
        question: "Lilienthal’s idea about controlling airborne vehicles was _________ the Wrights.",
        options: [
          "proven wrong by",
          "opposite to the ideas of",
          "disliked by",
          "accepted by",
          "improved by"
        ],
        correctAnswer: "C",
        explanation: "Repellent means offensive or hateful; in other words, Lilienthal’s idea was disliked by the Wrights. It does not mean his idea was opposite to the idea of (B) the Wrights. It means the opposite of its being accepted by (D) the Wrights. They found his idea unpleasant rather than improving (E) on it."
      },
      {
        id: 44,
        number: 44,
        passageId: 9,
        question: "The old tables were _________ and replaced by the first reliable figures for air pressure on curved surfaces.",
        options: [
          "destroyed",
          "invalidated",
          "multiplied",
          "approved",
          "not used"
        ],
        correctAnswer: "B",
        explanation: "Repealed means invalidated, i.e. disproven or overturned. It does not mean destroyed (A); multiplied (C), i.e. increased/approved (D), an antonym; or unused (E)."
      },
      {
        id: 45,
        number: 45,
        passageId: 9,
        question: "The Wrights designed and built their own source of _________.",
        options: [
          "force for moving forward",
          "force for turning around",
          "turning",
          "force for going backward",
          "None of the above"
        ],
        correctAnswer: "A",
        explanation: "Propulsion is force for propelling or moving forward. It does not mean force for turning around (B), turning (C) (oscillation perhaps), or force for going backward (D) (like repulsion)."
      }
    ]
  }
];

export const ALL_READING_QUESTIONS: ReadingQuestion[] = READING_QUESTION_BANK_PASSAGES.flatMap(
  (p) => p.questions
);

export const TOTAL_READING_QUESTIONS = ALL_READING_QUESTIONS.length; // 45
