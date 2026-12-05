import { Pool } from 'mysql2/promise';
import { AiService } from '../ai/ai.service';
export type RangeKey = '7' | '30' | '90' | 'all';
type DayTotals = {
    signups: number;
    cameBack: number;
    openedPlans: number;
    paid: number;
    revenue: number;
};
export declare class AnalyticsService {
    private readonly db;
    private readonly ai;
    private trackingSince;
    constructor(db: Pool, ai: AiService);
    numbers(rangeRaw?: string): Promise<{
        range: {
            key: RangeKey;
            days: number | null;
            from: string;
            to: string;
        };
        totals: {
            signups: number;
            cameBack: number;
            openedPlans: number;
            paidStudents: number;
            paidSubscriptions: number;
            revenue: number;
        };
        previous: {
            signups: number;
            cameBack: number;
            openedPlans: number;
            paidStudents: number;
            paidSubscriptions: number;
            revenue: number;
        } | null;
        rates: {
            cameBackPct: number;
            openedPlansPct: number;
            paidOfPlansPct: number;
            paidPct: number;
        };
        perDay: ({
            day: string;
        } & DayTotals)[];
        paidByPlan: {
            plan: string;
            students: number;
        }[];
        tracking: {
            plansSince: string | null;
            cameBackNote: string;
        };
        currency: string;
        ai: {
            ready: boolean;
            label: string;
            model: string;
            source: "settings" | "env";
            error?: undefined;
        } | {
            ready: boolean;
            label: string;
            model: string;
            source: string;
            error: string;
        };
        generatedAt: string;
    }>;
    private trackingSinceDay;
    advice(body: any): Promise<{
        mode: string;
        summary: string;
        steps: {
            title: string;
            why: string;
        }[];
        provider: {
            label: string;
            model: string;
        };
        at: string;
    }>;
    private safeNumbers;
    listTasks(): Promise<{
        id: number;
        title: any;
        why: any;
        col: any;
        source: any;
        createdAt: any;
        doneAt: any;
    }[]>;
    addTasks(body: any): Promise<any[]>;
    updateTask(id: number, body: any): Promise<{
        ok: boolean;
        id: number;
    }>;
    deleteTask(id: number): Promise<{
        ok: boolean;
        id: number;
    }>;
}
export {};
