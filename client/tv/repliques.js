// {n} = pseudo d’un joueur concerné
export const REPLIQUES={
  attente:['Le QR code, c’est pour vous. Moi, quand je le scanne, je m’invite moi-même.','Un instant, je répète mon air spontané. Voilà. Oh ! Des gens !','Scannez le QR code, je ne mords pas !','J’ai mis mon plus beau nœud papillon.','Ne touchez pas à mes antennes.','Il reste de la place sur le plateau !','Je capte 4 chaînes, et vous ?'],
  arrivee:['Bienvenue, {n} !','{n} est dans la place !','Oh, {n} ! Quelle allure !','Applaudissez {n} !','{n} arrive, tremblez !','Faites place à {n} !'],
  robot:['{n} a été huilé ce matin.','Un robot ! Comme moi, en moins beau.','{n} est branché. Au sens propre.'],
  intro:['C’est parti ! Que le meilleur gagne !','Réveillez vos neurones !','Doigts prêts ? Cerveaux branchés ?'],
  decennie:['On remonte le temps ! Quelle décennie ?','Votre décennie préférée ? La mienne, c’est la couleur.','Choisissez l’époque, je choisis la coupe de cheveux.'],
  theme:['Et maintenant, le thème !','Choisissez votre porte !','Votez en secret, je ne dirai rien.','Trois portes, une seule question.'],
  constat:['Voyons qui veut quoi…','Et maintenant, courez !','Quelqu’un veut imposer son choix ?'],
  impose:['{n} tape du poing sur la table !','{n} a décidé. Fin du débat !','La démocratie, c’est fini : {n} impose !'],
  turbo:['Turbo pour {n} ! Ça va chauffer !','Coup de pouce pour {n} : points × 1,5 !','On ne lâche rien ! Turbo pour {n} !'],
  egalite:['Égalité ! Je consulte mon expert. C’est une pièce de deux euros.','Égalité ! Le hasard décide…','Personne n’est d’accord ? Tirage au sort !'],
  porte:['Allez, tout le monde entre !','Suivez-moi, enfin, suivez-les !','En avant !'],
  pouvoir:['Qui va prendre cher ?','C’est l’heure des coups bas !','Un petit cadeau pour votre voisin ?','Soyez méchants, mais avec élégance.'],
  attaque:['Attention les têtes !','Ça va faire mal !','Oh, la jolie vengeance !','Tous aux abris !'],
  paix:['Personne n’attaque ? Quelle gentillesse…','La paix ! Je suis presque déçu.'],
  lecture:['Écoutez bien…','Attention, voici la question…','Lisez jusqu’au bout !'],
  question:['Répondez vite !','Le temps file !','Une seule est la bonne !','Pas de copiage !'],
  tous:['Tout le monde a bon ? Je range mon petit discours de consolation.','Sans-faute ! J’applaudirais plus fort, mais je tiens le micro.','Tout le monde a bon ! Trop facile ?','Sans-faute général !','Vous avez révisé, avouez !'],
  personne:['Zéro bonne réponse. Je vais remettre la question dans sa boîte.','Ah. J’avais préparé un clin d’œil. Je vous le garde au frais.','Personne ? Je suis consterné.','Aïe. On va dire que ça ne compte pas. Si, si, ça compte.','Même ma télécommande le savait !','Silence radio. Enfin, télé.'],
  bien:['Bravo, {n} !','{n} a dégainé le plus vite !','Quel cerveau, {n} !','{n} ne plaisante pas !','{n}, vous m’impressionnez !'],
  defiintro:['Un défi ! Sortez vos doigts !','Échauffez vos pouces !','Fini de rire, place au défi !'],
  defi:['Plus vite, plus vite !','Je ne vois que des doigts qui fument !','Pas de panique… si, un peu.'],
  defiresultat:['{n} a les doigts les plus rapides !','Quelle dextérité, {n} !','{n} a dominé ce défi !'],
  troisieme:['En troisième place… {n} !','Le bronze revient à {n} !'],
  deuxieme:['Deuxième, et si près du but… {n} !','L’argent est pour {n} !'],
  suspense:['Et le pouvoir revient à…','Roulement de tambour…'],
  gagnant:['{n} ! Quel triomphe !','Le savoir, c’est {n} !','Inclinez-vous devant {n} !'],
  fin:['Quelle partie ! On remet ça ?','Je n’ai jamais autant vibré des antennes !'],
  pause:['Pause. Si je ronfle, c’est le ventilateur.','Petite pause. Je recharge mes piles.','Pause ! Personne ne triche.']};
// Chaque situation a sa propre pioche, même si d’autres annonces s’intercalent.
const pioches = new Map();
export function dire(cle, n) {
  const phrases = REPLIQUES[cle];
  const pioche = pioches.get(cle) ?? {reste:[], derniere:null};
  if (!pioche.reste.length) pioche.reste = [...phrases];
  const choix = pioche.reste.filter(phrase => phrase !== pioche.derniere);
  const options = choix.length ? choix : pioche.reste;
  const phrase = options[Math.floor(Math.random() * options.length)];
  pioche.reste.splice(pioche.reste.indexOf(phrase), 1);
  pioche.derniere = phrase;
  pioches.set(cle, pioche);
  return phrase.replaceAll('{n}', () => n ?? '');
}
