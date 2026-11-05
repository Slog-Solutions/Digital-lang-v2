const { Client } = require('pg');

const client = new Client({
  host: '127.0.0.1',
  port: 5432,
  user: 'labportal',
  password: 'labpassword',
  database: 'labportal'
});

const tortoiseAndHare = {
  id: "tortoise_and_hare",
  storyNumber: 1,
  title: "The Tortoise and the Hare",
  hindiTitle: "कछुआ और खरगोश",
  icon: "🐢",
  image: "/images/tortoise_and_hare.jpg",
  imageAlt: "The Tortoise and the Hare running a race illustration",
  englishParagraphs: [
    "One day, a hare was laughing at a tortoise because he was very slow. The tortoise felt unhappy but decided to challenge the hare to a race. The hare laughed and accepted the challenge.",
    "When the race began, the hare ran very fast and soon went far ahead. He looked back and saw that the tortoise was still far behind. Feeling confident, the hare decided to rest under a tree and fell asleep.",
    "Meanwhile, the tortoise continued walking slowly but steadily. He did not stop or give up. After some time, the hare woke up and saw that the tortoise was almost at the finish line. The hare ran as fast as he could, but it was too late. The tortoise crossed the finish line first and won the race."
  ],
  englishMoral: "Slow and steady wins the race.",
  hindiParagraphs: [
    "एक दिन, एक खरगोश एक कछुए पर हँस रहा था क्योंकि कछुआ बहुत धीरे चलता था। कछुए को बुरा लगा, लेकिन उसने खरगोश को दौड़ की चुनौती देने का फैसला किया। खरगोश हँसा और उसने चुनौती स्वीकार कर ली।",
    "जब दौड़ शुरू हुई, तो खरगोश बहुत तेज़ दौड़ा और जल्द ही बहुत आगे निकल गया। उसने पीछे मुड़कर देखा और पाया कि कछुआ अभी भी बहुत पीछे था। खुद पर भरोसा होने के कारण, खरगोश ने एक पेड़ के नीचे आराम करने का फैसला किया और सो गया।",
    "इस बीच, कछुआ धीरे-धीरे लेकिन लगातार चलता रहा। वह रुका नहीं और उसने हार नहीं मानी। कुछ समय बाद, खरगोश जागा और उसने देखा कि कछुआ लगभग अंतिम रेखा तक पहुँच चुका था। खरगोश जितनी तेज़ दौड़ सकता था, दौड़ा, लेकिन तब तक बहुत देर हो चुकी थी। कछुए ने सबसे पहले अंतिम रेखा पार की और दौड़ जीत ली।"
  ],
  hindiMoral: "धीमे और लगातार चलने वाला ही दौड़ जीतता है।",
  vocabulary: [
    { word: "Hare", hindi: "खरगोश" },
    { word: "Tortoise", hindi: "कछुआ" },
    { word: "Challenge", hindi: "चुनौती" },
    { word: "Race", hindi: "दौड़" },
    { word: "Accepted", hindi: "स्वीकार किया" },
    { word: "Confident", hindi: "खुद पर भरोसा" },
    { word: "Steadily", hindi: "लगातार" },
    { word: "Give up", hindi: "हार मानना" },
    { word: "Finish line", hindi: "अंतिम रेखा" },
    { word: "Moral", hindi: "सीख / शिक्षा" }
  ],
  quiz: [
    {
      id: "th_q1",
      question: "Why was the hare laughing at the tortoise?",
      options: ["Because he was small", "Because he was very slow", "Because he was green", "Because he was sleeping"],
      correctIndex: 1,
      explanation: "The story states: 'One day, a hare was laughing at a tortoise because he was very slow.'"
    },
    {
      id: "th_q2",
      question: "What did the tortoise decide to do?",
      options: ["Run away into the woods", "Cry and hide", "Challenge the hare to a race", "Go back to sleep"],
      correctIndex: 2,
      explanation: "The tortoise felt unhappy but decided to challenge the hare to a race."
    },
    {
      id: "th_q3",
      question: "What did the hare do when he saw the tortoise far behind?",
      options: ["He stopped running completely", "He decided to rest under a tree and fell asleep", "He waited politely", "He ran back to cheer him on"],
      correctIndex: 1,
      explanation: "Feeling confident, the hare decided to rest under a tree and fell asleep."
    },
    {
      id: "th_q4",
      question: "How did the tortoise walk during the race?",
      options: ["Fast and noisily", "Slowly but steadily without stopping", "In circles", "He jumped over trees"],
      correctIndex: 1,
      explanation: "The tortoise continued walking slowly but steadily. He did not stop or give up."
    },
    {
      id: "th_q5",
      question: "What is the moral of the story?",
      options: ["Fast runners always win", "Slow and steady wins the race", "Never run early in the morning", "Always sleep under oak trees"],
      correctIndex: 1,
      explanation: "The moral of the story is: 'Slow and steady wins the race.'"
    }
  ]
};

