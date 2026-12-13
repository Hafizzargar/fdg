import { EpisodeId, SceneMeta, SongKey, SongLyricLine } from '../types/game';

export const EPISODE_META: Record<
  EpisodeId,
  { id: EpisodeId; title: string; subtitle: string; sceneCount: number; badge: string }
> = {
  1: {
    id: 1,
    title: 'Bobo & The Magical Rainbow Carrot',
    subtitle: '14 Scenes (~20 Min) · Respect, Mama & Papa Love, Songs & Rescue',
    sceneCount: 14,
    badge: 'Episode 1',
  },
  2: {
    id: 2,
    title: 'Bobo & The Missing Moon',
    subtitle: '6 Scenes · Starry Night, Little Firefly & Mountain Moon',
    sceneCount: 6,
    badge: 'Episode 2',
  },
};

export const SONG_LIBRARY: Record<SongKey, { title: string; lyrics: SongLyricLine[] }> = {
  morning: {
    title: 'Good Morning Mama & Papa Song',
    lyrics: [
      { id: 0, text: 'Good morning, Mama, kind and sweet,', startBeat: 0, endBeat: 8 },
      { id: 1, text: 'Good morning, Papa, joy to meet!', startBeat: 8, endBeat: 16 },
      { id: 2, text: 'Thank you for our home so bright,', startBeat: 16, endBeat: 24 },
      { id: 3, text: 'And loving hugs both day and night!', startBeat: 24, endBeat: 32 },
    ],
  },
  bunnyhop: {
    title: 'Hop & Quack Dance Song',
    lyrics: [
      { id: 0, text: 'Hop, hop, hop goes little Bobo!', startBeat: 0, endBeat: 8 },
      { id: 1, text: 'Doo doo quack goes Ducky too!', startBeat: 8, endBeat: 16 },
      { id: 2, text: 'Spin around and touch the sky,', startBeat: 16, endBeat: 24 },
      { id: 3, text: 'Laughing as the clouds drift by!', startBeat: 24, endBeat: 32 },
    ],
  },
  friends: {
    title: 'Three Best Friends & Honey Song',
    lyrics: [
      { id: 0, text: 'Rabbit, duck, and funny bear,', startBeat: 0, endBeat: 8 },
      { id: 1, text: 'Dancing sweetly everywhere!', startBeat: 8, endBeat: 16 },
      { id: 2, text: 'Ho ho honey, doo doo cheer,', startBeat: 16, endBeat: 24 },
      { id: 3, text: 'Kindness keeps our hearts so near!', startBeat: 24, endBeat: 32 },
    ],
  },
  loveparents: {
    title: "Mama & Papa's Kind Hearts Song",
    lyrics: [
      { id: 0, text: 'When the rain clouds make you blue,', startBeat: 0, endBeat: 8 },
      { id: 1, text: 'Mama and Papa hold you true!', startBeat: 8, endBeat: 16 },
      { id: 2, text: 'Respect and love and hugs so warm,', startBeat: 16, endBeat: 24 },
      { id: 3, text: 'Turn away the rainy storm!', startBeat: 24, endBeat: 32 },
    ],
  },
  bravepapa: {
    title: "Papa's Brave Love Song",
    lyrics: [
      { id: 0, text: 'Through the forest dark and deep,', startBeat: 0, endBeat: 8 },
      { id: 1, text: 'Papa has a promise to keep!', startBeat: 8, endBeat: 16 },
      { id: 2, text: 'Mama waits with hopeful prayer,', startBeat: 16, endBeat: 24 },
      { id: 3, text: 'Love will find them everywhere!', startBeat: 24, endBeat: 32 },
    ],
  },
  finale: {
    title: 'Mama, Papa & Friends Forever Song',
    lyrics: [
      { id: 0, text: 'Friends together, happy and bright,', startBeat: 0, endBeat: 8 },
      { id: 1, text: 'Mama and Papa hug us tight!', startBeat: 8, endBeat: 16 },
      { id: 2, text: 'Respect and love in every play,', startBeat: 16, endBeat: 24 },
      { id: 3, text: 'Family joy makes every day!', startBeat: 24, endBeat: 32 },
    ],
  },
  ep2_moon: {
    title: 'Twinkle Moon Lullaby Song',
    lyrics: [
      { id: 0, text: 'Twinkle, twinkle, shining bright,', startBeat: 0, endBeat: 8 },
      { id: 1, text: 'Moon is smiling in the night.', startBeat: 8, endBeat: 16 },
      { id: 2, text: 'Friends together, hearts so true,', startBeat: 16, endBeat: 24 },
      { id: 3, text: 'I am happy, so are you!', startBeat: 24, endBeat: 32 },
    ],
  },
};

