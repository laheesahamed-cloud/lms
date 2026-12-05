import { AuthService } from '../auth/auth.service';
import { AnalyticsService } from './analytics.service';
export declare class AnalyticsController {
    private readonly analytics;
    private readonly authService;
    constructor(analytics: AnalyticsService, authService: AuthService);
    numbers(authorization?: string, range?: string): Promise<{
        range: {
            key: import("./analytics.service").RangeKey;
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
        } & {
            signups: number;
            cameBack: number;
            openedPlans: number;
            paid: number;
            revenue: number;
        })[];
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
    advice(authorization: string | undefined, body: any): Promise<{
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
    tasks(authorization?: string): Promise<{
        id: number;
        title: any;
        why: any;
        col: any;
        source: any;
        createdAt: any;
        doneAt: any;
    }[]>;
    addTasks(authorization: string | undefined, body: any): Promise<any[]>;
    updateTask(authorization: string | undefined, id: number, body: any): Promise<{
        ok: boolean;
        id: number;
    }>;
    deleteTask(authorization: string | undefined, id: number): Promise<{
        ok: boolean;
        id: number;
    }>;
}
