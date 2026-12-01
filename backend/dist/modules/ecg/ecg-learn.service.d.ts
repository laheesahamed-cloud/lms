import { OnApplicationBootstrap } from '@nestjs/common';
import { Pool } from 'mysql2/promise';
export interface EcgLearnLessonInput {
    slug?: string;
    position?: number;
    is_active?: boolean;
    title?: string;
    short?: string;
    icon?: string;
    tone?: string;
    content?: unknown;
}
export interface MediaStamp {
    ts: number;
    file: string | null;
}
export interface PoolCard {
    id: number;
    topic_id: number;
    topic: string;
    title: string;
    explanation: string | null;
    image_url: string | null;
    annotations: any;
    source_credit: string | null;
}
interface Bundle {
    version: number;
    home: any;
    lessons: Array<{
        slug: string;
        position: number;
        title: string;
        short: string;
        icon: string;
        tone: string;
        content: any;
    }>;
    imageStamps: Record<string, MediaStamp>;
}
export declare class EcgLearnService implements OnApplicationBootstrap {
    private readonly db;
    private current;
    private building;
    private pool;
    private poolBuilding;
    constructor(db: Pool);
    onApplicationBootstrap(): void;
    bundle(): Promise<Bundle>;
    private load;
    imageUrls(root: string, stamps: Record<string, MediaStamp>): {
        [k: string]: string;
    };
    resolveCardMedia<T extends {
        image_url?: any;
        annotations?: any;
    }>(root: string, cards: T[]): Promise<Array<T & {
        real_ecg_url?: string;
    }>>;
    practicePool(): Promise<{
        version: number;
        cards: PoolCard[];
    }>;
    imageBytes(slot: string): Promise<{
        mime: string;
        buffer: Buffer;
    } | null>;
    listAdmin(): Promise<{
        lessons: {
            slug: any;
            position: number;
            is_active: boolean;
            title: any;
            short: any;
            icon: any;
            tone: any;
            docChars: number;
            updated_at: any;
        }[];
        home: any;
        images: {
            slot: any;
            mime: any;
            bytes: number;
            stamp: number;
            file: string | null;
        }[];
    }>;
    getAdmin(slug: string): Promise<{
        slug: any;
        position: number;
        is_active: boolean;
        title: any;
        short: any;
        icon: any;
        tone: any;
        content: any;
        updated_at: any;
    }>;
    saveLesson(slug: string, input: EcgLearnLessonInput): Promise<{
        ok: boolean;
        slug: string;
    }>;
    setActive(slug: string, active: boolean): Promise<{
        ok: boolean;
        is_active: boolean;
    }>;
    reorder(slugs: unknown): Promise<{
        ok: boolean;
    }>;
    saveHome(home: unknown): Promise<{
        ok: boolean;
    }>;
    saveImage(slot: string, dataUrl: unknown): Promise<{
        ok: boolean;
        slot: string;
        bytes: number;
        file: string;
    }>;
    importAll(body: {
        home?: unknown;
        lessons?: unknown;
    }): Promise<{
        ok: boolean;
        lessons: number;
        home: boolean;
    }>;
}
export {};
