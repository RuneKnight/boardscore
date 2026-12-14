import type { GameConfig } from '../../engine/types';
import sevenWonders from './7-wonders.json';
import wingspan from './wingspan.json';
import cascadia from './cascadia.json';

export const GAMES: GameConfig[] = [
  sevenWonders as GameConfig,
  wingspan as GameConfig,
  cascadia as GameConfig,
];

export function getGameById(gameId: string): GameConfig | undefined {
  return GAMES.find((game) => game.gameId === gameId);
}
