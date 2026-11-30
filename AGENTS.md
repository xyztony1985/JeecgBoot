# AGENTS.md

本文件用于指导 AI 在本仓库生成和修改代码的通用约定。脚手架规则见 `docs/scaffold-design.md`，项目定位与使用方式见 `README.md`。

## 代码约定

- Jeecg 复制过来的源码保持 `org.jeecg` 包名；新增公司功能使用公司自己的包；修改 Jeecg 功能直接在原代码中改。

## 硬性要求（每次改代码必须遵守）

### 1. 改功能必须回写设计文档

- 任何功能、接口、表结构、鉴权或配置的变更，**必须同步更新** `docs/` 下对应的设计文档。
- 更新文档时遵守“正文即最新、变更只在尾部”原则：正文永远描述当前最新状态，禁止出现“原来 / 之前 / 现改为 / 应某次需求新增”等变更过程性描述；变更时重写正文中的相关章节，而非打补丁、加括号注释或插“补充说明”小节；被废弃的内容直接删干净，不留“此节已废弃”痕迹；变更记录只追加在文档末尾的 **变更记录** 一节。
- 涉及表结构变更时，同步更新 `db/` 下的建库脚本，全新安装脚本始终保持可用，不新增增量 upgrade 脚本。

### 2. 改完必须测试通过

- 修改了功能逻辑的，必须验证运行时行为：启动服务后实际调用接口验证，或运行 `SmokeE2E/` 下的 E2E 脚本。
- **没有验证就报告“完成”是不允许的。** 无法验证时（如缺环境），必须明确告知用户未验证及原因。

### 3. 记录坑点

- 调试中发现的坑按所属领域记录：脚手架相关记录到 `docs/scaffold-design.md` 的「坑点记录」，通用问题记录到本文件的「坑点清单」。
- 坑点格式：现象 → 原因 → 解决方式。

---

## 工作流约定

1. 改动前先读对应设计文档（`docs/`），确认与既有关键决策不冲突；要推翻决策需先说明并征得同意。
2. 改动保持最小化，遵循现有代码风格（COLA/DDD 风格、Lombok、统一 `Result` 返回包装、Swagger 注解）。
3. 完成定义（Definition of Done）：
   - [ ] 编译通过
   - [ ] 功能已实际验证（接口调用 / E2E）
   - [ ] 设计文档与 SQL 已回写
   - [ ] 新发现的坑点已记录

---

## 坑点清单

- 现象：Spring Boot 4 编译报 `org.springframework.boot.autoconfigure.mongo`、`org.springframework.boot.autoconfigure.quartz` 包不存在。原因：启动类仍排除旧版 `MongoAutoConfiguration`/`QuartzAutoConfiguration`。解决方式：删除相关导入与 `exclude` 项，集成对应能力时按需引入 starter。
- 现象：Spring Boot 4 启动报找不到 `MongoAutoConfiguration`。原因：骨架启动类引用了旧版自动配置类。解决方式：启动类改为 `@SpringBootApplication`，集成 MongoDB 时按需引入 starter。
- 现象：启动报 YAML `mapping values are not allowed here`，位置在 `instanceId: AUTO`。原因：`application-dev.yml` 中残留缩进错误的 Quartz 配置片段。解决方式：从骨架中删除该片段。
- 现象：本地验证时 7001 已被其他 Java 进程占用。原因：历史进程仍在监听。解决方式：生成项目默认端口不变，验证时使用 `--server.port=7002` 等空闲端口，不要直接结束占用进程。
- 现象：Vite 报 `Missing catch or finally clause` 或 `Identifier 'handleDelete' has already been declared`，文件为 `DictItemList.vue`。原因：源前端文件中 `initDragSort` 被截断，后续函数错位并产生重复 `handleDelete`。解决方式：在源前端和生成项目中同时重建 `initDragSort`、删除重复删除函数，并重启 Vite。
- 现象：PowerShell `Start-Process -FilePath pnpm` 报“不是有效的 Win32 应用程序”。原因：PATH 中的 `pnpm` 是 `pnpm.ps1` 脚本。解决方式：后台启动前端时使用 `pnpm.cmd` 的完整路径。
- 现象：前端登录请求打到 mock 数据而不是真实后端。原因：源 `.env.development` 中 `VITE_USE_MOCK = true`。解决方式：源模板改为 `false`；验证时如后端使用非 7001 端口，同步修改 `VITE_PROXY`。
