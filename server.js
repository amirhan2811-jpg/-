const { Server, Origins } = require('boardgame.io/server');
const { InscryptionGame } = require('./Game');

const server = Server({
  games: [InscryptionGame],
  origins: [Origins.LOCALHOST],
});

server.run(8000, () => console.log("Сервер Мурино Карты запущен на порту 8000"));