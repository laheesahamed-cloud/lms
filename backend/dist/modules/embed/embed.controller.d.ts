import type { Response } from 'express';
export declare class EmbedController {
    private static readonly YOUTUBE_ID;
    youtube(id: string, t: string, res: Response): void;
    private harden;
    private frameAncestors;
    private script;
    private page;
}
