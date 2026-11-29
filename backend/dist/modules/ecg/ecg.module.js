"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.EcgModule = void 0;
const common_1 = require("@nestjs/common");
const auth_module_1 = require("../auth/auth.module");
const ecg_controller_1 = require("./ecg.controller");
const ecg_admin_controller_1 = require("./ecg-admin.controller");
const ecg_service_1 = require("./ecg.service");
const ecg_learn_service_1 = require("./ecg-learn.service");
const ecg_learn_admin_controller_1 = require("./ecg-learn-admin.controller");
let EcgModule = class EcgModule {
};
exports.EcgModule = EcgModule;
exports.EcgModule = EcgModule = __decorate([
    (0, common_1.Module)({
        imports: [auth_module_1.AuthModule],
        controllers: [ecg_controller_1.EcgController, ecg_admin_controller_1.EcgAdminController, ecg_learn_admin_controller_1.EcgLearnAdminController],
        providers: [ecg_service_1.EcgService, ecg_learn_service_1.EcgLearnService],
        exports: [ecg_service_1.EcgService],
    })
], EcgModule);
//# sourceMappingURL=ecg.module.js.map