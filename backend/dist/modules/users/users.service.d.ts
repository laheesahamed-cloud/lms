import { AuthService } from '../auth/auth.service';
import { Pool, PoolConnection } from 'mysql2/promise';
import { PaginationInput } from '../../common/utils/pagination';
import { UserRole } from '../auth/role-permissions';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UpdateUserAccessDto } from './dto/update-user-access.dto';
import { UpdateUserStatusDto } from './dto/update-user-status.dto';
type UserManagementActor = {
    id: number;
    role: UserRole;
    status: string;
};
export declare class UsersService {
    private readonly db;
    private readonly authService?;
    constructor(db: Pool, authService?: AuthService | undefined);
    findAll(actor: UserManagementActor, filters: {
        search?: string;
        status?: string;
        role?: string;
    } & PaginationInput): Promise<{
        id: number;
        fullName: string;
        email: string;
        role: "admin" | "content_editor" | "reviewer" | "tutor" | "finance" | "support" | "staff" | "student";
        status: "active" | "inactive";
        createdAt: string | null;
    }[]>;
    findPage(actor: UserManagementActor, filters: {
        search?: string;
        status?: string;
        role?: string;
        after?: string;
    }): Promise<{
        items: {
            id: number;
            fullName: string;
            email: string;
            role: "admin" | "content_editor" | "reviewer" | "tutor" | "finance" | "support" | "staff" | "student";
            status: "active" | "inactive";
            createdAt: string | null;
        }[];
        next: string | null;
    }>;
    summary(actor: UserManagementActor, today?: string, db?: Pick<Pool, 'query'> | Pick<PoolConnection, 'query'>): Promise<{
        totalUsers: number;
        pendingUsers: number;
        activeUsers: number;
        adminUsers: number;
        studentUsers: number;
        newToday: number;
        newTodayLatest: {
            name: string;
            email: string;
        }[];
    }>;
    listStaff(actor: UserManagementActor): Promise<{
        id: number;
        fullName: string;
        email: string;
        role: "admin" | "content_editor" | "reviewer" | "tutor" | "finance" | "support" | "staff" | "student";
        status: "active" | "inactive";
        createdAt: string | null;
        permissions: ("admin.access" | "content.manage" | "content.review" | "students.manage" | "questions.manage" | "quizzes.manage" | "subscriptions.manage" | "plans.manage" | "settings.manage" | "ai.manage" | "notifications.manage" | "reports.view")[] | null;
        effectivePermissions: ("admin.access" | "content.manage" | "content.review" | "students.manage" | "questions.manage" | "quizzes.manage" | "subscriptions.manage" | "plans.manage" | "settings.manage" | "ai.manage" | "notifications.manage" | "reports.view")[];
    }[]>;
    updateAccess(actor: UserManagementActor, id: number, dto: UpdateUserAccessDto): Promise<{
        id: number;
        fullName: string;
        email: string;
        role: "admin" | "content_editor" | "reviewer" | "tutor" | "finance" | "support" | "staff" | "student";
        status: "active" | "inactive";
        createdAt: string | null;
        permissions: ("admin.access" | "content.manage" | "content.review" | "students.manage" | "questions.manage" | "quizzes.manage" | "subscriptions.manage" | "plans.manage" | "settings.manage" | "ai.manage" | "notifications.manage" | "reports.view")[] | null;
        effectivePermissions: ("admin.access" | "content.manage" | "content.review" | "students.manage" | "questions.manage" | "quizzes.manage" | "subscriptions.manage" | "plans.manage" | "settings.manage" | "ai.manage" | "notifications.manage" | "reports.view")[];
    }>;
    detail(actor: UserManagementActor, id: number): Promise<{
        user: {
            id: number;
            fullName: string;
            email: string;
            role: "admin" | "content_editor" | "reviewer" | "tutor" | "finance" | "support" | "staff" | "student";
            status: "active" | "inactive";
            createdAt: string | null;
        };
        profile: {
            universityCountry: string;
            university: string;
            lastLoginAt: any;
            lastLoginClient: string;
            appDevices: ("ios" | "android")[];
        };
        progress: {
            trackedLessons: number;
            completedLessons: number;
            averageProgress: number;
            lastProgressAt: any;
        };
        subscriptions: {
            id: number;
            planName: string;
            status: string;
            paymentStatus: string;
            startDate: string;
            endDate: string;
            amountPaid: number | null;
        }[];
        attempts: {
            id: number;
            quizId: number;
            quizTitle: string;
            score: number;
            percentage: number;
            passStatus: string;
            submittedAt: any;
        }[];
    }>;
    create(actor: UserManagementActor, createUserDto: CreateUserDto): Promise<{
        ok: boolean;
        id: number;
        fullName: string;
        email: string;
        role: "admin" | "content_editor" | "reviewer" | "tutor" | "finance" | "support" | "staff" | "student";
        status: string;
    }>;
    update(actor: UserManagementActor, id: number, updateUserDto: UpdateUserDto): Promise<{
        id: number;
        fullName: string;
        email: string;
        role: "admin" | "content_editor" | "reviewer" | "tutor" | "finance" | "support" | "staff" | "student";
        status: "active" | "inactive";
        createdAt: string | null;
    } | {
        status: "active" | "inactive";
        role: "admin" | "content_editor" | "reviewer" | "tutor" | "finance" | "support" | "staff" | "student";
        email: string;
        fullName: string;
        ok: boolean;
        id: number;
    }>;
    updateStatus(actor: UserManagementActor, id: number, updateUserStatusDto: UpdateUserStatusDto): Promise<{
        ok: boolean;
        id: number;
        status: string;
    }>;
    delete(actor: UserManagementActor, id: number): Promise<{
        ok: boolean;
        id: number;
    }>;
    private mapUser;
    private mapStaffUser;
    private assignDefaultEntryPlan;
    private assertActiveStaff;
    private canManageStaff;
    private assertCanManageStaffAccess;
    private resolveVisibleRoleFilter;
    private assertCanManageTarget;
    private assertCanAssignRole;
    private assertAnotherActiveAdminExists;
    private logAdminAuditEvent;
}
export {};
