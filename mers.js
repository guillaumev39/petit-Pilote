// Mers, océans et pôles : même forme que les pays qui parlent (voir textes.js), avec un animal sculpté et un rayon en degrés.
const LIEUX = [
  { id:'PAC', forme:'x_baleine', nom:"l'océan Pacifique", en:"dans l'océan Pacifique", court:'OCÉAN PACIFIQUE', ami:'Barnabé la baleine', ton:.86, lon:-150, lat:4, ray:24, ordre:1,
    ind1:"C'est le plus grand océan du monde.", ind2:"C'est entre l'Asie et l'Amérique. Fais tourner la planète : quand tu vois presque seulement du bleu, c'est là !",
    faits:["L'océan Pacifique est plus grand que tous les pays du monde réunis !","La baleine bleue est le plus gros animal du monde.","Au fond de l'océan Pacifique, il y a l'endroit le plus profond de la Terre."] },
  { id:'ATL', forme:'x_dauphin', nom:"l'océan Atlantique", en:"dans l'océan Atlantique", court:'OCÉAN ATLANTIQUE', ami:'Dario le dauphin', ton:1.16, lon:-37, lat:24, ray:17, ordre:2,
    ind1:"C'est l'océan qui touche la France.", ind2:"C'est entre l'Europe et l'Amérique.",
    faits:["Pour aller de la France à l'Amérique, on traverse l'océan Atlantique.","Les dauphins se parlent en sifflant.","Le Titanic était un grand bateau. Il a coulé dans l'océan Atlantique."] },
  { id:'NORD', forme:'x_ours', pole:true, nom:'le pôle Nord', en:'près du pôle Nord', court:'PÔLE NORD', ami:"Ulysse l'ours blanc", ton:.9, lon:20, lat:86.5, ray:7, ordre:3,
    ind1:"C'est tout en haut de la planète.", ind2:"C'est là où tout est blanc, tout en haut. Fais glisser la planète vers le bas pour le voir !",
    faits:["Au pôle Nord, il n'y a pas de terre. C'est de la glace qui flotte sur l'eau !","Sous sa fourrure blanche, l'ours polaire a la peau toute noire.","Au pôle Nord, en été, le soleil ne se couche jamais."] },
  { id:'SUD', forme:'x_empereur', pole:true, nom:'le pôle Sud', en:'près du pôle Sud', court:'PÔLE SUD', ami:'Manon la manchote', ton:1.12, lon:25, lat:-85, ray:14, ordre:4,
    ind1:"C'est tout en bas de la planète.", ind2:"C'est sur une grande terre toute blanche, tout en bas. Fais glisser la planète vers le haut pour le voir !",
    faits:["Le pôle Sud est un des endroits les plus froids du monde.","Le papa manchot garde l'œuf bien au chaud, sur ses pieds.","Le pôle Sud est sur un continent couvert de glace. Il s'appelle l'Antarctique."] },
  { id:'IND', forme:'x_tortue', nom:"l'océan Indien", en:"dans l'océan Indien", court:'OCÉAN INDIEN', ami:'Tina la tortue', ton:1.05, lon:78, lat:-22, ray:16, ordre:5,
    ind1:"C'est un océan tout chaud, à côté de l'Afrique.", ind2:"C'est entre l'Afrique et l'Australie, juste en dessous de l'Inde.",
    faits:["L'océan Indien porte le nom de l'Inde.","La tortue de mer revient pondre ses œufs sur la plage où elle est née.","L'île de Madagascar est dans l'océan Indien."] },
  { id:'MED', forme:'x_poulpe', nom:'la mer Méditerranée', en:'dans la mer Méditerranée', court:'MER MÉDITERRANÉE', ami:'Paulo le poulpe', ton:1.1, lon:18.2, lat:35.4, ray:5.5, taille:.42, ordre:6,
    ind1:"C'est la mer en dessous de la France.", ind2:"C'est entre l'Europe et l'Afrique.",
    faits:["Autour de la mer Méditerranée, il y a la France, l'Italie, l'Égypte, et beaucoup d'autres pays.","Le poulpe a huit bras et trois cœurs !","Pour se cacher, le poulpe change de couleur."] },
  { id:'ARC', forme:'x_narval', nom:"l'océan Arctique", en:"dans l'océan Arctique", court:'OCÉAN ARCTIQUE', ami:'Nono le narval', ton:1.02, lon:2, lat:75.5, ray:6, taille:.6, ordre:7,
    ind1:"C'est l'océan le plus froid.", ind2:"C'est tout en haut, autour du pôle Nord.",
    faits:["L'océan Arctique est le plus petit des océans.","La corne du narval est une dent très, très longue !","En hiver, l'océan Arctique se couvre de glace."] },
  { id:'AUS', forme:'x_orque', nom:"l'océan Austral", en:"dans l'océan Austral", court:'OCÉAN AUSTRAL', ami:"Oscar l'orque", ton:.92, lon:75, lat:-59, ray:6, taille:.7, ordre:8,
    ind1:"C'est un océan très froid, tout en bas.", ind2:"C'est l'océan qui fait le tour du pôle Sud.",
    faits:["L'océan Austral fait le tour du continent blanc, l'Antarctique.","L'orque chasse en famille, avec sa maman et ses frères et sœurs.","Dans l'océan Austral, il y a des glaçons grands comme des villes !"] },
  { id:'CAR', forme:'x_hippocampe', nom:'la mer des Caraïbes', en:'dans la mer des Caraïbes', court:'MER DES CARAÏBES', ami:"Hugo l'hippocampe", ton:1.18, lon:-75, lat:14.8, ray:7, taille:.55, ordre:9,
    ind1:"C'est une mer toute chaude, près de l'Amérique.", ind2:"C'est juste en dessous de Cuba.",
    faits:["Il y a très longtemps, des pirates naviguaient dans la mer des Caraïbes.","Chez les hippocampes, c'est le papa qui porte les bébés.","Dans la mer des Caraïbes, l'eau est chaude toute l'année."] },
  { id:'ROU', forme:'x_clown', nom:'la mer Rouge', en:'dans la mer Rouge', court:'MER ROUGE', ami:'Nina le poisson-clown', ton:1.2, lon:38.2, lat:20.3, ray:2.6, taille:.27, ordre:10,
    ind1:"C'est une mer longue et fine.", ind2:"C'est entre l'Égypte et l'Arabie saoudite.",
    faits:["La mer Rouge n'est pas rouge. Elle est bleue !","Le poisson-clown habite dans une anémone, qui le protège.","Dans la mer Rouge, il y a des coraux de toutes les couleurs."] },
  { id:'NRD', forme:'x_phoque', nom:'la mer du Nord', en:'dans la mer du Nord', court:'MER DU NORD', ami:'Félix le phoque', ton:.98, lon:3.2, lat:56, ray:3, taille:.33, ordre:11,
    ind1:"C'est une mer d'Europe.", ind2:"C'est entre le Royaume-Uni et la Norvège.",
    faits:["Dans la mer du Nord, il y a de grandes éoliennes, qui font de l'électricité avec le vent.","Le phoque peut dormir dans l'eau, avec juste le nez dehors.","La mer du Nord touche le Royaume-Uni, la Norvège, l'Allemagne, et même un petit bout de la France."] },
  { id:'NOI', forme:'x_meduse', nom:'la mer Noire', en:'dans la mer Noire', court:'MER NOIRE', ami:'Momo la méduse', ton:1.14, lon:34.3, lat:43.3, ray:3, taille:.3, ordre:12,
    ind1:"C'est une mer entourée de terre.", ind2:"C'est juste au-dessus de la Turquie.",
    faits:["La mer Noire est presque fermée. On y entre par un petit passage, en Turquie.","Une méduse n'a pas de cerveau, et pas de cœur.","La méduse est faite presque seulement d'eau."] },
  { id:'CHI', forme:'x_raie', nom:'la mer de Chine', en:'dans la mer de Chine', court:'MER DE CHINE', ami:'Mila la raie', ton:1.08, lon:114.6, lat:12.6, ray:5, taille:.48, ordre:13,
    ind1:"C'est une mer d'Asie.", ind2:"C'est entre le Vietnam et les Philippines, au-dessus de Singapour.",
    faits:["Beaucoup de bateaux passent par la mer de Chine pour aller à Singapour.","La raie manta nage comme si elle volait !","Dans la mer de Chine, il y a des centaines de petites îles."] },
];
for (const L of LIEUX) Object.assign(L, { mer:true, aLon:L.lon, aLat:L.lat, mLon:L.lon, mLat:L.lat, taille:L.taille||.85 });
const LIEUX_EN = {
  PAC:{ nom:'the Pacific Ocean', en:'in the Pacific Ocean', court:'PACIFIC OCEAN', ami:'Barney the whale', ind1:"It's the biggest ocean in the world.", ind2:"It's between Asia and America. Spin the planet: when you see almost only blue, that's it!", faits:["The Pacific Ocean is bigger than all the countries in the world put together!","The blue whale is the biggest animal in the world.","The deepest place on Earth is at the bottom of the Pacific Ocean."] },
  ATL:{ nom:'the Atlantic Ocean', en:'in the Atlantic Ocean', court:'ATLANTIC OCEAN', ami:'Dario the dolphin', ind1:"It's the ocean that touches France.", ind2:"It's between Europe and America.", faits:["To go from France to America, you cross the Atlantic Ocean.","Dolphins talk to each other by whistling.","The Titanic was a big ship. It sank in the Atlantic Ocean."] },
  NORD:{ nom:'the North Pole', en:'near the North Pole', court:'NORTH POLE', ami:'Ulysses the polar bear', ind1:"It's at the very top of the planet.", ind2:"It's where everything is white, at the very top. Slide the planet down to see it!", faits:["There is no land at the North Pole. It's ice floating on the water!","Under its white fur, a polar bear has black skin.","At the North Pole, in summer, the sun never sets."] },
  SUD:{ nom:'the South Pole', en:'near the South Pole', court:'SOUTH POLE', ami:'Manon the penguin', ind1:"It's at the very bottom of the planet.", ind2:"It's on a big white land, at the very bottom. Slide the planet up to see it!", faits:["The South Pole is one of the coldest places in the world.","The daddy penguin keeps the egg warm on his feet.","The South Pole is on a continent covered in ice. It is called Antarctica."] },
  IND:{ nom:'the Indian Ocean', en:'in the Indian Ocean', court:'INDIAN OCEAN', ami:'Tina the turtle', ind1:"It's a warm ocean, next to Africa.", ind2:"It's between Africa and Australia, just below India.", faits:["The Indian Ocean is named after India.","Sea turtles go back to lay their eggs on the beach where they were born.","The island of Madagascar is in the Indian Ocean."] },
  MED:{ nom:'the Mediterranean Sea', en:'in the Mediterranean Sea', court:'MEDITERRANEAN SEA', ami:'Paulo the octopus', ind1:"It's the sea below France.", ind2:"It's between Europe and Africa.", faits:["Around the Mediterranean Sea there are France, Italy, Egypt, and many other countries.","An octopus has eight arms and three hearts!","To hide, an octopus changes colour."] },
  ARC:{ nom:'the Arctic Ocean', en:'in the Arctic Ocean', court:'ARCTIC OCEAN', ami:'Nono the narwhal', ind1:"It's the coldest ocean.", ind2:"It's at the very top, around the North Pole.", faits:["The Arctic Ocean is the smallest ocean.","The narwhal's horn is a very, very long tooth!","In winter, the Arctic Ocean gets covered in ice."] },
  AUS:{ nom:'the Southern Ocean', en:'in the Southern Ocean', court:'SOUTHERN OCEAN', ami:'Oscar the orca', ind1:"It's a very cold ocean, at the bottom.", ind2:"It's the ocean that goes all around the South Pole.", faits:["The Southern Ocean goes all around the white continent, Antarctica.","Orcas hunt with their family.","In the Southern Ocean there are blocks of ice as big as cities!"] },
  CAR:{ nom:'the Caribbean Sea', en:'in the Caribbean Sea', court:'CARIBBEAN SEA', ami:'Hugo the seahorse', ind1:"It's a warm sea, near America.", ind2:"It's just below Cuba.", faits:["A long time ago, pirates sailed in the Caribbean Sea.","With seahorses, it's the daddy who carries the babies.","In the Caribbean Sea, the water is warm all year round."] },
  ROU:{ nom:'the Red Sea', en:'in the Red Sea', court:'RED SEA', ami:'Nina the clownfish', ind1:"It's a long, thin sea.", ind2:"It's between Egypt and Saudi Arabia.", faits:["The Red Sea is not red. It is blue!","A clownfish lives in a sea anemone, which protects it.","In the Red Sea there are corals of every colour."] },
  NRD:{ nom:'the North Sea', en:'in the North Sea', court:'NORTH SEA', ami:'Felix the seal', ind1:"It's a sea in Europe.", ind2:"It's between the United Kingdom and Norway.", faits:["In the North Sea there are big wind turbines, which make electricity from the wind.","A seal can sleep in the water, with just its nose out.","The North Sea touches the United Kingdom, Norway, Germany, and even a little bit of France."] },
  NOI:{ nom:'the Black Sea', en:'in the Black Sea', court:'BLACK SEA', ami:'Momo the jellyfish', ind1:"It's a sea with land all around it.", ind2:"It's just above Turkey.", faits:["The Black Sea is almost closed. You get in through a small passage, in Turkey.","A jellyfish has no brain and no heart.","A jellyfish is made almost only of water."] },
  CHI:{ nom:'the China Sea', en:'in the China Sea', court:'CHINA SEA', ami:'Mila the manta ray', ind1:"It's a sea in Asia.", ind2:"It's between Vietnam and the Philippines, above Singapore.", faits:["Many ships cross the China Sea to go to Singapore.","A manta ray swims as if it were flying!","In the China Sea there are hundreds of small islands."] },
};
// Où est-on sur l'eau ? Renvoie le lieu le plus précis (null : mer sans mission, comme la Caspienne)
const lieuA = (lo, la) => {
  if (la > 83) return 'NORD'; if (la < -78) return 'SUD'; if (la > 66) return 'ARC'; if (la < -56) return 'AUS';
  if (lo>26.5 && lo<42 && la>40.7 && la<47.6) return 'NOI'; if (lo>-5.5 && lo<36.5 && la>30 && la<46) return lo<0 && la>41.5 ? 'ATL' : 'MED'; if (lo>32 && lo<43.6 && la>12.4 && la<30) return 'ROU';
  if (lo>-4 && lo<9.5 && la>51 && la<61) return 'NRD'; if (lo>10 && lo<62 && la>36) return null; if (lo>-88.5 && lo<-60.5 && la>8.5 && la<(lo<-75 ? 21.5 : 18.4) && !(lo<-77 && la<(lo<-83 ? 9.4 : 8.8))) return 'CAR';
  if ((lo>104.5 && lo<119.6 && la>1.5 && la<24) || (lo>117 && lo<128 && la>24 && la<34)) return 'CHI';
  if (lo>=20 && lo<100 && la<31) return 'IND'; if (lo>=100 && lo<147 && la<(lo<130 ? -9 : -30)) return 'IND'; if (lo>=20 || lo<-100) return 'PAC'; if (la>=17) return 'ATL'; if (la>=8) return lo > -98+(17-la)/9*20 ? 'ATL' : 'PAC'; return lo>-70 ? 'ATL' : 'PAC';
};
{ // petits panneaux à la place des drapeaux
  const p = (f, d) => 'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 40"><rect width="60" height="40" fill="${f}"/>${d}</svg>`), v = y => `<path d="M-4 ${y}q8-8 17 0t17 0 17 0 17 0" fill="none" stroke="#fff" stroke-width="4.500" stroke-linecap="round"/>`;
  for (const L of LIEUX) DRAPEAUX[L.id] = L.pole ? p('#7cc4ee', '<g stroke="#fff" stroke-width="4" stroke-linecap="round">'+[0,60,120].map(a => `<g transform="translate(30 20) rotate(${a})"><path d="M0-14V14M-4-11l4 4 4-4M-4 11l4-4 4 4" fill="none"/></g>`).join('')+'</g>') : p('#1b8fd0', v(13)+v(24)+v(35));
}