const lionAndMouse = {
  id: "lion_and_mouse",
  storyNumber: 2,
  title: "The Lion and the Mouse",
  hindiTitle: "शेर और चूहा",
  icon: "🦁",
  image: "/images/lion_and_mouse.jpg",
  imageAlt: "The Lion and the Mouse illustration",
  englishParagraphs: [
    "One day, a lion was sleeping in the forest. A little mouse was playing nearby and accidentally ran across the lion's nose. The lion woke up angrily and caught the mouse with his huge paw.",
    "The mouse begged for mercy, saying, 'Please forgive me, King of the Jungle! If you spare my life, I might help you someday.' The lion laughed at the idea of a tiny mouse helping a mighty lion, but he let him go.",
    "A few days later, hunters trapped the lion in a strong rope net. The lion roared loudly in despair. Hearing the roar, the little mouse rushed to the spot. Using his sharp teeth, the mouse chewed through the ropes and set the lion free."
  ],
  englishMoral: "Even the smallest friend can be of great help.",
  hindiParagraphs: [
    "एक दिन, एक शेर जंगल में सो रहा था। एक छोटा चूहा पास ही खेल रहा था और गलती से शेर की नाक के ऊपर से दौड़ गया। शेर गुस्से में जाग गया और उसने अपने बड़े पंजे से चूहे को पकड़ लिया।",
    "चूहे ने दया की भीख माँगते हुए कहा, 'कृपया मुझे माफ़ कर दीजिए, जंगल के राजा! अगर आप मेरी जान बख्श देंगे, तो मैं किसी दिन आपकी मदद कर सकता हूँ।' शेर को यह सुनकर हँसी आ गई कि एक नन्हा चूहा इतने बड़े शेर की मदद कैसे करेगा, लेकिन उसने उसे छोड़ दिया।",
    "कुछ दिनों बाद, शिकारियों ने शेर को एक मज़बूत रस्सी के जाल में फँसा लिया। शेर निराशा में ज़ोर से दहाड़ा। दहाड़ सुनकर नन्हा चूहा तुरंत वहाँ पहुँचा। अपने तेज़ दाँतों से उसने रस्सियों को कुतर दिया और शेर को आज़ाद कर दिया।"
  ],
  hindiMoral: "छोटे से छोटा दोस्त भी कभी बहुत काम आ सकता है।",
  vocabulary: [
    { word: "Forest", hindi: "जंगल" },
    { word: "Accidentally", hindi: "गलती से" },
    { word: "Paw", hindi: "पंजा" },
    { word: "Begged", hindi: "भीख माँगी / विनती की" },
    { word: "Spare", hindi: "छोड़ देना / बख्श देना" },
    { word: "Trapped", hindi: "फँसा लिया" },
    { word: "Despair", hindi: "निराशा" },
    { word: "Chewed", hindi: "कुतरा" }
  ],
  quiz: [
    {
      id: "lm_q1",
      question: "How did the mouse wake the sleeping lion?",
      options: ["By biting his tail", "By running across the lion's nose", "By shouting loudly", "By dropping a stone"],
      correctIndex: 1,
      explanation: "The mouse was playing nearby and accidentally ran across the lion's nose."
    },
    {
      id: "lm_q2",
      question: "Why did the lion laugh at the mouse?",
      options: ["Because the mouse looked funny", "At the idea of a tiny mouse helping a mighty lion", "Because the mouse was singing", "Because he was dreaming"],
      correctIndex: 1,
      explanation: "The lion laughed at the idea of a tiny mouse helping a mighty lion."
    },
    {
      id: "lm_q3",
      question: "How did the mouse help the lion later?",
      options: ["He brought him food", "He led him out of a cave", "He chewed through the ropes to set the lion free", "He fought the hunters"],
      correctIndex: 2,
      explanation: "Using his sharp teeth, the mouse chewed through the ropes and set the lion free."
    }
  ]
};

