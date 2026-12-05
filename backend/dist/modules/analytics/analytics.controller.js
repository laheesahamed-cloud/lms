"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AnalyticsController = void 0;
const common_1 = require("@nestjs/common");
const auth_service_1 = require("../auth/auth.service");
const permissions_decorator_1 = require("../auth/permissions.decorator");
const analytics_service_1 = require("./analytics.service");
let AnalyticsController = class AnalyticsController {
    constructor(analytics, authService) {
        this.analytics = analytics;
        this.authService = authService;
    }
    async numbers(authorization, range) {
        await this.authService.requireAdmin(authorization);
        return this.analytics.numbers(range);
    }
    async advice(authorization, body) {
        await this.authService.requireAdmin(authorization);
        return this.analytics.advice(body);
    }
    async tasks(authorization) {
        await this.authService.requireAdmin(authorization);
        return this.analytics.listTasks();
    }
    async addTasks(authorization, body) {
        await this.authService.requireAdmin(authorization);
        return this.analytics.addTasks(body);
    }
    async updateTask(authorization, id, body) {
        await this.authService.requireAdmin(authorization);
        return this.analytics.updateTask(id, body);
    }
    async deleteTask(authorization, id) {
        await this.authService.requireAdmin(authorization);
        return this.analytics.deleteTask(id);
    }
};
exports.AnalyticsController = AnalyticsController;
__decorate([
    (0, common_1.Get)('numbers'),
    __param(0, (0, common_1.Headers)('authorization')),
    __param(1, (0, common_1.Query)('range')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], AnalyticsController.prototype, "numbers", null);
__decorate([
    (0, common_1.Post)('advice'),
    __param(0, (0, common_1.Headers)('authorization')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], AnalyticsController.prototype, "advice", null);
__decorate([
    (0, common_1.Get)('tasks'),
    __param(0, (0, common_1.Headers)('authorization')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AnalyticsController.prototype, "tasks", null);
__decorate([
    (0, common_1.Post)('tasks'),
    __param(0, (0, common_1.Headers)('authorization')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], AnalyticsController.prototype, "addTasks", null);
__decorate([
    (0, common_1.Patch)('tasks/:id'),
    __param(0, (0, common_1.Headers)('authorization')),
    __param(1, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number, Object]),
    __metadata("design:returntype", Promise)
], AnalyticsController.prototype, "updateTask", null);
__decorate([
    (0, common_1.Delete)('tasks/:id'),
    __param(0, (0, common_1.Headers)('authorization')),
    __param(1, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number]),
    __metadata("design:returntype", Promise)
], AnalyticsController.prototype, "deleteTask", null);
exports.AnalyticsController = AnalyticsController = __decorate([
    (0, common_1.Controller)('analytics/admin'),
    (0, permissions_decorator_1.RequirePermissions)('subscriptions.manage', 'reports.view'),
    __metadata("design:paramtypes", [analytics_service_1.AnalyticsService,
        auth_service_1.AuthService])
], AnalyticsController);
//# sourceMappingURL=analytics.controller.js.map