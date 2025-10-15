"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const config_1 = require("./config");
const routes_1 = require("./routes");
const database_1 = require("./lib/database");
const app = (0, express_1.default)();
app.use((0, cors_1.default)({
    origin: config_1.config.clientOrigins,
    credentials: true,
}));
app.use(express_1.default.json());
app.get('/health', (_req, res) => {
    res.json({ status: 'ok' });
});
app.use('/api', (0, routes_1.createRouter)());
app.use((_req, res) => {
    res.status(404).json({ error: 'Not Found' });
});
app.use((err, _req, res, _next) => {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
});
(0, database_1.initDatabase)()
    .then(() => {
    app.listen(config_1.config.port, () => {
        console.log(`API server listening on port ${config_1.config.port}`);
    });
})
    .catch((error) => {
    console.error('Failed to initialize database', error);
    process.exit(1);
});
//# sourceMappingURL=index.js.map