// Une ligne par question et par participant. Les ex æquo partagent leur rang.
export function relever(joueurs, bonneCase) {
  return joueurs.map(p => {
    const autres = joueurs.filter(a => a.id !== p.id);
    const erreur = p.choice !== null && !p.ok;
    const rangAvant = 1 + autres.filter(a => a.score-a.gain > p.score-p.gain).length;
    const rang = 1 + autres.filter(a => a.score > p.score).length;
    const memeErreur = autres.filter(a => a.choice === p.choice);
    return {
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

function prix(lignes, dernierAvant) {
  const [a,b,c] = lignes;
  const tous = fn => lignes.every(fn);
  const erreurs = tous(q => q.erreur);
  return [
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
  const candidats = [];
  for (const p of joueurs) {
    if (!p.online || p.id === precedent) continue;
    const lignes = historique.map(question => question.find(q => q.id === p.id));
    if (!lignes.every(Boolean)) continue;
    for (const [, titre, chute] of prix(lignes, derniers.includes(p.id))) {
      candidats.push({id:p.id, nom:p.name, titre, chute});
    }
  }
  return candidats[Math.floor(Math.random()*candidats.length)] ?? null;
}