const thirstyCrow = {
  id: "thirsty_crow",
  storyNumber: 3,
  title: "The Thirsty Crow",
  hindiTitle: "प्यासा कौआ",
  icon: "🦅",
  englishParagraphs: [
    "On a hot summer day, a thirsty crow flew all around the village searching for water. For a long time, he could not find any. He felt very weak and thought he would die of thirst.",
    "Suddenly, he saw a water pitcher under a tree. He flew down eagerly to drink, but the water level was very low. The pitcher had a narrow neck, and his beak could not reach the water.",
    "The clever crow looked around and saw small pebbles lying on the ground. One by one, he picked up the pebbles with his beak and dropped them into the pitcher. Slowly, the water rose to the top. The crow drank the cool water happily and flew away."
  ],
  englishMoral: "Where there is a will, there is a way.",
  hindiParagraphs: [
    "गर्मियों के एक दिन, एक प्यासा कौआ पानी की तलाश में पूरे गाँव में उड़ता रहा। काफ़ी देर तक उसे कहीं पानी नहीं मिला। वह बहुत कमज़ोर महसूस करने लगा और उसे लगा कि वह प्यास से मर जाएगा।",
    "अचानक, उसने एक पेड़ के नीचे पानी का एक घड़ा देखा। वह उत्सुकता से पानी पीने नीचे उतरा, लेकिन पानी बहुत नीचे था। घड़े का मुँह संकरा था और उसकी चोंच पानी तक नहीं पहुँच पा रही थी।",
    "चतुर कौवे ने आस-पास देखा और उसे ज़मीन पर छोटे-छोटे कंकड़ दिखाई दिए। एक-एक करके उसने अपनी चोंच से कंकड़ उठाए और घड़े में डालने लगा। धीरे-धीरे पानी ऊपर आ गया। कौवे ने खुशी-खुशी ठंडा पानी पिया और उड़ गया।"
  ],
  hindiMoral: "जहाँ चाह, वहाँ राह।",
  vocabulary: [
    { word: "Thirsty", hindi: "प्यासा" },
    { word: "Pitcher", hindi: "घड़ा" },
    { word: "Narrow", hindi: "संकरा" },
    { word: "Beak", hindi: "चोंच" },
    { word: "Pebbles", hindi: "कंकड़" },
    { word: "Clever", hindi: "चतुर" }
  ],
  quiz: [
    {
      id: "tc_q1",
      question: "Why could the crow not drink the water at first?",
      options: ["The water was too hot", "The pitcher had a narrow neck and water was very low", "The water was dirty", "Another bird was drinking"],
      correctIndex: 1,
      explanation: "The pitcher had a narrow neck, and his beak could not reach the low water level."
    },
    {
      id: "tc_q2",
      question: "What clever idea did the crow come up with?",
      options: ["He tipped the pitcher over", "He dropped pebbles into the pitcher one by one", "He called his friends", "He broke the pitcher"],
      correctIndex: 1,
      explanation: "One by one, he picked up pebbles with his beak and dropped them into the pitcher."
    }
  ]
};

