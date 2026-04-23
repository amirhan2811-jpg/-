import { Client } from 'boardgame.io/react';
import { InscryptionGame } from './Game';
import { useState } from 'react';

const GameBoard = ({ G, ctx, moves, events }) => {
  const [selectedCardIndex, setSelectedCardIndex] = useState(null);
  const player = ctx.currentPlayer; 

  if (ctx.gameover) {
    return (
      <div style={styles.gameOver}>
        <h1>{ctx.gameover.winner === '0' ? "ПОБЕДА" : "PORAZHENIE"}</h1>
        <button style={styles.bell} onClick={() => window.location.reload()}>RESTART</button>
      </div>
    );
  }

  const handleSlotClick = (slotIndex) => {
    const cardInSlot = G.cells[slotIndex];
    const isMySlot = player === '0' ? (slotIndex >= 8) : (slotIndex <= 7);

    if (selectedCardIndex !== null) {
      moves.playCard(selectedCardIndex, slotIndex);
      setSelectedCardIndex(null);
    } else if (isMySlot && cardInSlot) {
      moves.sacrificeCard(slotIndex);
    }
  };

  // Вспомогательная функция для отрисовки цены
  const renderCost = (card) => {
    if (card.bonesCost > 0) return `BONE: ${card.bonesCost}`;
    if (card.cost > 0) return `BLOOD: ${card.cost}`;
    return "FREE";
  };

  const renderGrid = (startIndex, endIndex, isEnemySide) => {
    const slots = [];
    for (let i = startIndex; i <= endIndex; i++) {
      slots.push(
        <div key={i} style={styles.slot} onClick={() => handleSlotClick(i)}>
          {G.cells[i] && (
            <div style={isEnemySide ? styles.enemyCard : styles.card}>
              <div style={styles.costTag}>{renderCost(G.cells[i])}</div>
              <div style={styles.cardName}>{G.cells[i].name}</div>
              <div style={styles.cardStats}>A:{G.cells[i].attack} H:{G.cells[i].hp}</div>
            </div>
          )}
        </div>
      );
    }
    return <div style={styles.grid}>{slots}</div>;
  };

  return (
    <div style={styles.container}>
      {/* СТАТИСТИКА ВЕРХНЕГО ИГРОКА */}
      <div style={{...styles.statRow, color: '#ff4500', borderBottom: '1px solid #444'}}>
        <span>ИГРОК 1: {G.tableHP['1']} HP</span>
        <span>КОСТИ: {G.bones['1']}</span>
      </div>

      <div style={styles.fieldSection}>
        {renderGrid(0, 3, true)}
        {renderGrid(4, 7, true)}
      </div>

      <div style={styles.divider}>
        <div style={{color: player === '0' ? '#0f0' : '#f44', fontSize: '10px', marginRight: '10px'}}>
           {player === '0' ? "ТВОЯ ОЧЕРЕДЬ" : "ХОД ПРОТИВНИКА"}
        </div>
        <button style={styles.bell} onClick={() => {
          if (!G.hasDrawnThisTurn) return alert("Draw a card!");
          events.endTurn();
          setSelectedCardIndex(null);
        }}>ЗАВЕРШИТЬ ХОД</button>
      </div>

      <div style={styles.fieldSection}>
        {renderGrid(8, 11, false)}
        {renderGrid(12, 15, false)}
      </div>

      {/* СТАТИСТИКА НИЖНЕГО ИГРОКА */}
      <div style={{...styles.statRow, color: '#00ff00', borderTop: '1px solid #444'}}>
        <span>ИГРОК 0: {G.tableHP['0']} HP</span>
        <span>КРОВЬ: {G.blood[player]}</span>
        <span>КОСТИ: {G.bones['0']}</span>
      </div>

      <div style={styles.footer}>
        <div style={styles.deckArea}>
          <div style={{ ...styles.deck, opacity: G.hasDrawnThisTurn ? 0.5 : 1 }} onClick={() => moves.drawCard('dron')}>
              ДРУНЫ ({G.dronDecks[player]?.length})
          </div>
          <div style={{ ...styles.deck, background: '#422', opacity: G.hasDrawnThisTurn ? 0.5 : 1 }} onClick={() => moves.drawCard('main')}>
              КОЛОДА ({G.decks[player]?.length})
          </div>
        </div>

        <div style={styles.hand}>
          {G.hands[player].map((c, i) => (
            <div
              key={i}
              style={{ ...styles.handCard, borderColor: selectedCardIndex === i ? '#00ff00' : '#444' }}
              onClick={() => setSelectedCardIndex(i)}
            >
              <div style={{ fontSize: '9px', color: '#ff4444' }}>{renderCost(c)}</div>
              <div style={{ fontSize: '10px' }}>{c.name}</div>
              <div style={{ fontSize: '12px' }}>A:{c.attack} H:{c.hp}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: { background: '#111', height: '100vh', display: 'flex', flexDirection: 'column', color: '#fff', fontFamily: 'monospace', overflow: 'hidden' },
  statRow: { display: 'flex', justifyContent: 'space-around', padding: '8px', background: '#000', fontWeight: 'bold', fontSize: '12px' },
  fieldSection: { display: 'flex', flexDirection: 'column', gap: '4px', padding: '5px', alignItems: 'center' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '4px', width: '100%', maxWidth: '400px' },
  slot: { aspectRatio: '1/1.3', border: '1px solid #333', background: '#0a0a0a', position: 'relative', cursor: 'pointer' },
  card: { width: '100%', height: '100%', background: '#ddd', color: '#000', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' },
  enemyCard: { width: '100%', height: '100%', background: '#200', color: '#f44', border: '1px solid #f44', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' },
  costTag: { position: 'absolute', top: '2px', right: '2px', fontSize: '8px', background: 'rgba(255,255,255,0.7)', padding: '1px', color: '#000' },
  cardName: { fontSize: '9px', fontWeight: 'bold' },
  cardStats: { fontSize: '10px', marginTop: '5px' },
  divider: { height: '50px', borderTop: '2px solid #444', borderBottom: '2px solid #444', display: 'flex', justifyContent: 'center', alignItems: 'center', background: '#1a1a1a' },
  bell: { padding: '8px 20px', cursor: 'pointer', background: '#333', color: '#fff', border: '1px solid #666', borderRadius: '2px', fontWeight: 'bold' },
  footer: { flex: 1, background: '#050505', padding: '10px', display: 'flex', flexDirection: 'column', gap: '10px' },
  deckArea: { display: 'flex', justifyContent: 'center', gap: '15px' },
  deck: { width: '80px', height: '45px', border: '1px solid #777', display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontSize: '10px', cursor: 'pointer', background: '#232' },
  hand: { display: 'flex', gap: '8px', overflowX: 'auto', justifyContent: 'center' },
  handCard: { minWidth: '75px', height: '100px', background: '#222', border: '1px solid #444', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', cursor: 'pointer' },
  gameOver: { height: '100vh', background: '#000', color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '20px' }
};

const App = Client({ game: InscryptionGame, board: GameBoard });
export default App;