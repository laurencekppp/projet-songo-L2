class SongoGame {
  constructor() {
    // Initialisation : 2 lignes x 7 cases, 5 graines par case
    // Ligne 0 = joueur 1, Ligne 1 = joueur 2
    this.screen_jeu = Array(2).fill(null).map(() => Array(7).fill(5));
    this.currentPlayer = 0; // 0 ou 1
  }

  // Helper : retourne true si index est dans le camp du joueur
  isInPlayerCamp(player, row, col) {
    return row === player;
  }

  // Donne le sens et ordre de distribution selon la règle :
  // On distribue dans le sens horaire en partant de la case jouée,
  // mais avec une boucle spécifique : droite->gauche dans son camp,
  // puis gauche->droite dans camp adverse.
  // Ici, on prend en compte saut si graines > 13
  distributeSeeds(startRow, startCol) {
    let seeds = this.screen_jeu[startRow][startCol];
    if (seeds === 0) return false; // case vide, pas de coup possible

    this.screen_jeu[startRow][startCol] = 0;

    // Construire la liste des cases dans l'ordre de distribution
    // Selon la règle : 
    // 1) distribuer dans son camp de droite à gauche (col décroissant)
    // 2) puis dans camp adverse de gauche à droite (col croissant)
    // en boucle

    // Générer les cases dans l'ordre de distribution
    // Exemple pour joueur 0:
    // Camp joueur 0 : row=0 cols=6->0
    // Camp joueur 1 : row=1 cols=0->6

    // Si graines > 13 dans case de départ, on saute cette case et distribue uniquement dans camp adverse

    const player = this.currentPlayer;
    const opponent = 1 - player;

    // Construire séquence de distribution
    let distributionOrder = [];

    // Si graines > 13, on saute la case de départ et on distribue uniquement dans camp adverse
    if (seeds > 13) {
      // Camp adverse : col 0->6
      for (let c = 0; c < 7; c++) {
        distributionOrder.push([opponent, c]);
      }
    } else {
      // Sinon distribution normale : d -> g camp joueur, puis g->d camp adverse en boucle
      // Exemple pour joueur 0 : (0,6),(0,5)...(0,0),(1,0),(1,1)...(1,6)
      for (let c = 6; c >= 0; c--) {
        distributionOrder.push([player, c]);
      }
      for (let c = 0; c < 7; c++) {
        distributionOrder.push([opponent, c]);
      }
    }

    // Trouver la position de départ dans la séquence
    // On commence après la case jouée (on ne redistribue pas la case départ)
    let startIndex = distributionOrder.findIndex(([r, c]) => r === startRow && c === startCol);
    if (startIndex === -1) {
      throw new Error("Case de départ non trouvée dans la séquence");
    }
    let pos = (startIndex + 1) % distributionOrder.length;

    // Distribuer graines 1 par 1
    while (seeds > 0) {
      const [r, c] = distributionOrder[pos];
      this.screen_jeu[r][c] += 1;
      seeds--;
      pos = (pos + 1) % distributionOrder.length;
    }

    // La dernière case où la dernière graine a été déposée
    const lastIndex = (pos + distributionOrder.length - 1) % distributionOrder.length;
    const [lastRow, lastCol] = distributionOrder[lastIndex];

    // Capture si la dernière graine tombe dans une case adverse qui finit à 2 ou 3 graines
    if (lastRow === opponent) {
      const seedsInLast = this.screen_jeu[lastRow][lastCol];
      if (seedsInLast === 2 || seedsInLast === 3) {
        // Capturer ces graines
        this.capturedSeeds = seedsInLast;
        this.screen_jeu[lastRow][lastCol] = 0;
      } else {
        this.capturedSeeds = 0;
      }
    } else {
      this.capturedSeeds = 0;
    }

    // Changer de joueur
    this.currentPlayer = opponent;
    return true;
  }

  printScreen_jeu() {
    console.log("Joueur 2 camp: ", this.screen_jeu[1].join(" "));
    console.log("Joueur 1 camp: ", this.screen_jeu[0].join(" "));
    console.log(`Tour du joueur ${this.currentPlayer + 1}`);
  }
}

// Exemple d’utilisation

const game = new SongoGame();
game.printScreen_jeu();

console.log("Joueur 1 joue case (0,3)...");
game.distributeSeeds(0, 3);
game.printScreen_jeu();
console.log("Graines capturées:", game.capturedSeeds);

console.log("Joueur 2 joue case (1,5)...");
game.distributeSeeds(1, 5);
game.printScreen_jeu();
console.log("Graines capturées:", game.capturedSeeds);
