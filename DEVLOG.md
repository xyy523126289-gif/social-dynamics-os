# DEVLOG.md

## TASK-004C

完成：

- Skills 页面改为调用 GET /api/skills
- 删除 getBuiltinSkills() / getAtomicSkills() 依赖
- 熟练度数据来自同一 API，减少请求次数

修改：

- app/skills/page.tsx

结果：

Skills 页面数据源从常量迁移到数据库。

评分：

90/100

---

## TASK-004B

完成：

- GET /api/skills 改为查询数据库
- GET /api/skills/:id 改为查询数据库
- Skill 表增加 category / icon 字段
- 删除所有对 lib/store.ts 的 import

修改：

- app/api/skills/route.ts
- app/api/skills/[id]/route.ts
- lib/db.ts（Schema + Seed）

结果：

API 全部查询数据库，不再依赖常量。

评分：

90/100

---

## TASK-004A

完成：

- Skill Seed
- AtomicSkill Seed

修改：

- lib/db.ts

结果：

数据库首次启动自动初始化。

评分：

85/100
