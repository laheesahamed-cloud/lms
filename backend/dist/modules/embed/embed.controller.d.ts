import type { Response } from 'express';
export declare class EmbedController {
    private static readonly YOUTUBE_ID;
    youtube(v: string, k: string, t: string, res: Response): void;
    private harden;
    private frameAncestors;
    private script;
    private page;
}
