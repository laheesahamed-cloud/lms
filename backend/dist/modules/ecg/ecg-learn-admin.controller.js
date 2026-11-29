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
exports.EcgLearnAdminController = void 0;
const common_1 = require("@nestjs/common");
const auth_service_1 = require("../auth/auth.service");
const ecg_learn_service_1 = require("./ecg-learn.service");
let EcgLearnAdminController = class EcgLearnAdminController {
    constructor(svc, authService) {
        this.svc = svc;
        this.authService = authService;
    }
    async list(req, auth) {
        await this.authService.requireAdmin(auth);
        const data = await this.svc.listAdmin();
        const urls = this.svc.imageUrls(baseUrl(req), Object.fromEntries(data.images.map((i) => [i.slot, { ts: i.stamp, file: i.file }])));
        return { ...data, images: data.images.map((i) => ({ ...i, url: urls[i.slot] })) };
    }
    async reorder(body, auth) {
        await this.authService.requireAdmin(auth);
        return this.svc.reorder(body?.slugs);
    }
    async saveHome(body, auth) {
        await this.authService.requireAdmin(auth);
        return this.svc.saveHome(body?.home);
    }
    async importAll(body, auth) {
        await this.authService.requireAdmin(auth);
        return this.svc.importAll(body || {});
    }
    async saveImage(slot, body, auth) {
        await this.authService.requireAdmin(auth);
        return this.svc.saveImage(slot, body?.dataUrl);
    }
    async get(slug, auth) {
        await this.authService.requireAdmin(auth);
        return this.svc.getAdmin(slug);
    }
    async save(slug, body, auth) {
        await this.authService.requireAdmin(auth);
        return this.svc.saveLesson(slug, body || {});
    }
    async toggle(slug, body, auth) {
        await this.authService.requireAdmin(auth);
        return this.svc.setActive(slug, body?.is_active !== false);
    }
};
exports.EcgLearnAdminController = EcgLearnAdminController;
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Headers)('authorization')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], EcgLearnAdminController.prototype, "list", null);
__decorate([
    (0, common_1.Put)('reorder'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Headers)('authorization')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], EcgLearnAdminController.prototype, "reorder", null);
__decorate([
    (0, common_1.Put)('home'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Headers)('authorization')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], EcgLearnAdminController.prototype, "saveHome", null);
__decorate([
    (0, common_1.Post)('import'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Headers)('authorization')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], EcgLearnAdminController.prototype, "importAll", null);
__decorate([
    (0, common_1.Put)('images/:slot'),
    __param(0, (0, common_1.Param)('slot')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Headers)('authorization')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, String]),
    __metadata("design:returntype", Promise)
], EcgLearnAdminController.prototype, "saveImage", null);
__decorate([
    (0, common_1.Get)(':slug'),
    __param(0, (0, common_1.Param)('slug')),
    __param(1, (0, common_1.Headers)('authorization')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], EcgLearnAdminController.prototype, "get", null);
__decorate([
    (0, common_1.Put)(':slug'),
    __param(0, (0, common_1.Param)('slug')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Headers)('authorization')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, String]),
    __metadata("design:returntype", Promise)
], EcgLearnAdminController.prototype, "save", null);
__decorate([
    (0, common_1.Patch)(':slug/toggle'),
    __param(0, (0, common_1.Param)('slug')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Headers)('authorization')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, String]),
    __metadata("design:returntype", Promise)
], EcgLearnAdminController.prototype, "toggle", null);
exports.EcgLearnAdminController = EcgLearnAdminController = __decorate([
    (0, common_1.Controller)('admin/ecg/learn'),
    __metadata("design:paramtypes", [ecg_learn_service_1.EcgLearnService,
        auth_service_1.AuthService])
], EcgLearnAdminController);
function baseUrl(req) {
    const host = req.get('host');
    if (host) {
        const proto = req.headers['x-forwarded-proto'] || req.protocol || 'http';
        return `${proto}://${host}`;
    }
    return String(process.env.API_PUBLIC_URL || process.env.APP_PUBLIC_URL || '')
        .trim().replace(/\/api\/?$/, '').replace(/\/+$/, '');
}
//# sourceMappingURL=ecg-learn-admin.controller.js.map