export const EPISODE_1_SCENES: SceneMeta[] = [
  {
    id: 1,
    title: 'Soil Burrow Morning & Washing Face',
    goalHint: 'Wash Bobo’s face in her room, open the light window & door, and wake the Sun with Mama & Papa!',
    songKey: 'morning',
    songTitle: 'Good Morning Mama & Papa Song',
    lines: [
      { speaker: 'Narrator', text: 'Once upon a golden morning, little Bobo woke up in her cozy children’s room inside their warm soil burrow.', emotion: 'happy' },
      { speaker: 'Bobo', text: 'First, let me wash my sleepy face with cool fresh water so I feel bright and clean!', emotion: 'happy' },
      { speaker: 'Mama', text: 'Good morning from Mama and Papa’s room, sweetheart! Did you wash your face cleanly?', emotion: 'loving' },
      { speaker: 'Bobo', text: 'Yes, dear Mama! Good morning, dear Papa! Let me open our glowing window to let the sunlight in!', emotion: 'loving' },
      { speaker: 'Papa', text: 'Well done, little princess! Now open the burrow door politely and step into the meadow with us.', emotion: 'loving' },
      { speaker: 'Bobo', text: 'Mama and Papa, may I please wake up the sleepy sun and sing with you on the soft grass?', emotion: 'curious' },
      { speaker: 'Mama', text: 'Of course, my sweet Bobo! Clean habits and polite words make every morning shine.', emotion: 'happy' },
      { speaker: 'Papa', text: 'Let us step outside together and sing our Good Morning Mama and Papa Song!', emotion: 'singing' },
      { speaker: 'Bobo', text: 'Wake up, sunshine! Look how Mama, Papa, and I sing with joyful hearts!', emotion: 'singing' },
    ],
  },
  {
    id: 2,
    title: 'Asking Permission Behind the Oak Tree',
    goalHint: 'Walk Bobo behind the Big Oak Tree to find the glowing Rainbow Carrot!',
    lines: [
      { speaker: 'Twinkle', text: 'Look over there, Bobo! Something bright is twinkling behind the big old oak tree!', emotion: 'curious' },
      { speaker: 'Bobo', text: 'Oh! Mama, Papa, look! A warm rainbow glow is shining near the tree roots!', emotion: 'curious' },
      { speaker: 'Bobo', text: 'Mama and Papa, may I please hop behind the tree to see what is glowing?', emotion: 'curious' },
      { speaker: 'Mama', text: 'Thank you for asking Mama and Papa first, Bobo! Always stay where we can see you.', emotion: 'loving' },
      { speaker: 'Papa', text: 'Go ahead, brave little bunny! Papa and Mama are watching right beside you.', emotion: 'loving' },
      { speaker: 'Bobo', text: 'Ooh! My heart is beating fast! Look at red, orange, yellow, green, blue, and purple!', emotion: 'excited' },
      { speaker: 'Bobo', text: 'Mama! Papa! Come quick! It is a Magical Rainbow Carrot growing in the moss!', emotion: 'excited' },
      { speaker: 'Mama', text: 'Oh my! What a gentle wonder! Never forget how precious kindness and sharing are with magic.', emotion: 'loving' },
      { speaker: 'Papa', text: 'Pick it up carefully, Bobo, and let us see what miracle it brings!', emotion: 'happy' },
    ],
  },
  {
    id: 3,
    title: 'The Rainbow & Meeting Ducky',
    goalHint: 'Jump with Bobo to lift the Carrot into the Rainbow, then hop over to greet Ducky!',
    lines: [
      { speaker: 'Narrator', text: 'Bobo hopped high with the Rainbow Carrot. Suddenly... WHOOSH! A radiant rainbow arched across the sky!', emotion: 'excited' },
      { speaker: 'Bobo', text: 'Wowww! Mama! Papa! Look up! Our forest sky is wearing a giant rainbow crown!', emotion: 'excited' },
      { speaker: 'Mama', text: 'How breathtaking! Look how bright the colors shine over the treetops!', emotion: 'happy' },
      { speaker: 'Ducky', text: 'Doo doo! Quack! Quack! Good morning, Mama Rabbit and Papa Rabbit! What is that bright light?', emotion: 'curious' },
      { speaker: 'Bobo', text: 'Hi, dear Ducky! Look what I found after asking Mama and Papa nicely — a rainbow carrot!', emotion: 'happy' },
      { speaker: 'Ducky', text: 'Doo doo! Oh my feathers! It is so colorful! Hello, Auntie Mama and Uncle Papa!', emotion: 'loving' },
      { speaker: 'Papa', text: 'Hello, polite little Ducky! You are always welcome to play kindly with Bobo here.', emotion: 'loving' },
      { speaker: 'Ducky', text: 'Doo doo! Thank you, Papa! Let us play together with respect and happy smiles!', emotion: 'excited' },
    ],
  },
  {
    id: 4,
    title: 'The Bunny & Duck Hop Song',
    goalHint: 'Sing, jump, and dance with Bobo and Ducky across the flower meadow!',
    songKey: 'bunnyhop',
    songTitle: 'Hop & Quack Dance Song',
    lines: [
      { speaker: 'Bobo', text: 'Mama and Papa, watch Ducky and me! We made a joyful dance to thank you for your love!', emotion: 'singing' },
      { speaker: 'Ducky', text: 'Doo doo! One hop left, one wing flap right! Singing makes my heart feel light!', emotion: 'singing' },
      { speaker: 'Mama', text: 'Bravo, little ones! Papa, look how sweetly Bobo and Ducky share the meadow together!', emotion: 'loving' },
      { speaker: 'Papa', text: 'Clap along, everyone! When children play without pushing, music fills the whole forest!', emotion: 'singing' },
      { speaker: 'Bobo', text: 'Hop, hop, twirl! Ducky, you are the funniest, best friend in the sunny woods!', emotion: 'excited' },
      { speaker: 'Ducky', text: 'Doo doo! And you are the sweetest bunny heroine, Bobo! Let us keep dancing!', emotion: 'singing' },
      { speaker: 'Narrator', text: 'Even the butterflies twirled in rhythm as Bobo, Ducky, Mama, and Papa sang joyfully.', emotion: 'happy' },
    ],
  },
  {
    id: 5,
    title: 'Funny Bumpy & The Honey Pot',
    goalHint: 'Hop over to meet Bumpy the Bear and tap his golden Honey Pot!',
    lines: [
      { speaker: 'Bumpy', text: 'Ho ho! Good morning, Mama! Good morning, Papa! I heard happy singing across the hill!', emotion: 'happy' },
      { speaker: 'Mama', text: 'Welcome, dear Bumpy! How polite of you to greet Mama and Papa first!', emotion: 'loving' },
      { speaker: 'Bumpy', text: 'Ho ho! My mama always taught me to respect elders and greet friends warmly!', emotion: 'loving' },
      { speaker: 'Bobo', text: 'Hi, Bumpy! Come look at the Magical Rainbow Carrot we discovered behind the oak tree!', emotion: 'excited' },
      { speaker: 'Bumpy', text: 'Ho ho! Ooh! It sparkles like golden honey! Can a rainbow carrot make sweet honey? Hahaha!', emotion: 'curious' },
      { speaker: 'Ducky', text: 'Doo doo! Silly Bumpy! Bears only ever dream about big pots of honey!', emotion: 'happy' },
      { speaker: 'Bumpy', text: 'Ho ho! I brought my favorite honey pot to share with everyone! Tap it for a sweet surprise!', emotion: 'happy' },
      { speaker: 'Papa', text: 'That is the spirit of true friendship, Bumpy — bringing joy to share with others.', emotion: 'loving' },
    ],
  },
  {
    id: 6,
    title: 'Three Best Friends & Family Song',
    goalHint: 'Sing and celebrate with Bobo, Ducky, Bumpy, Mama & Papa!',
    songKey: 'friends',
    songTitle: 'Three Best Friends & Honey Song',
    lines: [
      { speaker: 'Twinkle', text: 'All together now! Let us sing our Three Best Friends and Family Song!', emotion: 'singing' },
      { speaker: 'Bobo', text: 'Sing with us, Mama! Sing with us, Papa! Everyone hold hands in the sunshine!', emotion: 'singing' },
      { speaker: 'Ducky', text: 'Doo doo! Quack-a-doodle-doo! Listen to our happy forest band!', emotion: 'singing' },
      { speaker: 'Bumpy', text: 'Ho ho! Boom-boom goes my happy bear dance! I love my friends and Mama and Papa!', emotion: 'singing' },
      { speaker: 'Mama', text: 'Look at their bright smiles, Papa! Nothing is more precious than respectful, loving children.', emotion: 'loving' },
      { speaker: 'Papa', text: 'Keep singing, little stars! Love and kindness are our greatest treasure.', emotion: 'singing' },
    ],
  },
  {
    id: 7,
    title: 'Stormy Feelings & The Rain Cloud',
    goalHint: 'Oh no! Fighting brought a sad Rain Cloud! Listen to their feelings...',
    lines: [
      { speaker: 'Bumpy', text: 'Ho ho... wait! I held it for only one second! Let me keep the rainbow carrot all day!', emotion: 'angry' },
      { speaker: 'Ducky', text: 'Doo doo! No! I saw it before you did, Bumpy! Give it back to me right now!', emotion: 'angry' },
      { speaker: 'Bobo', text: 'No, it is MY carrot! Stop pulling! Nobody else can touch it!', emotion: 'angry' },
      { speaker: 'Narrator', text: 'Suddenly, harsh shouting hurt everyone’s feelings. A heavy gray rain cloud rolled over the meadow!', emotion: 'sad' },
      { speaker: 'Bobo', text: 'Oh no... cold raindrops are falling! And the carrot’s bright rainbow light went out!', emotion: 'sad' },
      { speaker: 'Ducky', text: 'Doo doo... my wings feel heavy and cold... fighting made my heart hurt...', emotion: 'sad' },
      { speaker: 'Bumpy', text: 'Ho... I do not feel like laughing anymore... I am sorry my loud voice scared us...', emotion: 'sad' },
      { speaker: 'Narrator', text: 'The three friends hung their heads with drooped ears and tears in the chilly rain.', emotion: 'sad' },
    ],
  },
  {
    id: 8,
    title: "Mama & Papa's Love & Feelings Song",
    goalHint: 'Listen to Mama & Papa sing the Kind Hearts Song to heal stormy feelings!',
    songKey: 'loveparents',
    songTitle: "Mama & Papa's Kind Hearts Song",
    lines: [
      { speaker: 'Papa', text: 'Come under Papa’s arms, little ones. Even when you feel angry or sad, Mama and Papa still love you.', emotion: 'loving' },
      { speaker: 'Mama', text: 'Dry your tears, sweethearts. Fighting hurts hearts, but talking gently with respect heals everything.', emotion: 'loving' },
      { speaker: 'Bobo', text: 'Mama... Papa... we forgot to share and we spoke unkindly... we are so sad...', emotion: 'sad' },
      { speaker: 'Papa', text: 'Knowing you made a mistake and caring about your friends’ feelings shows a brave, honest heart.', emotion: 'loving' },
      { speaker: 'Mama', text: 'Let us sing our Kind Hearts Song together. Warm hugs from Mama and Papa melt every storm!', emotion: 'singing' },
      { speaker: 'Bobo', text: 'Thank you for teaching us with patience, Mama and Papa. I love and respect you so much!', emotion: 'loving' },
      { speaker: 'Ducky', text: 'Doo doo... I am sorry, Bumpy and Bobo! Will you forgive me and be best friends again?', emotion: 'loving' },
      { speaker: 'Bumpy', text: 'Ho ho... I am sorry too! Come here for a warm, gentle bear hug!', emotion: 'loving' },
    ],
  },
  {
    id: 9,
    title: 'Sharing Three Golden Pieces',
    goalHint: 'Tap the Carrot 3 times and share a piece with Bobo, Ducky & Bumpy to restore the Rainbow!',
    lines: [
      { speaker: 'Twinkle', text: 'Look at the sky! Because you apologized with love and respected Mama and Papa, the rain is slowing!', emotion: 'happy' },
      { speaker: 'Bobo', text: 'Mama and Papa showed us the real magic! Let us break the carrot into three golden pieces!', emotion: 'excited' },
      { speaker: 'Bobo', text: 'One shining piece for Ducky, one for Bumpy, and one for me!', emotion: 'loving' },
      { speaker: 'Ducky', text: 'Doo doo! Quack! Thank you for sharing, dear Bobo! Sharing feels warm like sunshine!', emotion: 'loving' },
      { speaker: 'Bumpy', text: 'Ho ho! True friendship is sweeter than ten jars of honey!', emotion: 'loving' },
      { speaker: 'Papa', text: 'Look up, children! The dark rain cloud vanished and the rainbow is shining brighter than ever!', emotion: 'excited' },
      { speaker: 'Mama', text: 'Mama and Papa are so proud of our kind, respectful little friends!', emotion: 'loving' },
    ],
  },
  {
    id: 10,
    title: 'The Sneaky Woman Snake',
    goalHint: 'Twilight falls — watch out for the sneaky Woman Snake and comfort Mama!',
    lines: [
      { speaker: 'Narrator', text: 'As the twilight sky turned deep indigo, a jealous Woman Snake crept quietly from behind the cold stones.', emotion: 'worried' },
      { speaker: 'Snake', text: 'Hisss! Everyone talks about love and Mama and Papa! I do not care about kindness! I am taking the children to my cave home!', emotion: 'angry' },
      { speaker: 'Bobo', text: 'Oh no! Mama! Papa! Help us! The Woman Snake is blocking the path!', emotion: 'worried' },
      { speaker: 'Ducky', text: 'Doo doo! Stay close, friends! Papa! Mama! We are scared!', emotion: 'worried' },
      { speaker: 'Bumpy', text: 'Ho... Mama! Papa! She is taking us toward the dark rocks!', emotion: 'worried' },
      { speaker: 'Mama', text: 'Hold onto hope, my precious children! Be brave! Papa and I love you more than anything in the world!', emotion: 'sad' },
      { speaker: 'Narrator', text: 'The Woman Snake slithered off into the night woods, locking the children inside her stony cave.', emotion: 'worried' },
    ],
  },
  {
    id: 11,
    title: "Papa's Brave Love Song",
    goalHint: "Sing Papa's Brave Promise Song with Mama before heading into the night woods!",
    songKey: 'bravepapa',
    songTitle: "Papa's Brave Love Song",
    lines: [
      { speaker: 'Mama', text: 'Oh, dear Papa, my heart is aching for our sweet Bobo, Ducky, and Bumpy!', emotion: 'sad' },
      { speaker: 'Papa', text: 'Hold my hand, dear Mama. Dry your tears — a father’s love never stops until his children are safe.', emotion: 'loving' },
      { speaker: 'Mama', text: 'I trust you with all my heart, brave Papa! Go with my love and every forest blessing!', emotion: 'loving' },
      { speaker: 'Papa', text: 'Listen, Bobo! Listen, Ducky and Bumpy! Papa is singing so you know help is on the way!', emotion: 'singing' },
      { speaker: 'Papa', text: 'No shadow, no cliff, no sneaky Woman Snake can stop a loving Papa!', emotion: 'singing' },
      { speaker: 'Narrator', text: 'Strengthened by Mama’s love and respect, Papa marched bravely into the moonlit woods.', emotion: 'happy' },
    ],
  },
  {
    id: 12,
    title: 'Asking the Poor Little Bird',
    goalHint: 'Guide Papa to comfort and politely ask the Poor Bird where the children went!',
    lines: [
      { speaker: 'PoorBird', text: 'Cheep, cheep... oh my... I am trembling under this branch... something scary slithered past...', emotion: 'worried' },
      { speaker: 'Papa', text: 'Peace, gentle little bird. Do not be afraid. I am Bobo’s Papa, searching for my children.', emotion: 'loving' },
      { speaker: 'Mama', text: 'Please, dear little bird, Mama and Papa need your help! Did you see where the children went?', emotion: 'sad' },
      { speaker: 'PoorBird', text: 'Cheep! You speak so kindly and gently! Yes, I saw a sneaky Woman Snake take three little ones to her cave home over there!', emotion: 'curious' },
      { speaker: 'Papa', text: 'Thank you from the bottom of my heart, brave little bird! Kindness always helps kindness!', emotion: 'loving' },
      { speaker: 'PoorBird', text: 'Cheep, cheep! Go save your sweet family, Papa Rabbit! We forest birds cheer for you!', emotion: 'happy' },
    ],
  },
  {
    id: 13,
    title: "Rescue at the Snake's Cave",
    goalHint: 'Tap or jump Papa at the Woman Snake 3 times to free Bobo, Ducky & Bumpy!',
    lines: [
      { speaker: 'Snake', text: 'Hisss! How did you find my secret cave home, Papa Rabbit?! You cannot break my purple bars!', emotion: 'angry' },
      { speaker: 'Papa', text: 'Let our children go, Woman Snake! Respect our family! A father’s courage is stronger than any cage!', emotion: 'excited' },
      { speaker: 'Bobo', text: 'Papa! Papa! You came for us! We knew you and Mama would never leave us behind!', emotion: 'excited' },
      { speaker: 'Ducky', text: 'Doo doo! Look! Papa chased the Woman Snake away! The purple bars are vanishing!', emotion: 'happy' },
      { speaker: 'Bumpy', text: 'Ho ho! Hurray for brave Papa! Thank you for rescuing us with so much love!', emotion: 'loving' },
      { speaker: 'Papa', text: 'Come into my arms, my dear Bobo, Ducky, and Bumpy! Let us run straight home to Mama!', emotion: 'loving' },
    ],
  },
  {
    id: 14,
    title: 'Grand Family & Friends Concert',
    goalHint: 'Dance, hug, and sing the Finale Song with Mama, Papa, Poor Bird & Friends!',
    songKey: 'finale',
    songTitle: 'Mama, Papa & Friends Forever Song',
    lines: [
      { speaker: 'Mama', text: 'My sweet children! Welcome back to Mama’s warm hugs! Oh, thank you, brave Papa!', emotion: 'loving' },
      { speaker: 'Bobo', text: 'I love you, Mama! I love you, Papa! Always listening and respecting you kept love shining in our hearts!', emotion: 'loving' },
      { speaker: 'Papa', text: 'And look who joined our celebration — our kind friend Poor Bird, who helped Papa find you!', emotion: 'happy' },
      { speaker: 'PoorBird', text: 'Cheep, cheep! Being part of a respectful, loving family feels warmer than spring sunshine!', emotion: 'happy' },
      { speaker: 'Ducky', text: 'Doo doo! Quack! Let us sing and dance to celebrate Mama, Papa, and best friends forever!', emotion: 'singing' },
      { speaker: 'Bumpy', text: 'Ho ho! Kindness, respect for Mama and Papa, and joyful songs forever! Hooray!', emotion: 'singing' },
      { speaker: 'Narrator', text: 'Under the shimmering rainbow, Mama, Papa, Bobo, Ducky, Bumpy, Poor Bird, and Twinkle danced happily ever after.', emotion: 'singing' },
    ],
  },
];

