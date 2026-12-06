export declare function studentVideoRef(stored: unknown): string;
export declare function mirrorVideoKey(value: string): string;
export declare function readsVideoKey(header?: string | string[] | null): boolean;
export declare function studentVideoFields(stored: unknown, asKey: boolean): {
    videoUrl: string;
    videoKey?: string;
};
