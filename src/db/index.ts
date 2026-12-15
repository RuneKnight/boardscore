import Dexie, { type EntityTable } from 'dexie';
import type { MatchRecord, Player } from '../engine/types';

class BoardScoreDatabase extends Dexie {
  players!: EntityTable<Player, 'id'>;
  matches!: EntityTable<MatchRecord, 'matchId'>;

  constructor() {
    super('BoardScoreDB');
    this.version(1).stores({
      players: 'id, name, createdAt',
      matches: 'matchId, gameId, playedAt',
    });
  }
}

export const db = new BoardScoreDatabase();

const DEFAULT_PLAYERS = ['플레이어 1', '플레이어 2', '플레이어 3', '플레이어 4'];

export async function ensureSeedPlayers(): Promise<Player[]> {
  const existing = await db.players.orderBy('createdAt').toArray();
  if (existing.length > 0) {
    return existing;
  }

  const now = Date.now();
  const seeded: Player[] = DEFAULT_PLAYERS.map((name, idx) => ({
    id: `player-seed-${idx + 1}`,
    name,
    createdAt: new Date(now + idx).toISOString(),
  }));

  await db.players.bulkAdd(seeded);
  return seeded;
}

export async function addPlayer(name: string): Promise<Player> {
  const trimmed = name.trim();
  const player: Player = {
    id:
      typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? crypto.randomUUID()
        : `player-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    name: trimmed,
    createdAt: new Date().toISOString(),
  };
  await db.players.add(player);
  return player;
}

export async function saveMatchRecord(record: MatchRecord): Promise<void> {
  await db.matches.put(record);
}

export async function getRecentMatches(limit = 50): Promise<MatchRecord[]> {
  return db.matches.orderBy('playedAt').reverse().limit(limit).toArray();
}

export async function getAllMatches(): Promise<MatchRecord[]> {
  return db.matches.orderBy('playedAt').reverse().toArray();
}

export async function deleteMatchRecord(matchId: string): Promise<void> {
  await db.matches.delete(matchId);
}

export async function deletePlayer(playerId: string): Promise<void> {
  await db.players.delete(playerId);
}