export const EPISODE_2_SCENES: SceneMeta[] = [
  {
    id: 1,
    title: 'Where Is the Moon?',
    goalHint: 'Look around the starry night forest with Bobo — tap the empty sky where the Moon should be!',
    lines: [
      { speaker: 'Narrator', text: 'One beautiful night, Bobo the little rabbit was getting ready to sleep.', emotion: 'happy' },
      { speaker: 'Bobo', text: 'Good night, little stars! Good night, big moon!', emotion: 'loving' },
      { speaker: 'Bobo', text: 'Huh? Where is the moon? Oh no! The moon is missing!', emotion: 'curious' },
    ],
  },
  {
    id: 2,
    title: 'Calling Her Friends',
    goalHint: 'Hop over to wake Ducky and Bumpy under the starry trees!',
    lines: [
      { speaker: 'Bobo', text: 'Ducky! Bumpy! Wake up!', emotion: 'worried' },
      { speaker: 'Ducky', text: 'Doo doo! Quack! What happened?', emotion: 'curious' },
      { speaker: 'Bumpy', text: 'Ho ho! Is there honey?', emotion: 'curious' },
      { speaker: 'Bobo', text: 'No! The moon has disappeared!', emotion: 'worried' },
      { speaker: 'Ducky', text: 'Doo doo! WHAT? No moon?', emotion: 'worried' },
      { speaker: 'Bumpy', text: 'Ho ho! Let us find it!', emotion: 'excited' },
    ],
  },
  {
    id: 3,
    title: 'Following the Sparkles',
    goalHint: 'Follow the glowing tiny stars on the 3D forest ground toward the mysterious leaf!',
    lines: [
      { speaker: 'Narrator', text: 'The three friends walked through the forest under the twinkling stars.', emotion: 'curious' },
      { speaker: 'Ducky', text: 'Doo doo! Look! Tiny stars on the ground!', emotion: 'excited' },
      { speaker: 'Bobo', text: 'Maybe they know where the moon is!', emotion: 'curious' },
      { speaker: 'Firefly', text: 'Help! Help!', emotion: 'sad' },
    ],
  },
  {
    id: 4,
    title: 'The Little Firefly',
    goalHint: 'Hop to the giant leaf and lift it gently to rescue the little Firefly!',
    lines: [
      { speaker: 'Bobo', text: 'Who is there?', emotion: 'curious' },
      { speaker: 'Firefly', text: 'Please help me! I cannot fly!', emotion: 'sad' },
      { speaker: 'Narrator', text: 'Bumpy gently lifted the leaf and helped the tiny firefly flutter free.', emotion: 'loving' },
      { speaker: 'Firefly', text: 'Thank you, friends! Are you looking for the moon? Look behind the big mountain!', emotion: 'happy' },
    ],
  },
  {
    id: 5,
    title: 'The Big Surprise',
    goalHint: 'Run toward the big 3D Mountain to discover where the Moon is hiding!',
    lines: [
      { speaker: 'Narrator', text: 'The friends ran towards the mountain... and suddenly... WOW!', emotion: 'excited' },
      { speaker: 'Ducky', text: 'Doo doo! The moon is back!', emotion: 'excited' },
      { speaker: 'Bumpy', text: 'Ho ho! Hooray! Now I can sleep!', emotion: 'happy' },
      { speaker: 'Bobo', text: 'Hahaha! The moon was never missing! It was hiding behind the mountain!', emotion: 'happy' },
    ],
  },
  {
    id: 6,
    title: 'Happy Ending',
    goalHint: 'Dance happily under the glowing Moon with Bobo, Ducky, Bumpy & Little Firefly!',
    songKey: 'ep2_moon',
    songTitle: 'Twinkle Moon Lullaby Song',
    lines: [
      { speaker: 'Narrator', text: 'The three friends went home happily under the shining moon.', emotion: 'loving' },
      { speaker: 'Bobo', text: 'Today we helped a little firefly and found the moon!', emotion: 'happy' },
      { speaker: 'Ducky', text: 'Doo doo! Helping others feels wonderful!', emotion: 'singing' },
      { speaker: 'Bumpy', text: 'Ho ho! Now... GOOD NIGHT!', emotion: 'loving' },
      { speaker: 'Narrator', text: 'And they all danced and slept happily under the beautiful moon. THE END!', emotion: 'singing' },
    ],
  },
];

export function getEpisodeScenes(episodeId: EpisodeId): SceneMeta[] {
  return episodeId === 2 ? EPISODE_2_SCENES : EPISODE_1_SCENES;
}

export function getSongLyrics(songKey: SongKey): SongLyricLine[] {
  return SONG_LIBRARY[songKey]?.lyrics ?? SONG_LIBRARY.finale.lyrics;
}

export function getEpisodeSongLyrics(episodeId: EpisodeId): SongLyricLine[] {
  return episodeId === 2 ? SONG_LIBRARY.ep2_moon.lyrics : SONG_LIBRARY.finale.lyrics;
}
