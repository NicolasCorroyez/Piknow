// Une ligne par question et par participant. Les ex æquo partagent leur rang.
export function relever(joueurs, bonneCase, niveau) {
  return joueurs.map(p => {
    const autres = joueurs.filter(a => a.id !== p.id);
    const erreur = p.choice !== null && !p.ok;
    const rangAvant = 1 + autres.filter(a => a.score-a.gain > p.score-p.gain).length;
    const rang = 1 + autres.filter(a => a.score > p.score).length;
    const memeErreur = autres.filter(a => a.choice === p.choice);
    const premier = autres.length > 0 && autres.every(a => a.choice === null || p.t < a.t);
    return {
      premier:erreur && premier, ms:p.choice === null ? null : p.tempsReponse, niveau,
      partenaires:erreur ? memeErreur.map(a => a.id) : [],
      unanime:erreur && premier && autres.every(a => a.choice !== null && !a.ok),
      absentSeul:p.choice === null && autres.length > 0 && autres.every(a => a.choice !== null),
      large:erreur && p.tempsReponse < p.dureeQuestion / 2,
      id:p.id, case:p.choice, ok:p.ok, erreur, rang, rangAvant,
      dernier:autres.length > 0 && autres.every(a => a.score > p.score),
      seul:erreur && autres.length > 0 && autres.every(a => a.ok),
      minoritaire:erreur && !memeErreur.length,
      tard:erreur && p.derniereSeconde,
      lent:erreur && autres.length > 0 && autres.every(a => a.choice !== null && a.t < p.t),
      crash:erreur && memeErreur.length > 0 && memeErreur.every(a => a.t > p.t) &&
        [0,1,2,3].every(i => i === bonneCase || i === p.choice || joueurs.filter(a => a.choice === i).length < memeErreur.length+1),
      proche:autres.some(a => a.score > p.score) && Math.max(...joueurs.map(a => a.score))-p.score <= 100,
      victoire:erreur && rangAvant === 1 && rang > 1 && autres.every(a => a.score < p.score+p.gainPossible)
    };
  });
}

