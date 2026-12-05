"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.todayKey = void 0;
exports.bumpDaily = bumpDaily;
exports.markOpenDay = markOpenDay;
exports.markPlansOpened = markPlansOpened;
const streak_1 = require("../../modules/xp/streak");
const FIELDS = new Set(['signups', 'came_back', 'opened_plans']);
const todayKey = () => (0, streak_1.localDateKey)(new Date());
exports.todayKey = todayKey;
async function bumpDaily(db, field, n = 1) {
    if (!FIELDS.has(field) || !n)
        return;
    try {
        await db.query(`INSERT INTO analytics_daily (day, ${field}) VALUES (?, ?)
       ON DUPLICATE KEY UPDATE ${field} = ${field} + VALUES(${field})`, [(0, exports.todayKey)(), n]);
    }
    catch {
    }
}
async function markOpenDay(db, userId, row) {
    if (!userId || !row)
        return;
    const today = (0, exports.todayKey)();
    const last = row.last_open_day ? String(row.last_open_day) : '';
    if (last === today)
        return;
    try {
        const [res] = await db.query(`UPDATE student_study_summary
          SET last_open_day = ?, open_days = LEAST(open_days + 1, 65535)
        WHERE user_id = ? AND (last_open_day IS NULL OR last_open_day < ?)`, [today, userId, today]);
        row.last_open_day = today;
        if (res.affectedRows === 1 && Number(row.open_days || 0) === 1)
            await bumpDaily(db, 'came_back');
        row.open_days = Number(row.open_days || 0) + 1;
    }
    catch {
    }
}
async function markPlansOpened(db, userId) {
    if (!userId)
        return;
    try {
        const [res] = await db.query('UPDATE student_study_summary SET first_plans_day = ? WHERE user_id = ? AND first_plans_day IS NULL', [(0, exports.todayKey)(), userId]);
        if (res.affectedRows === 1)
            await bumpDaily(db, 'opened_plans');
    }
    catch {
    }
}
//# sourceMappingURL=analytics-daily.js.map