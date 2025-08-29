"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.database = exports.Database = void 0;
const sqlite3_1 = __importDefault(require("sqlite3"));
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
const DATABASE_PATH = process.env.DATABASE_URL || path_1.default.join(process.cwd(), '../../data/checkout.db');
class Database {
    constructor() {
        this.db = null;
    }
    async connect() {
        if (this.db) {
            return this.db;
        }
        // Ensure the data directory exists
        const dbDir = path_1.default.dirname(DATABASE_PATH);
        if (!fs_1.default.existsSync(dbDir)) {
            fs_1.default.mkdirSync(dbDir, { recursive: true });
        }
        return new Promise((resolve, reject) => {
            this.db = new sqlite3_1.default.Database(DATABASE_PATH, (err) => {
                if (err) {
                    console.error('Error opening database:', err);
                    reject(err);
                }
                else {
                    console.log('Connected to SQLite database:', DATABASE_PATH);
                    resolve(this.db);
                }
            });
        });
    }
    async close() {
        if (!this.db)
            return;
        return new Promise((resolve, reject) => {
            this.db.close((err) => {
                if (err) {
                    console.error('Error closing database:', err);
                    reject(err);
                }
                else {
                    console.log('Database connection closed.');
                    this.db = null;
                    resolve();
                }
            });
        });
    }
    async run(sql, params = []) {
        const db = await this.connect();
        return new Promise((resolve, reject) => {
            db.run(sql, params, function (err) {
                if (err) {
                    console.error('Error executing SQL:', err);
                    reject(err);
                }
                else {
                    resolve(this);
                }
            });
        });
    }
    async get(sql, params = []) {
        const db = await this.connect();
        return new Promise((resolve, reject) => {
            db.get(sql, params, (err, row) => {
                if (err) {
                    console.error('Error executing SQL:', err);
                    reject(err);
                }
                else {
                    resolve(row);
                }
            });
        });
    }
    async all(sql, params = []) {
        const db = await this.connect();
        return new Promise((resolve, reject) => {
            db.all(sql, params, (err, rows) => {
                if (err) {
                    console.error('Error executing SQL:', err);
                    reject(err);
                }
                else {
                    resolve(rows);
                }
            });
        });
    }
}
exports.Database = Database;
exports.database = new Database();