function prix(lignes, dernierAvant, recordErreur) {
  const [a,b,c] = lignes;
  const tous = fn => lignes.every(fn);
  const erreurs = tous(q => q.erreur);
  const une = fn => lignes.some(fn);
  const suite = fn => fn(b) && (fn(a) || fn(c));
  const absente = q => q.case === null;
  const rapide = q => q.erreur && q.ms < 2000;
  const reponses = lignes.filter(q => !absente(q));
  const pireTemps = Math.max(...reponses.map(q => q.ms));
  const meilleurTemps = Math.min(...reponses.map(q => q.ms));
  return [
    [une(q => q.premier), 'Le Pionnier', 'Tout le monde hésitait. Puis tu as éliminé une possibilité.'],
    [une(q => q.tard), 'Le Prix du suspense', 'Merci d’avoir pris le temps de bien choisir ton erreur.'],
    [erreurs, 'Le Prix de la constance', 'À la troisième, le jury a compris que c’était une ligne éditoriale.'],
    [une(q => q.seul), 'Le Critique indépendant', 'La salle était unanime. Heureusement, tu étais là.'],
    [une(q => q.erreur && q.ms < 1000), 'Le Faux Départ', 'On finit de lire et on te rejoint.'],
    [une(q => q.erreur && q.ms === recordErreur), 'Le Court-Circuit', 'Entre la question et ta réponse, il manquait juste une étape.'],
    [suite(rapide), 'L’Express retour', 'Tu avais oublié quelque chose dans le mur ?'],
    [tous(q => q.premier), 'Le Donneur d’avance', 'Trois départs en tête. C’est gentil d’avoir attendu les autres au classement.'],
    [reponses.length >= 2 && une(q => q.erreur && q.ms === meilleurTemps), 'Le Gain de temps', 'Ces deux secondes économisées, tu vas en faire quoi ?'],
    [une(q => q.seul && q.large), 'Le Shérif', 'Tu pouvais interroger les suspects, tu sais.'],
    [une(absente), 'La Copie blanche', 'Présentation impeccable. Aucune rature.'],
    [une(q => q.absentSeul), 'La Minute de silence', 'On ignorait que le sujet te tenait autant à cœur.'],
    [une(q => q.seul && q.lent), 'Le Pernambouc', 'On a attendu ton expertise. Ça nous apprendra.'],
    [reponses.length >= 2 && une(q => q.erreur && q.ms === pireTemps), 'Le Délai de réflexion', 'On aimerait consulter le compte rendu de la réunion.'],
    [absente(a) && absente(b) && c.erreur, 'Le Fantôme à mi-temps', 'On préférait quand la maison était juste hantée.'],
    [suite(absente), 'La Fermeture du guichet', 'Tes réponses seront traitées le prochain jour ouvré.'],
    [erreurs && tous(q => q.case === a.case), 'Le Bail longue durée', 'À ce stade, autant acheter la case.'],
    [erreurs && new Set(lignes.map(q => q.case)).size === 3, 'Le Touriste', 'Ton passeport est plein.'],
    [erreurs && a.case === c.case && a.case !== b.case, 'Le Tableur maudit', 'La formule s’étire très bien. Les résultats restent préoccupants.'],
    [a.partenaires.some(id => b.partenaires.includes(id) && c.partenaires.includes(id)), 'Le Fan-club', 'Vous dédicacez ensemble à la sortie ?'],
    [suite(q => q.minoritaire), 'Le Dissident', 'Même ton mouvement indépendant peine à recruter.'],
    [a.erreur && b.ok && c.erreur && a.case === c.case && b.case !== a.case, 'Le Retour aux sources', 'Ce petit détour par la réussite t’a donné le mal du pays.'],
    [a.ok && b.erreur && c.erreur, 'La Bande-annonce', 'Ils avaient mis la meilleure scène dans la bande-annonce.'],
    [lignes.filter(q => q.ok).length === 1, 'Le Point de collection', 'Garde l’emballage d’origine, il prendra peut-être de la valeur.'],
    [!a.ok && !b.ok && c.ok, 'Le Générique de fin', 'Ah, c’était toi le personnage principal ?'],
    [a.rang === 1 && c.dernier, 'Le Pied sur le frein', 'Tu as laissé passer tout le monde. Le moniteur de conduite serait fier.'],
    [une(q => q.unanime), 'Le Comité d’accueil', 'Quand les autres sont arrivés, tu avais déjà mis la table.'],
    [lignes.some((q,i) => q.erreur && lignes.slice(0,i).some(avant => avant.ok && avant.niveau > q.niveau)), 'La Vérification en deux étapes', 'On va te demander de cocher les feux rouges pour vérifier que c’est toujours toi.'],
    [c.victoire, 'Le Saboteur', 'Ton adversaire avait un homme à l’intérieur.'],
    [c.rang-c.rangAvant >= 3, 'Le Déménageur', 'Un seul clic pour libérer trois places.'],
    [a.rang > b.rang && b.proche && c.dernier, 'Le Mirage', 'De loin, ça ressemblait à une remontée.'],
    [a.rang === 1 && b.rang === 1 && b.erreur && c.erreur && c.rang > 1, 'L’Héritier', 'T’as bien vécu sur tes économies.'],
    [a.erreur && b.ok && c.erreur, 'Le Service après-vente', 'Réparation temporaire.'],
    [a.ok && b.ok && c.erreur, 'Le Produit d’appel', 'La démo marchait mieux.'],
    [a.ok && b.erreur && c.erreur, 'Le Gardien de musée', 'Merci de ne pas toucher au score.'],
    [erreurs && new Set(lignes.map(q => q.case)).size === 3, 'Le Collectionneur', 'Trois cases, trois désastres.'],
    [erreurs && tous(q => q.case === a.case), 'Le Bouton préféré', 'Le bouton fonctionne. Enquête terminée.'],
    [tous(q => q.minoritaire), 'Le Dépouillement', 'Une voix. La tienne. Comme prévu.'],
    [b.minoritaire && (a.minoritaire || c.minoritaire), 'Le Débatteur', 'Même l’avocat du diable a raccroché.'],
    [c.dernier && dernierAvant, 'Le Propriétaire', 'T’as mis ton nom sur la boîte aux lettres ?'],
    [tous(q => q.dernier), 'Le Favori des bookmakers', 'Les paris ont fermé assez tôt.'],
    [tous(q => q.case === null), 'Le Figurant', 'Ton pseudo a eu plus de temps d’écran que toi.'],
    [c.seul, 'Le Mécène', 'Tous tes adversaires te remercient pour le don.'],
    [lignes.some(q => q.seul), 'Le Cas pratique', 'On cherchait un contre-exemple. Merci.'],
    [lignes.some(q => q.tard), 'Le Comité de relecture', 'Relu, approuvé, faux.'],
    [lignes.some(q => q.crash), 'Le Crash-test', 'Les suivants ont quand même pris le mur.'],
    [lignes.some(q => q.lent), 'Le Sommelier', 'Long en bouche. Faux en finale.'],
    [tous(q => !q.ok) && lignes.some(q => q.erreur), 'Le Consultant', 'Heureusement que le conseil était gratuit.']
  ].filter(([eligible]) => eligible);
}

export function decerner(historique, joueurs, precedent, derniers) {
  if (historique.length !== 3 || joueurs.length < 2) return null;
  const recordErreur = Math.min(...historique.flat().filter(q => q.erreur).map(q => q.ms));
  const candidats = [];
  for (const p of joueurs) {
    if (!p.online || p.id === precedent) continue;
    const lignes = historique.map(question => question.find(q => q.id === p.id));
    if (!lignes.every(Boolean)) continue;
    for (const [, titre, chute] of prix(lignes, derniers.includes(p.id), recordErreur)) {
      candidats.push({id:p.id, nom:p.name, titre, chute});
    }
  }
  return candidats[Math.floor(Math.random()*candidats.length)] ?? null;
}
