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
Object.defineProperty(exports, "__esModule", { value: true });
exports.BulkQuizFreeDto = exports.BulkQuizStatusDto = void 0;
const class_validator_1 = require("class-validator");
const class_transformer_1 = require("class-transformer");
class BulkQuizStatusDto {
}
exports.BulkQuizStatusDto = BulkQuizStatusDto;
__decorate([
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ArrayMinSize)(1),
    (0, class_validator_1.ArrayMaxSize)(500),
    (0, class_validator_1.IsInt)({ each: true }),
    (0, class_transformer_1.Type)(() => Number),
    __metadata("design:type", Array)
], BulkQuizStatusDto.prototype, "quizIds", void 0);
__decorate([
    (0, class_validator_1.IsIn)(['active', 'inactive']),
    __metadata("design:type", String)
], BulkQuizStatusDto.prototype, "status", void 0);
class BulkQuizFreeDto {
}
exports.BulkQuizFreeDto = BulkQuizFreeDto;
__decorate([
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ArrayMinSize)(1),
    (0, class_validator_1.ArrayMaxSize)(500),
    (0, class_validator_1.IsInt)({ each: true }),
    (0, class_transformer_1.Type)(() => Number),
    __metadata("design:type", Array)
], BulkQuizFreeDto.prototype, "quizIds", void 0);
__decorate([
    (0, class_validator_1.IsIn)([0, 1]),
    (0, class_transformer_1.Type)(() => Number),
    __metadata("design:type", Number)
], BulkQuizFreeDto.prototype, "isFree", void 0);
//# sourceMappingURL=bulk-quiz-status.dto.js.map