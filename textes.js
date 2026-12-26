// Tous les textes du jeu. Chaque phrase a une clé : la voix enregistrée (voix.js) porte la même clé.
// Changer une phrase ici ne change pas la voix : il faut régénérer voix.js.
const PAYS = [
  { id:'FR', nom:'la France', en:'en France', court:'FRANCE', ami:'Gaston le coq', animal:'coq', region:'Europe',
    lon:2.4, lat:46.6, aLon:3.7, aLat:45.2, mLon:.9, mLat:47.9, arbre:'rond', ton:1.12,
    ind1:"C'est en Europe.", ind2:"C'est un pays qui a presque six côtés, au bord de l'océan Atlantique.",
    faits:["La tour Eiffel est à Paris. Paris, c'est la capitale de la France.","Vue de haut, la France a presque six côtés. On l'appelle l'Hexagone !","En France, on fabrique des centaines de fromages différents.","Le mont Blanc est la plus haute montagne de France. Il est tout blanc de neige !","Le drapeau de la France est bleu, blanc, rouge.","Pour aller de la France à Singapour, l'avion vole pendant environ treize heures !"] },
  { id:'SG', nom:'Singapour', en:'à Singapour', court:'SINGAPOUR', ami:'Lola la loutre', animal:'loutre', region:'Asie', petit:true,
    lon:105.3, lat:.55, aLon:104.75, aLat:.1, mLon:105.75, mLat:.95, arbre:'supertree', ton:1.14,
    ind1:"C'est en Asie, tout près de l'équateur.", ind2:"C'est une toute petite île, juste en dessous de la Malaisie.",
    faits:["Singapour est un tout petit pays. Ici, on l'a dessiné plus grand, pour bien le voir !","Le Merlion est moitié lion, moitié poisson. C'est le symbole de Singapour.","À Singapour, des familles de loutres vivent au milieu de la ville. Comme moi !","À Singapour, il fait chaud toute l'année.","Il y a de grands arbres en métal, qui s'allument la nuit.","À Singapour, on parle anglais, chinois, malais et tamoul."] },
  { id:'AU', nom:"l'Australie", en:'en Australie', court:'AUSTRALIE', ami:'Joey le kangourou', animal:'kangourou', region:'Océanie',
    lon:134, lat:-25, aLon:131, aLat:-26, mLon:145, mLat:-27, arbre:'rond', ton:1.0,
    ind1:"C'est en Océanie, tout en bas.", ind2:"C'est une terre immense, avec de l'eau tout autour.",
    faits:["Le bébé kangourou grandit dans la poche de sa maman.","L'Opéra de Sydney ressemble à un bateau avec des voiles blanches.","À côté de l'Australie, il y a la plus grande barrière de corail du monde."] },
  { id:'EG', nom:"l'Égypte", en:'en Égypte', court:'ÉGYPTE', ami:'Sami le dromadaire', animal:'dromadaire', region:'Afrique',
    lon:29.8, lat:26.6, aLon:28, aLat:25.2, mLon:30.4, mLat:28.4, arbre:'palmier', ton:0.92,
    ind1:"C'est en Afrique.", ind2:"C'est tout en haut de l'Afrique, à droite. Ce pays a presque la forme d'un carré.",
    faits:["Les pyramides sont les tombeaux des pharaons. Elles ont plus de quatre mille ans !","Un très long fleuve traverse le désert. Il s'appelle le Nil.","Moi, le dromadaire, j'ai une bosse. Le chameau, lui, en a deux !"] },
  { id:'BR', nom:'le Brésil', en:'au Brésil', court:'BRÉSIL', ami:'Paco le toucan', animal:'toucan', region:'Amérique du Sud',
    lon:-53, lat:-10, aLon:-55, aLat:-10, mLon:-44.5, mLat:-19, arbre:'palmier', ton:1.15,
    ind1:"C'est en Amérique du Sud.", ind2:"C'est le plus grand pays d'Amérique du Sud.",
    faits:["Au Brésil, il y a l'Amazonie. C'est la plus grande forêt tropicale du monde.","Mon bec est très grand, mais il est tout léger !","À Rio, une statue géante ouvre les bras au-dessus de la ville."] },
  { id:'CN', nom:'la Chine', en:'en Chine', court:'CHINE', ami:'Bao le panda', animal:'panda', region:'Asie',
    lon:104, lat:35.5, aLon:103, aLat:31, mLon:109, mLat:39, arbre:'bambou', ton:0.95,
    ind1:"C'est en Asie.", ind2:"C'est un très grand pays, juste en dessous de la Mongolie et de la Russie.",
    faits:["Moi, le panda, je mange du bambou presque toute la journée.","La Grande Muraille de Chine est un mur long de milliers de kilomètres.","Les feux d'artifice ont été inventés en Chine."] },
  { id:'US', nom:'les États-Unis', en:'aux États-Unis', court:'ÉTATS-UNIS', ami:'Buck le bison', animal:'bison', region:'Amérique du Nord',
    lon:-99, lat:39.5, aLon:-103, aLat:39, mLon:-78, mLat:41, arbre:'sapin', ton:0.86,
    ind1:"C'est en Amérique du Nord.", ind2:"C'est entre deux océans, juste en dessous du Canada.",
    faits:["Les astronautes qui ont marché sur la Lune sont partis des États-Unis.","La statue de la Liberté est un cadeau de la France.","Le bison est le plus gros animal terrestre d'Amérique."] },
  { id:'IT', nom:"l'Italie", en:'en Italie', court:'ITALIE', ami:'Luigi le loup', animal:'loup', region:'Europe',
    lon:12.6, lat:42.8, aLon:14.6, aLat:41.2, mLon:11.4, mLat:43.8, arbre:'rond', ton:0.94,
    ind1:"C'est en Europe, tout près de la France.", ind2:"C'est un pays qui a la forme d'une botte.",
    faits:["L'Italie a la forme d'une botte. Regarde bien !","La tour de Pise penche, mais elle ne tombe pas.","La pizza vient d'Italie. Miam !"] },
  { id:'JP', nom:'le Japon', en:'au Japon', court:'JAPON', ami:'Yuki le singe des neiges', animal:'macaque', region:'Asie',
    lon:138, lat:37, aLon:140.4, aLat:38.4, mLon:137.2, mLat:35.6, arbre:'cerisier', ton:1.1,
    ind1:"C'est en Asie, tout au bout.", ind2:"Ce sont des îles, à droite de la Chine.",
    faits:["Quand il neige, je prends un bain dans l'eau chaude !","Le mont Fuji est un volcan. C'est la plus haute montagne du Japon.","Le Japon est fait de milliers d'îles."] },
  { id:'KE', nom:'le Kenya', en:'au Kenya', court:'KENYA', ami:'Kito le lion', animal:'lion', region:'Afrique',
    lon:37.8, lat:0.6, aLon:36.6, aLat:-0.6, mLon:38.6, mLat:1.8, arbre:'acacia', ton:0.9,
    ind1:"C'est en Afrique.", ind2:"C'est en Afrique, du côté droit, au milieu, au bord de l'océan Indien.",
    faits:["Au Kenya, il y a la savane, avec des lions, des girafes et des éléphants.","Chez les lions, ce sont surtout les lionnes qui chassent.","Le mont Kenya est si haut qu'il peut neiger au sommet !"] },
  { id:'IN', nom:"l'Inde", en:'en Inde', court:'INDE', ami:'Tara la tigresse', animal:'tigre', region:'Asie',
    lon:79, lat:22, aLon:77.6, aLat:19, mLon:78.6, mLat:26.4, arbre:'palmier', ton:1.05,
    ind1:"C'est en Asie.", ind2:"C'est un pays pointu vers le bas, qui descend dans l'océan Indien.",
    faits:["Chaque tigre a des rayures différentes. Personne n'a les mêmes que moi !","Le Taj Mahal est un immense tombeau de marbre blanc.","L'Inde est le pays où il y a le plus d'habitants au monde."] },
  { id:'CA', nom:'le Canada', en:'au Canada', court:'CANADA', ami:'Basile le castor', animal:'castor', region:'Amérique du Nord',
    lon:-105, lat:59, aLon:-108, aLat:57, mLon:-82, mLat:49, arbre:'sapin', ton:1.06,
    ind1:"C'est en Amérique du Nord.", ind2:"C'est tout en haut, près du pôle Nord, au-dessus des États-Unis.",
    faits:["Moi, le castor, je construis des barrages avec des branches.","Le Canada est le deuxième plus grand pays du monde.","Sur le drapeau du Canada, il y a une feuille d'érable rouge."] },
  { id:'MG', nom:'Madagascar', en:'à Madagascar', court:'MADAGASCAR', ami:'Zaza le lémurien', animal:'lemurien', region:'Afrique',
    lon:46.7, lat:-19, aLon:46.8, aLat:-19.6, mLon:46.2, mLat:-22.4, arbre:'baobab', ton:1.18,
    ind1:"C'est près de l'Afrique.", ind2:"C'est une grande île, à droite de l'Afrique.",
    faits:["Presque tous les lémuriens du monde vivent à Madagascar.","Le baobab garde de l'eau dans son gros tronc.","Madagascar est une île immense, plus grande que la France !"] },
];
// Un œuf éclot quand l'enfant trouve le pays sans aide
const DINOS = {
  US:{ id:'trex', nom:'TYRANNOSAURE', dit:"Regarde, un œuf de dinosaure ! Oh, un tyrannosaure ! On a retrouvé ses os aux États-Unis." },
  EG:{ id:'spino', nom:'SPINOSAURE', dit:"Regarde, un œuf de dinosaure ! Oh, un spinosaure ! On a retrouvé ses os en Égypte. Il aimait manger du poisson." },
  CN:{ id:'long', nom:'MAMENCHISAURE', dit:"Regarde, un œuf de dinosaure ! Oh, un dinosaure au cou immense ! On a retrouvé ses os en Chine." },
};
const PHRASES = {
  intro:"Bonjour ! Oh non, la planète a perdu ses couleurs. Les animaux ont besoin de toi, pilote !",
  retour:"Bonjour ! Les animaux t'attendent. On décolle ?",
  clic:"Clique sur le pays qui brille !",
  tourne:"Tourne la planète, et clique sur le bon pays.",
  depose:"Attrape le pays, et repose-le à sa place.",
  depose_seul:"Regarde bien la planète. Où est sa place ?",
  ballons:"Regarde les trois ballons. Lequel est au bon endroit ?",
  cest:"Ici, c'est", cherche:"Cherche encore !", presque:"Presque ! Essaie encore.",
  regarde:"Regarde, il brille. Clique dessus !",
  bravo1:"Bravo !", bravo2:"Super, c'est ça !", bravo3:"Oui ! Tu as trouvé !", bravo4:"Magnifique !", bravo5:"Atterrissage réussi !",
  seul:"Et tu l'as trouvé sans aide !",
  pose:"Clac ! Il est à sa place.",
  couleurs:"Regarde, le pays retrouve ses couleurs !",
  suite:"Clique sur la flèche pour repartir.",
  dodo:"Le soleil se couche. Bravo pour ce beau voyage, pilote ! On va dormir. À demain !",
  fusee:"Surprise ! Tu as gagné une fusée ! Trois, deux, un, partez !",
  ptero:"Surprise ! Un ptéranodon ! C'est un reptile volant, qui vivait au temps des dinosaures.",
  explorer:"Tu peux te promener ! Clique où tu veux, je te dis comment ça s'appelle.",
  album:"Voici tous les pays que tu as trouvés.",
  inconnu:"Celui-là, tu ne l'as pas encore trouvé.",
  fini:"Incroyable ! Tu as retrouvé tous les pays. La planète est magnifique !",
};

