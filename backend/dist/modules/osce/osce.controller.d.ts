import type { Request, Response } from 'express';
import { AuthService } from '../auth/auth.service';
import { OsceService } from './osce.service';
export declare class OsceController {
    private readonly svc;
    private readonly authService;
    constructor(svc: OsceService, authService: AuthService);
    private baseUrl;
    search(q?: string, auth?: string): Promise<{
        cases: {
            id: number;
            title: string;
            slug: string;
            stationType: import("./osce.service").StationType;
            courseTitle: string;
            subjectName: string;
            locked: boolean;
        }[];
    }>;
    courses(auth?: string): Promise<{
        courses: {
            id: number;
            title: string;
            caseCount: number;
            subjectCount: number;
            locked: boolean;
        }[];
    }>;
    regions(req: Request, auth?: string): Promise<{
        regions: {
            key: "head" | "neck" | "chest" | "abdomen" | "groin" | "hands" | "legs" | "general";
            label: string;
            caseCount: number;
            cases: Record<string, unknown>[];
        }[];
    }>;
    systems(courseId?: string, auth?: string): Promise<{
        systems: {
            id: number;
            key: string;
            name: string;
            courseId: number;
            courseTitle: string;
            sortOrder: number;
            isActive: boolean;
            iconKey: null;
            caseCount: number;
            locked: boolean;
        }[];
    }>;
    cases(req: Request, system?: string, auth?: string): Promise<{
        cases: {
            favourite: boolean;
            completed: boolean;
            locked: boolean;
            cover: {
                full: string;
                thumb: string;
            } | null;
            id: number;
            title: string;
            slug: string;
            summary: string;
            difficulty: string;
            status: string;
            isPublic: boolean;
            isFree: boolean;
            courseId: number;
            categoryId: number;
            stationType: import("./osce.service").StationType;
            sortOrder: number;
            systemKey: string | null;
            systemName: string | null;
            courseTitle: string | null;
            updatedAt: any;
        }[];
    }>;
    caseBySlug(slug: string, req: Request, auth?: string): Promise<{
        caseData: {
            cast?: Record<string, {
                full: string;
                thumb: string;
            } | null> | undefined;
            summary: {
                connect: {
                    from: string;
                    to: number;
                }[];
                graph: {
                    step: number;
                    title: string;
                    body: string;
                    signs: {
                        id: any;
                        name: any;
                        short: any;
                        category: any;
                    }[];
                }[];
                keyPoints?: string[];
                osceTips?: string[];
            };
            picture?: import("./osce.service").PictureStation;
            scenes: {
                image: {
                    full: string;
                    thumb: string | null;
                    width: number | null;
                    height: number | null;
                    kind: string;
                    mime: string | null;
                } | null;
                flip: {
                    label: string;
                    image: {
                        full: string;
                        thumb: string | null;
                        width: number | null;
                        height: number | null;
                        kind: string;
                        mime: string | null;
                    } | null;
                } | null;
                compare: {
                    label: string;
                    image: {
                        full: string;
                        thumb: string | null;
                        width: number | null;
                        height: number | null;
                        kind: string;
                        mime: string | null;
                    } | null;
                } | null;
                id: string;
                title?: string;
                parent?: string | null;
                media?: string | null;
                hotspots?: import("./osce.service").Hotspot[];
            }[];
            signs: {
                image: {
                    full: string;
                    thumb: string | null;
                    width: number | null;
                    height: number | null;
                    kind: string;
                    mime: string | null;
                } | null;
                compare: {
                    label: string;
                    image: {
                        full: string;
                        thumb: string | null;
                        width: number | null;
                        height: number | null;
                        kind: string;
                        mime: string | null;
                    } | null;
                } | null;
                id: string;
                name: string;
                category: "inspection" | "palpation" | "percussion" | "auscultation" | "symptom";
                region?: string | null;
                media?: string | null;
                short?: string;
                how?: string;
                sound?: string | null;
                body?: string;
                brief?: string;
            }[];
            chain: {
                image: {
                    full: string;
                    thumb: string | null;
                    width: number | null;
                    height: number | null;
                    kind: string;
                    mime: string | null;
                } | null;
                step: number;
                title: string;
                media?: string | null;
                body?: string;
            }[];
            investigations: ({
                title: string;
                image: {
                    full: string;
                    thumb: null;
                    width: null;
                    height: null;
                } | null;
                modality: "ecg" | "cxr" | "echo" | "labs" | "other";
                name?: string;
                group?: string;
                result?: string;
                ref?: import("./osce.service").ContentRef | null;
                media?: string | null;
                findings?: string[];
            } | {
                image: {
                    full: string;
                    thumb: string | null;
                    width: number | null;
                    height: number | null;
                    kind: string;
                    mime: string | null;
                } | null;
                modality: "ecg" | "cxr" | "echo" | "labs" | "other";
                name?: string;
                group?: string;
                result?: string;
                ref?: import("./osce.service").ContentRef | null;
                media?: string | null;
                findings?: string[];
            })[];
            sounds: {
                audio: {
                    title: string;
                    url: string;
                } | null;
                compareAudio: {
                    title: string;
                    url: string;
                } | null;
                id?: string;
                title: string;
                ref?: import("./osce.service").ContentRef | null;
                compareWith?: import("./osce.service").ContentRef | null;
                markers?: Array<{
                    label: string;
                    from: number;
                    to: number;
                }>;
            }[];
            related: Record<string, unknown>[];
            version: number;
            treatment?: Array<{
                group: string;
                items: string[];
            }>;
            practice: {
                checklist: Array<{
                    section: string;
                    items: string[];
                }>;
                questions: Array<{
                    q: string;
                    a: string;
                }>;
            };
            credits?: Record<string, import("./osce.service").ImageCredit>;
            simulation?: Record<string, unknown>;
            clinical_review?: Record<string, unknown>;
        };
        cover: {
            full: string;
            thumb: string | null;
            width: number | null;
            height: number | null;
            kind: string;
            mime: string | null;
        } | null;
        id: number;
        title: string;
        slug: string;
        summary: string;
        difficulty: string;
        status: string;
        isPublic: boolean;
        isFree: boolean;
        courseId: number;
        categoryId: number;
        stationType: import("./osce.service").StationType;
        sortOrder: number;
        systemKey: string | null;
        systemName: string | null;
        courseTitle: string | null;
        updatedAt: any;
    }>;
    progress(auth?: string): Promise<{
        progress: {
            caseId: number;
            slug: string;
            checklist: {};
            favourite: boolean;
            seen: never[];
            completedAt: any;
            updatedAt: any;
        }[];
    }>;
    saveProgress(caseId: number, body: {
        checklist?: Record<string, boolean>;
        seen?: string[];
        completed?: boolean;
        favourite?: boolean;
    }, auth?: string): Promise<{
        saved: boolean;
    }>;
    ecgImage(cardId: number, sig: string | undefined, res: Response): Promise<void>;
    soundAudio(cardId: number, sig: string | undefined, req: Request, res: Response): Promise<void>;
    private sendRangeable;
    media(caseSlug: string, fileName: string, sig: string | undefined, res: Response): Promise<void>;
}
