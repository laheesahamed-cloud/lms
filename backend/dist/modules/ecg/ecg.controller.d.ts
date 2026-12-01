import type { Request, Response } from 'express';
import { AuthService } from '../auth/auth.service';
import { EcgService } from './ecg.service';
import { EcgLearnService } from './ecg-learn.service';
export declare class EcgController {
    private readonly svc;
    private readonly authService;
    private readonly learn;
    constructor(svc: EcgService, authService: AuthService, learn: EcgLearnService);
    private baseUrl;
    learnBundle(req: Request, v?: string, auth?: string): Promise<{
        version: number;
        needsPlan: boolean;
        unchanged?: undefined;
        home?: undefined;
        lessons?: undefined;
        images?: undefined;
    } | {
        version: number;
        unchanged: boolean;
        needsPlan?: undefined;
        home?: undefined;
        lessons?: undefined;
        images?: undefined;
    } | {
        version: number;
        home: any;
        lessons: {
            slug: string;
            position: number;
            title: string;
            short: string;
            icon: string;
            tone: string;
            content: any;
        }[];
        images: {
            [k: string]: string;
        };
        needsPlan?: undefined;
        unchanged?: undefined;
    }>;
    practice(req: Request, v?: string, auth?: string): Promise<{
        version: number;
        needsPlan: boolean;
        unchanged?: undefined;
        cards?: undefined;
    } | {
        version: number;
        unchanged: boolean;
        needsPlan?: undefined;
        cards?: undefined;
    } | {
        version: number;
        cards: (import("./ecg-learn.service").PoolCard & {
            real_ecg_url?: string;
        })[];
        needsPlan?: undefined;
        unchanged?: undefined;
    }>;
    learnImage(slot: string, sig: string | undefined, res: Response): Promise<void>;
    topics(auth?: string): Promise<{
        topics: {
            id: any;
            title: any;
            description: any;
            category: any;
            position: any;
            cardCount: number;
        }[];
    }>;
    topic(req: Request, id: number, auth?: string): Promise<{
        topic: null;
        cards: never[];
    } | {
        cards: ({
            id: any;
            topic_id: any;
            title: any;
            image_url: any;
            explanation: any;
            annotations: any;
            source_credit: any;
            position: any;
        } & {
            real_ecg_url?: string;
        })[];
        topic: import("mysql2").RowDataPacket;
    }>;
    quiz(count?: string, auth?: string): Promise<{
        questions: {
            id: any;
            question_text: any;
            image_url: any;
            options: string[];
            answer: string;
            explanation: any;
        }[];
    }>;
}
