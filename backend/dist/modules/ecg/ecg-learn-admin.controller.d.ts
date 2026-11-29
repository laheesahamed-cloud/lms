import type { Request } from 'express';
import { AuthService } from '../auth/auth.service';
import { EcgLearnService, EcgLearnLessonInput } from './ecg-learn.service';
export declare class EcgLearnAdminController {
    private readonly svc;
    private readonly authService;
    constructor(svc: EcgLearnService, authService: AuthService);
    list(req: Request, auth?: string): Promise<{
        images: {
            url: string;
            slot: any;
            mime: any;
            bytes: number;
            stamp: number;
            file: string | null;
        }[];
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
    }>;
    reorder(body: {
        slugs?: string[];
    }, auth?: string): Promise<{
        ok: boolean;
    }>;
    saveHome(body: {
        home?: unknown;
    }, auth?: string): Promise<{
        ok: boolean;
    }>;
    importAll(body: {
        home?: unknown;
        lessons?: unknown;
    }, auth?: string): Promise<{
        ok: boolean;
        lessons: number;
        home: boolean;
    }>;
    saveImage(slot: string, body: {
        dataUrl?: string;
    }, auth?: string): Promise<{
        ok: boolean;
        slot: string;
        bytes: number;
        file: string;
    }>;
    get(slug: string, auth?: string): Promise<{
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
    save(slug: string, body: EcgLearnLessonInput, auth?: string): Promise<{
        ok: boolean;
        slug: string;
    }>;
    toggle(slug: string, body: {
        is_active?: boolean;
    }, auth?: string): Promise<{
        ok: boolean;
        is_active: boolean;
    }>;
}
