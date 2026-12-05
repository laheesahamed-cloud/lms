import { Pool, PoolConnection } from 'mysql2/promise';
type Executor = Pick<Pool, 'query'> | Pick<PoolConnection, 'query'>;
export type DailyField = 'signups' | 'came_back' | 'opened_plans';
export declare const todayKey: () => string;
export declare function bumpDaily(db: Executor, field: DailyField, n?: number): Promise<void>;
export declare function markOpenDay(db: Executor, userId: number, row: Record<string, unknown> | undefined): Promise<void>;
export declare function markPlansOpened(db: Executor, userId: number): Promise<void>;
export {};