// ---------- English ----------
const EN = {
  pays: {
    FR:{ nom:'France', en:'in France', court:'FRANCE', ami:'Gaston the rooster', region:'Europe', ind1:"It's in Europe.", ind2:"It's a country with almost six sides, next to the Atlantic Ocean.",
      faits:["The Eiffel Tower is in Paris. Paris is the capital of France.","From above, France has almost six sides. People call it the Hexagon!","In France, people make hundreds of different cheeses.","Mont Blanc is the highest mountain in France. It is all white with snow!","The flag of France is blue, white and red.","To go from France to Singapore, the plane flies for about thirteen hours!"] },
    SG:{ nom:'Singapore', en:'in Singapore', court:'SINGAPORE', ami:'Lola the otter', region:'Asia', ind1:"It's in Asia, very close to the equator.", ind2:"It's a tiny island, just below Malaysia.",
      faits:["Singapore is a very small country. Here, we drew it bigger, so you can see it!","The Merlion is half lion, half fish. It is the symbol of Singapore.","In Singapore, families of otters live in the middle of the city. Just like me!","In Singapore, it is hot all year round.","There are tall metal trees that light up at night.","In Singapore, people speak English, Chinese, Malay and Tamil."] },
    AU:{ nom:'Australia', en:'in Australia', court:'AUSTRALIA', ami:'Joey the kangaroo', region:'Oceania', ind1:"It's in Oceania, right at the bottom.", ind2:"It's a huge land, with water all around it.",
      faits:["A baby kangaroo grows inside its mummy's pouch.","The Sydney Opera House looks like a boat with white sails.","Next to Australia is the biggest coral reef in the world."] },
    EG:{ nom:'Egypt', en:'in Egypt', court:'EGYPT', ami:'Sami the camel', region:'Africa', ind1:"It's in Africa.", ind2:"It's at the very top of Africa, on the right. It is almost a square.",
      faits:["The pyramids are the tombs of the pharaohs. They are more than four thousand years old!","A very long river crosses the desert. It is called the Nile.","I have only one hump. Some of my cousins have two!"] },
    BR:{ nom:'Brazil', en:'in Brazil', court:'BRAZIL', ami:'Paco the toucan', region:'South America', ind1:"It's in South America.", ind2:"It's the biggest country in South America.",
      faits:["In Brazil there is the Amazon, the biggest rainforest in the world.","My beak is very big, but it is very light!","In Rio, a giant statue opens its arms above the city."] },
    CN:{ nom:'China', en:'in China', court:'CHINA', ami:'Bao the panda', region:'Asia', ind1:"It's in Asia.", ind2:"It's a very big country, just below Mongolia and Russia.",
      faits:["I am a panda, and I eat bamboo almost all day long.","The Great Wall of China is thousands of kilometres long.","Fireworks were invented in China."] },
    US:{ nom:'the United States', en:'in the United States', court:'UNITED STATES', ami:'Buck the bison', region:'North America', ind1:"It's in North America.", ind2:"It's between two oceans, just below Canada.",
      faits:["The astronauts who walked on the Moon took off from the United States.","The Statue of Liberty was a present from France.","The bison is the biggest land animal in America."] },
    IT:{ nom:'Italy', en:'in Italy', court:'ITALY', ami:'Luigi the wolf', region:'Europe', ind1:"It's in Europe, very close to France.", ind2:"It's a country shaped like a boot.",
      faits:["Italy is shaped like a boot. Look closely!","The Tower of Pisa leans over, but it does not fall.","Pizza comes from Italy. Yummy!"] },
    JP:{ nom:'Japan', en:'in Japan', court:'JAPAN', ami:'Yuki the snow monkey', region:'Asia', ind1:"It's in Asia, right at the edge.", ind2:"It's a group of islands, to the right of China.",
      faits:["When it snows, I take a bath in hot water!","Mount Fuji is a volcano. It is the highest mountain in Japan.","Japan is made of thousands of islands."] },
    KE:{ nom:'Kenya', en:'in Kenya', court:'KENYA', ami:'Kito the lion', region:'Africa', ind1:"It's in Africa.", ind2:"It's on the right of Africa, in the middle, next to the Indian Ocean.",
      faits:["In Kenya there is the savannah, with lions, giraffes and elephants.","In a lion family, it is mostly the lionesses who hunt.","Mount Kenya is so high that it can snow at the top!"] },
    IN:{ nom:'India', en:'in India', court:'INDIA', ami:'Tara the tiger', region:'Asia', ind1:"It's in Asia.", ind2:"It's a country with a point at the bottom, reaching into the Indian Ocean.",
      faits:["Every tiger has different stripes. Nobody has the same ones as me!","The Taj Mahal is a huge tomb made of white marble.","India is the country with the most people in the world."] },
    CA:{ nom:'Canada', en:'in Canada', court:'CANADA', ami:'Basil the beaver', region:'North America', ind1:"It's in North America.", ind2:"It's right at the top, near the North Pole, above the United States.",
      faits:["I am a beaver, and I build dams with branches.","Canada is the second biggest country in the world.","On the flag of Canada there is a red maple leaf."] },
    MG:{ nom:'Madagascar', en:'in Madagascar', court:'MADAGASCAR', ami:'Zaza the lemur', region:'Africa', ind1:"It's near Africa.", ind2:"It's a big island, to the right of Africa.",
      faits:["Almost all the lemurs in the world live in Madagascar.","The baobab tree keeps water inside its big trunk.","Madagascar is a huge island, bigger than France!"] },
  },
  dinos: {
    US:{ nom:'TYRANNOSAURUS', dit:"Look, a dinosaur egg! Oh, a tyrannosaurus! Its bones were found in the United States." },
    EG:{ nom:'SPINOSAURUS', dit:"Look, a dinosaur egg! Oh, a spinosaurus! Its bones were found in Egypt. It liked to eat fish." },
    CN:{ nom:'MAMENCHISAURUS', dit:"Look, a dinosaur egg! Oh, a dinosaur with a giant neck! Its bones were found in China." },
  },
  phrases: {
    intro:"Hello! Oh no, the planet has lost its colours. The animals need you, pilot!",
    retour:"Hello! The animals are waiting for you. Ready for take-off?",
    clic:"Click on the country that is shining!", tourne:"Spin the planet, and click on the right country.",
    depose:"Take the country, and put it back in its place.", depose_seul:"Look at the planet carefully. Where does it go?",
    ballons:"Look at the three balloons. Which one is in the right place?",
    cest:"This is", cherche:"Keep looking!", presque:"Almost! Try again.", regarde:"Look, it is shining. Click on it!",
    bravo1:"Well done!", bravo2:"Great, that's it!", bravo3:"Yes! You found it!", bravo4:"Wonderful!", bravo5:"Perfect landing!",
    seul:"And you found it all by yourself!", pose:"Click! It is back in its place.", couleurs:"Look, the country is getting its colours back!",
    suite:"Click on the arrow to fly again.",
    dodo:"The sun is going down. What a beautiful trip, pilot! Time to sleep. See you tomorrow!",
    fusee:"Surprise! You won a rocket! Three, two, one, lift-off!",
    ptero:"Surprise! A pteranodon! It is a flying reptile that lived at the time of the dinosaurs.",
    explorer:"You can explore! Click anywhere, and I will tell you what it is called.",
    album:"Here are all the countries you found.", inconnu:"You have not found this one yet.",
    fini:"Amazing! You found all the countries. The planet is beautiful!",
  },
};
const maj = s => s[0].toUpperCase() + s.slice(1);
const infoPays = (p, l) => l === 'en' ? { ...p, ...(p.mer ? LIEUX_EN : EN.pays)[p.id] } : p;
const infoDino = (k, l) => l === 'en' ? { ...DINOS[k], ...EN.dinos[k] } : DINOS[k];
function phrases(l) {
  const o = { ...(l === 'en' ? EN.phrases : PHRASES) };
  for (const q of PAYS) {
    const p = infoPays(q, l), s = 'p_' + p.id + '_', us = p.id === 'US';
    if (q.leger) {
      const pl = q.genre === 'p';
      o[s+'appel'] = o[s+'bonjour'] = l === 'en' ? `Where ${pl?'are':'is'} ${p.nom}?` : `Où ${pl?'sont':'est'} ${p.nom} ?`;
      o[s+'puzzle'] = l === 'en' ? `Oh! ${maj(p.nom)} flew away!` : pl ? `Oh ! ${maj(p.nom)} se sont ${q.id==='PH'?'envolées':'envolés'} !` : `Oh ! ${maj(p.nom)} s'est envolé${q.genre==='f'?'e':''} !`;
      o[s+'ind2'] = p.ind2; p.faits.forEach((f, i) => o[s+'fait'+i] = f); continue;
    }
    o[s+'nom'] = maj(p.nom) + (l === 'en' ? '!' : ' !');
    if (l === 'en') {
      o[s+'bonjour'] = `Hello! I am ${p.ami}. I live ${p.en}. Do you know where it is?`;
      o[s+'appel'] = `Hi! It's ${p.ami}. Do you remember? I live ${p.en}. Where is ${p.nom}?`;
      o[s+'puzzle'] = `Oh! ${maj(p.nom)} flew away!`;
      o[s+'arrive'] = `Welcome to ${p.nom}!`;
    } else {
      const fem = ['FR','AU','EG','CN','IT','IN','MG'].includes(p.id);
      o[s+'bonjour'] = `Bonjour ! Moi, c'est ${p.ami}. J'habite ${p.en}. Tu sais où c'est ?`;
      o[s+'appel'] = `Coucou ! C'est ${p.ami}. Tu te souviens ? J'habite ${p.en}. Où ${us?'sont':'est'} ${p.nom} ?`;
      o[s+'puzzle'] = us ? `Oh ! Les États-Unis se sont envolés !` : `Oh ! ${maj(p.nom)} s'est ${fem?'envolée':'envolé'} !`;
      o[s+'arrive'] = `Bienvenue ${p.en} !`;
    }
    o[s+'ind1'] = p.ind1; o[s+'ind2'] = p.ind2;
    p.faits.forEach((f, i) => o[s+'fait'+i] = f);
  }
  for (const q of LIEUX) { const p = infoPays(q, l), s = 'p_' + p.id + '_', froid = q.pole || ['ARC','AUS'].includes(q.id);
    o[s+'nom'] = maj(p.nom) + (l === 'en' ? '!' : ' !'); o[s+'ind1'] = p.ind1; o[s+'ind2'] = p.ind2; p.faits.forEach((f, i) => o[s+'fait'+i] = f);
    o[s+'bonjour'] = l === 'en' ? `Hello! I am ${p.ami}. I live ${p.en}. Do you know where it is?` : `Bonjour ! Moi, c'est ${p.ami}. Je vis ${p.en}. Tu sais où c'est ?`;
    o[s+'appel'] = l === 'en' ? `Hi! It's ${p.ami}. Do you remember? Where is ${p.nom}?` : `Coucou ! C'est ${p.ami}. Tu te souviens ? Où est ${p.nom} ?`;
    o[s+'arrive'] = l === 'en' ? `Welcome to ${p.nom}!` : `Bienvenue ${q.pole ? p.nom.replace('le ', 'au ') : p.en} !`;
    o['o_'+q.id] = l === 'en' ? `${froid ? "Ooh, it's so cold" : 'Splash'}! This is ${p.nom}.` : `${froid ? "Oh, qu'il fait froid" : 'Plouf'} ! Ça, c'est ${p.nom}.`; }
  for (const k in DINOS) o['d_'+k] = infoDino(k, l).dit;
  return o;
}
