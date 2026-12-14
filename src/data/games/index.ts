import type { GameConfig } from '../../engine/types';
import sevenWonders from './7-wonders.json';
import wingspan from './wingspan.json';
import cascadia from './cascadia.json';
import splendor from './splendor.json';
import azul from './azul.json';
import agricola from './agricola.json';
import terraformingMars from './terraforming-mars.json';
import sevenWondersDuel from './7-wonders-duel.json';
import ticketToRide from './ticket-to-ride.json';
import catan from './catan.json';
import carcassonne from './carcassonne.json';
import arkNova from './ark-nova.json';
import everdell from './everdell.json';
import kingdomino from './kingdomino.json';
import patchwork from './patchwork.json';

export const GAMES: GameConfig[] = [
  // 무료 기본 5종
  sevenWonders as GameConfig,
  wingspan as GameConfig,
  cascadia as GameConfig,
  splendor as GameConfig,
  azul as GameConfig,
  // Pro 플래그 10종
  agricola as GameConfig,
  terraformingMars as GameConfig,
  sevenWondersDuel as GameConfig,
  ticketToRide as GameConfig,
  catan as GameConfig,
  carcassonne as GameConfig,
  arkNova as GameConfig,
  everdell as GameConfig,
  kingdomino as GameConfig,
  patchwork as GameConfig,
];

export function getGameById(gameId: string): GameConfig | undefined {
  return GAMES.find((game) => game.gameId === gameId);
}
