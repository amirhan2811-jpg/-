const shuffle = (array) => {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
};

export const InscryptionGame = {
  name: 'murino-cards',

  setup: () => {
    const mainDeck0 = [
      { id: 'm1', name: 'Котость', attack: 3, hp: 5, bonesCost: 3 },
      { id: 'm2', name: 'Дима Курносов', attack: 3, hp: 8, cost: 7 },
      { id: 'm3', name: 'Межгалактический дод', attack: 5, hp: 10, cost: 6 },
      { id: 'm4', name: 'Я уже красный', attack: 4, hp: 4, cost: 3 }
    ];

    const mainDeck1 = [
      { id: 'e1', name: 'Злыдень', attack: 7, hp: 3, cost: 4 },
      { id: 'e2', name: 'Гигачад', attack: 2, hp: 5, cost: 0 },
      { id: 'e3', name: 'Я помылся', attack: 0, hp: 2, bonesCost: 5 }
    ];

    return {
      cells: Array(16).fill(null),
      hands: { '0': [], '1': [] },
      blood: { '0': 0, '1': 0 },
      bones: { '0': 0, '1': 0 },
      tableHP: { '0': 15, '1': 15 },
      hasDrawnThisTurn: false,
      decks: {
        '0': shuffle(mainDeck0),
        '1': shuffle(mainDeck1)
      },
      dronDecks: {
        '0': Array(10).fill({ id: 'd0', name: 'Друн', attack: 0, hp: 1, cost: 0 }),
        '1': Array(10).fill({ id: 'd1', name: 'Друн', attack: 0, hp: 1, cost: 0 })
      },
    };
  },

  endIf: ({ G }) => {
    if (G.tableHP['0'] <= 0) return { winner: '1' };
    if (G.tableHP['1'] <= 0) return { winner: '0' };
  },

  turn: {
    onBegin: ({ G, ctx }) => {
      G.hasDrawnThisTurn = false;
      G.blood[ctx.currentPlayer] = 0;
    },
    onEnd: ({ G, ctx }) => {
      const player = ctx.currentPlayer;
      const opponent = player === '0' ? '1' : '0';
      const mySlots = player === '0' ? [8, 9, 10, 11] : [4, 5, 6, 7];

      // Считаем карты ОДИН РАЗ перед циклом
      const myCardsOnTable = mySlots.filter(idx => G.cells[idx] !== null);
      const isAlone = myCardsOnTable.length === 1;

      mySlots.forEach(i => {
        const card = G.cells[i];
        if (!card) return;

        let dmg = card.attack;

        // ПАССИВКА ГИГАЧАДА
        if (card.name === 'Гигачад' && isAlone) {
          dmg = 9;
          card.hp = 18;
          console.log("ГИГАЧАД АКТИВИРОВАН: 9 УРОНА / 18 ХП");
        }

        if (dmg <= 0 && card.name !== 'Гигачад') return; // Позволяем Гигачаду бить, даже если база 0

        const targetIdx = i > 7 ? i - 4 : i + 4;
        const targetCard = G.cells[targetIdx];

        if (targetCard) {
          targetCard.hp -= dmg;
          if (targetCard.hp <= 0) {
            G.cells[targetIdx] = null;
            G.bones[opponent] += 2;
          }
        } else {
          G.tableHP[opponent] = Math.max(0, G.tableHP[opponent] - dmg);
        }
      });
    }
  },

  moves: {
    drawCard: ({ G, ctx }, deckType) => {
      if (G.hasDrawnThisTurn) return;
      const p = ctx.currentPlayer;
      const deck = deckType === 'main' ? G.decks[p] : G.dronDecks[p];
      if (deck && deck.length > 0) {
        G.hands[p].push(deck.shift());
        G.hasDrawnThisTurn = true;
      }
    },
    sacrificeCard: ({ G, ctx }, slotIndex) => {
      const p = ctx.currentPlayer;
      const card = G.cells[slotIndex];
      const isMine = p === '0' ? (slotIndex >= 8) : (slotIndex <= 7);
      if (isMine && card) {
        G.cells[slotIndex] = null;
        G.blood[p] += 1;
        G.bones[p] += 2;
      }
    },
    playCard: ({ G, ctx }, cardIndex, slotIndex) => {
      const p = ctx.currentPlayer;
      const card = G.hands[p][cardIndex];
      const isValid = p === '0' ? (slotIndex >= 8) : (slotIndex <= 7);
      if (!card || !isValid || G.cells[slotIndex] !== null) return;

      const bCost = card.cost || 0;
      const boneCost = card.bonesCost || 0;

      if (G.blood[p] >= bCost && G.bones[p] >= boneCost) {
        G.blood[p] -= bCost;
        G.bones[p] -= boneCost;
        G.cells[slotIndex] = { ...card };
        G.hands[p].splice(cardIndex, 1);
      }
    }
  }
};