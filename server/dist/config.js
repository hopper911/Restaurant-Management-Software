"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.config = void 0;
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const fallbackDatabaseUrl = 'postgres://postgres:postgres@localhost:5433/restaurant';
exports.config = {
    databaseUrl: process.env.DATABASE_URL ?? fallbackDatabaseUrl,
    clientOrigins: (process.env.CLIENT_ORIGIN ?? 'http://localhost:5173')
        .split(',')
        .map((origin) => origin.trim())
        .filter(Boolean),
    port: process.env.PORT ? Number(process.env.PORT) : 4000,
};
//# sourceMappingURL=config.js.map