const boyCriedWolf = {
  id: "boy_cried_wolf",
  storyNumber: 4,
  title: "The Boy Who Cried Wolf",
  hindiTitle: "झूठा चरवाहा और भेड़िया",
  icon: "🐺",
  englishParagraphs: [
    "A young shepherd boy tended his village's sheep on a hill near a dark forest. To relieve his boredom, he decided to play a trick on the villagers. He ran toward the village shouting, 'Wolf! Wolf! A wolf is attacking the sheep!'",
    "The villagers dropped their work and ran up the hill with sticks to drive the wolf away. When they arrived, they found no wolf, only the boy laughing loudly at them. A few days later, the boy played the same trick again, and once more the villagers were deceived.",
    "One evening, a real wolf emerged from the forest and attacked the flock. Terrified, the boy cried at the top of his voice, 'Wolf! Please help, a real wolf is here!' But the villagers thought he was lying again, and nobody came. The wolf scattered the sheep, and the boy wept in sorrow."
  ],
  englishMoral: "No one believes a liar, even when he tells the truth.",
  hindiParagraphs: [
    "एक युवा चरवाहा घने जंगल के पास एक पहाड़ी पर गाँव की भेड़ें चराता था। अपनी बोरियत दूर करने के लिए, उसने गाँव वालों के साथ एक मज़ाक करने का फैसला किया। वह गाँव की तरफ़ दौड़ते हुए चिल्लाया, 'भेड़िया! भेड़िया! भेड़िया भेड़ों पर हमला कर रहा है!'",
    "गाँव वालों ने अपना काम छोड़ दिया और भेड़िये को भगाने के लिए लाठियाँ लेकर पहाड़ी की ओर दौड़े। जब वे वहाँ पहुँचे, तो उन्हें कोई भेड़िया नहीं मिला, सिर्फ़ लड़का उन पर ज़ोर-ज़ोर से हँस रहा था। कुछ दिनों बाद, लड़के ने वही चाल फिर चली, और एक बार फिर गाँव वाले धोखा खा गए।",
    "एक शाम, जंगल से सचमुच एक भेड़िया निकल आया और उसने भेड़ों के झुंड पर हमला कर दिया। डर के मारे लड़का पूरी आवाज़ में चिल्लाया, 'भेड़िया! कृपया मदद कीजिए, सच में भेड़िया आया है!' लेकिन गाँव वालों ने सोचा कि वह फिर झूठ बोल रहा है, और कोई नहीं आया। भेड़िये ने भेड़ों को तितर-बितर कर दिया, और लड़का दुख में रोने लगा।"
  ],
  hindiMoral: "झूठे व्यक्ति पर कोई विश्वास नहीं करता, चाहे वह सच ही क्यों न बोल रहा हो।",
  vocabulary: [
    { word: "Shepherd", hindi: "चरवाहा" },
    { word: "Boredom", hindi: "बोरियत" },
    { word: "Deceived", hindi: "धोखा खा गए" },
    { word: "Terrified", hindi: "भयभीत / डरा हुआ" },
    { word: "Scattered", hindi: "तितर-बितर कर दिया" }
  ],
  quiz: [
    {
      id: "bw_q1",
      question: "Why did the boy shout 'Wolf!' the first time?",
      options: ["To protect the sheep", "To relieve his boredom by tricking the villagers", "Because he saw a dog", "To practice shouting"],
      correctIndex: 1,
      explanation: "To relieve his boredom, he decided to play a trick on the villagers."
    },
    {
      id: "bw_q2",
      question: "Why did no one come when the real wolf arrived?",
      options: ["They were asleep", "They thought he was lying again", "They didn't hear him", "They had left the village"],
      correctIndex: 1,
      explanation: "The villagers thought he was lying again, and nobody came."
    }
  ]
};

