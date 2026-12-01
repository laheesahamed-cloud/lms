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
exports.EcgController = void 0;
const common_1 = require("@nestjs/common");
const signed_media_util_1 = require("../../common/utils/signed-media.util");
const auth_service_1 = require("../auth/auth.service");
const ecg_service_1 = require("./ecg.service");
const ecg_learn_service_1 = require("./ecg-learn.service");
let EcgController = class EcgController {
    constructor(svc, authService, learn) {
        this.svc = svc;
        this.authService = authService;
        this.learn = learn;
    }
    baseUrl(req) {
        const host = req.get('host');
        if (host) {
            const proto = req.headers['x-forwarded-proto'] || req.protocol || 'http';
            return `${proto}://${host}`;
        }
        return String(process.env.API_PUBLIC_URL || process.env.APP_PUBLIC_URL || '')
            .trim().replace(/\/api\/?$/, '').replace(/\/+$/, '');
    }
    async learnBundle(req, v, auth) {
        const user = await this.authService.requireStudent(auth);
        const hasPlan = !!(user?.__accessProfile?.hasActiveSubscription ?? user?.hasActiveSubscription);
        const bundle = await this.learn.bundle();
        if (!hasPlan)
            return { version: bundle.version, needsPlan: true };
        if (v && Number(v) === bundle.version)
            return { version: bundle.version, unchanged: true };
        return {
            version: bundle.version,
            home: bundle.home,
            lessons: bundle.lessons,
            images: this.learn.imageUrls(this.baseUrl(req), Object.fromEntries(Object.entries(bundle.imageStamps).filter(([slot]) => !slot.startsWith('real-')))),
        };
    }
    async practice(req, v, auth) {
        const user = await this.authService.requireStudent(auth);
        const hasPlan = !!(user?.__accessProfile?.hasActiveSubscription ?? user?.hasActiveSubscription);
        const pool = await this.learn.practicePool();
        if (!hasPlan)
            return { version: pool.version, needsPlan: true };
        if (v && Number(v) === pool.version)
            return { version: pool.version, unchanged: true };
        return { version: pool.version, cards: await this.learn.resolveCardMedia(this.baseUrl(req), pool.cards) };
    }
    async learnImage(slot, sig, res) {
        if (!(0, signed_media_util_1.isValidMediaSignature)(`ecg-learn:${slot}`, sig))
            throw new common_1.NotFoundException('Image not found');
        const found = await this.learn.imageBytes(slot);
        if (!found)
            throw new common_1.NotFoundException('Image not found');
        res.setHeader('Content-Type', found.mime);
        res.setHeader('Content-Length', String(found.buffer.length));
        res.setHeader('Cache-Control', 'public, max-age=604800, immutable');
        res.setHeader('X-Content-Type-Options', 'nosniff');
        res.end(found.buffer);
    }
    async topics(auth) {
        await this.authService.requireStudent(auth);
        const topics = await this.svc.listTopics();
        return { topics };
    }
    async topic(req, id, auth) {
        await this.authService.requireStudent(auth);
        const data = await this.svc.getTopicWithCards(id);
        if (!data)
            return { topic: null, cards: [] };
        return { ...data, cards: await this.learn.resolveCardMedia(this.baseUrl(req), data.cards) };
    }
    async quiz(count = '10', auth) {
        await this.authService.requireStudent(auth);
        return this.svc.getQuizBatch(Number(count));
    }
};
exports.EcgController = EcgController;
__decorate([
    (0, common_1.Get)('learn'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)('v')),
    __param(2, (0, common_1.Headers)('authorization')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", Promise)
], EcgController.prototype, "learnBundle", null);
__decorate([
    (0, common_1.Get)('practice'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)('v')),
    __param(2, (0, common_1.Headers)('authorization')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", Promise)
], EcgController.prototype, "practice", null);
__decorate([
    (0, common_1.Get)('learn/image/:slot'),
    __param(0, (0, common_1.Param)('slot')),
    __param(1, (0, common_1.Query)('s')),
    __param(2, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], EcgController.prototype, "learnImage", null);
__decorate([
    (0, common_1.Get)('topics'),
    __param(0, (0, common_1.Headers)('authorization')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], EcgController.prototype, "topics", null);
__decorate([
    (0, common_1.Get)('topics/:id'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('id', common_1.ParseIntPipe)),
    __param(2, (0, common_1.Headers)('authorization')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Number, String]),
    __metadata("design:returntype", Promise)
], EcgController.prototype, "topic", null);
__decorate([
    (0, common_1.Get)('quiz'),
    __param(0, (0, common_1.Query)('count')),
    __param(1, (0, common_1.Headers)('authorization')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], EcgController.prototype, "quiz", null);
exports.EcgController = EcgController = __decorate([
    (0, common_1.Controller)('ecg'),
    __metadata("design:paramtypes", [ecg_service_1.EcgService,
        auth_service_1.AuthService,
        ecg_learn_service_1.EcgLearnService])
], EcgController);
//# sourceMappingURL=ecg.controller.js.map