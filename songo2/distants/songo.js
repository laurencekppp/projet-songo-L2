class SongoGame {
  constructor() {
    // Plateau 2 x 7 avec 5 graines par case
    this.screen_jeu = Array(2)
        .fill(null)
        .map(() => Array(7).fill(5));

    this.currentPlayer = 0;
    this.capturedSeeds = 0;
  }

  isInPlayerCamp(player, row, col) {
    return row === player;
  }

  distributeSeeds(startRow, startCol) {

    // Vérifier que le joueur joue dans son camp
    if (startRow !== this.currentPlayer) {
      console.log("Ce n'est pas votre camp.");
      return false;
    }

    let seeds = this.screen_jeu[startRow][startCol];

    if (seeds === 0) {
      console.log("Case vide.");
      return false;
    }

    this.screen_jeu[startRow][startCol] = 0;

    const player = this.currentPlayer;
    const opponent = 1 - player;

    let distributionOrder = [];

    if (seeds > 13) {

      for (let c = 0; c < 7; c++) {
        distributionOrder.push([opponent, c]);
      }

    } else {

      for (let c = 6; c >= 0; c--) {
        distributionOrder.push([player, c]);
      }

      for (let c = 0; c < 7; c++) {
        distributionOrder.push([opponent, c]);
      }
    }

    let startIndex =
        distributionOrder.findIndex(
            ([r, c]) => r === startRow && c === startCol
        );

    if (startIndex === -1) {
      throw new Error(
          "Case de départ absente de la séquence."
      );
    }

    let pos =
        (startIndex + 1) %
        distributionOrder.length;

    while (seeds > 0) {

      let [r, c] =
          distributionOrder[pos];

      this.screen_jeu[r][c]++;

      seeds--;

      pos =
          (pos + 1) %
          distributionOrder.length;
    }

    let lastIndex =
        (pos - 1 + distributionOrder.length) %
        distributionOrder.length;

    let [lastRow, lastCol] =
        distributionOrder[lastIndex];

    this.capturedSeeds = 0;

    if (lastRow === opponent) {

      let value =
          this.screen_jeu[lastRow][lastCol];

      if (value === 2 || value === 3) {

        this.capturedSeeds = value;

        this.screen_jeu[lastRow][lastCol] = 0;
      }
    }

    this.currentPlayer = opponent;

    return true;
  }

  printScreen_jeu() {

    console.log("");

    console.log(
        "Camp Joueur 2 :",
        this.screen_jeu[1].join(" ")
    );

    console.log(
        "Camp Joueur 1 :",
        this.screen_jeu[0].join(" ")
    );

    console.log(
        `Tour du joueur ${this.currentPlayer + 1}`
    );

    console.log("");
  }
}

// ======================
// Fonctions hors classe
// ======================

let tourJoueur = false;

const game = new SongoGame();

function coupOrdinateur() {

  console.log("Ordinateur joue...");

  // Exemple simple :
  for (let c = 0; c < 7; c++) {

    if (game.screen_jeu[1][c] > 0) {

      game.distributeSeeds(1, c);

      break;
    }
  }

  game.printScreen_jeu();

  tourJoueur = true;
}

function choisirOrdre(choix) {

  const choixDiv =
      document.getElementById("choix-debut");

  const jeuDiv =
      document.getElementById("jeu");

  if (choixDiv)
    choixDiv.style.display = "none";

  if (jeuDiv)
    jeuDiv.style.display = "block";

  if (choix === "joueur") {

    tourJoueur = true;

    console.log(
        "Le joueur commence."
    );

  } else {

    tourJoueur = false;

    console.log(
        "L'ordinateur commence."
    );

    setTimeout(
        coupOrdinateur,
        1000
    );
  }
}

// ======================
// Test
// ======================

game.printScreen_jeu();

console.log(
    "Joueur 1 joue la case (0,3)"
);

game.distributeSeeds(0, 3);

game.printScreen_jeu();

console.log(
    "Graines capturées :",
    game.capturedSeeds
);

console.log(
    "Joueur 2 joue la case (1,5)"
);

game.distributeSeeds(1, 5);

game.printScreen_jeu();

console.log(
    "Graines capturées :",
    game.capturedSeeds
);