const kingMidas = {
  id: "king_midas",
  storyNumber: 5,
  title: "The Golden Touch of King Midas",
  hindiTitle: "राजा मिडास और स्वर्ण स्पर्श",
  icon: "👑",
  englishParagraphs: [
    "King Midas was a wealthy king who loved gold more than anything else in the world. Although he had vaults filled with golden coins, he always wished for more riches.",
    "One day, a mysterious visitor granted him a wish. Midas wished that everything he touched would turn into pure gold. Overjoyed, he touched a flower, an apple, and a stone—each instantly turned into solid gold. He was thrilled with his newfound power.",
    "However, tragedy struck when he sat down to eat. His bread and wine turned to hard gold the moment his lips touched them. When his beloved daughter ran into his arms to comfort him, she too turned into a lifeless golden statue. Weeping bitterly, Midas begged the gods to take away his golden touch."
  ],
  englishMoral: "Greed will always lead to downfall.",
  hindiParagraphs: [
    "राजा मिडास एक धनी राजा थे जो दुनिया में किसी भी चीज़ से ज़्यादा सोने से प्यार करते थे। हालाँकि उनके खज़ाने सोने के सिक्कों से भरे हुए थे, फिर भी वे हमेशा और अधिक धन की कामना करते थे।",
    "एक दिन, एक रहस्यमयी आगंतुक ने उन्हें एक वरदान दिया। मिडास ने इच्छा जताई कि वे जिस भी चीज़ को छुएँ, वह शुद्ध सोने में बदल जाए। अत्यधिक प्रसन्न होकर उन्होंने एक फूल, एक सेब और एक पत्थर को छुआ—हर चीज़ तुरंत ठोस सोने में बदल गई। वे अपनी नई शक्ति से रोमांचित थे।",
    "हालाँकि, त्रासदी तब हुई जब वे भोजन करने बैठे। जैसे ही उनके होंठों ने छुआ, उनकी रोटी और शराब कड़े सोने में बदल गए। जब उनकी प्यारी बेटी उन्हें सांत्वना देने उनकी बाहों में दौड़ी, तो वह भी एक बेजान सोने की मूर्ति में बदल गई। फूट-फूट कर रोते हुए, मिडास ने देवताओं से अपना स्वर्ण स्पर्श वापस लेने की भीख माँगी।"
  ],
  hindiMoral: "अति लालच हमेशा पतन का कारण बनता है।",
  vocabulary: [
    { word: "Wealthy", hindi: "धनी / अमीर" },
    { word: "Vaults", hindi: "तिजोरियाँ / खज़ाने" },
    { word: "Thrilled", hindi: "रोमांचित" },
    { word: "Tragedy", hindi: "त्रासदी" },
    { word: "Statue", hindi: "मूर्ति" },
    { word: "Greed", hindi: "लालच" }
  ],
  quiz: [
    {
      id: "km_q1",
      question: "What wish did King Midas ask for?",
      options: ["To fly in the sky", "That everything he touched would turn to gold", "To live forever", "To conquer the world"],
      correctIndex: 1,
      explanation: "Midas wished that everything he touched would turn into pure gold."
    },
    {
      id: "km_q2",
      question: "What happened when his daughter hugged him?",
      options: ["She ran away", "She turned into a lifeless golden statue", "She laughed", "She turned into flowers"],
      correctIndex: 1,
      explanation: "She too turned into a lifeless golden statue the moment he touched her."
    }
  ]
};

const allStories = [tortoiseAndHare, lionAndMouse, thirstyCrow, boyCriedWolf, kingMidas];

const dataPayload = {
  PARAGRAPH_READING_STORY: tortoiseAndHare,
  PARAGRAPH_STORIES: allStories
};

async function updateDb() {
  try {
    await client.connect();
    const query = 'UPDATE project_data_catalog SET data_json = $1, updated_at = $2 WHERE key = $3';
    await client.query(query, [JSON.stringify(dataPayload), new Date().toISOString(), 'paragraphReadingData']);
    console.log('Successfully updated paragraphReadingData in PostgreSQL!');
  } catch (err) {
    console.error('Error updating PostgreSQL:', err);
  } finally {
    await client.end();
  }
}

updateDb();

