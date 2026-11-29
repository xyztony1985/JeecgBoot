# AGENTS.md

## 项目定位

当前仓库是元项目：本身可独立运行，同时作为脚手架来源生成可独立运行的应用。通用能力在本项目内迭代，新生成的主应用会持续获得这些能力；新增通用能力时先改本项目，再重新生成主应用。

- 主应用：完整前后端系统，包含登录、菜单、用户、组织、角色等通用功能；当前脚手架生成此类型。
- 子应用：具体业务开发工程，复用主应用通用能力；生成能力在后续迭代中确定。

## 硬性要求（每次改代码必须遵守）

### 1. 改功能必须回写设计文档

- 任何功能/接口/表结构/鉴权/配置的变更，**必须同步更新** `docs/` 下对应的文档（如 `openapi-design.md`、`oauth2-integration-guide.md`）。
- 更新文档时，遵守"正文即最新、变更只在尾部"原则：正文永远描述当前最新状态，禁止出现"原来 / 之前 / 现改为 / 应某次需求新增"等变更过程性描述；变更时重写正文中的相关章节（而非打补丁、加括号注释、插"补充说明"小节）；被废弃的内容直接删干净，不留"此节已废弃"痕迹；变更记录只追加在文档末尾的 **变更记录** 一节
- 涉及表结构变更时，同步更新 `db/` 下的建库脚本（`open2_tables.sql` 始终保持全新安装可用，不新增增量 upgrade 脚本）。

### 2. 改完必须测试通过

- 修改了功能逻辑的，必须验证运行时行为：启动服务后实际调用接口验证，或运行 `SmokeE2E/` 下的 E2E 脚本。
- **没有验证就报告"完成"是不允许的。** 无法验证时（如缺环境），必须明确告知用户未验证及原因。

### 3. 记录坑点

- 调试中发现的坑（框架拦截行为、环境地址错误、配置陷阱、依赖版本问题等），必须记录到本文件的 **"坑点清单"** 一节，避免重复踩坑。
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

- 现象：脚手架覆盖大目录时报 `safe-delete ... ETIMEDOUT` 或 `SAFE_DELETE_BULK_CONFIRM_REQUIRED`。原因：IDE 安全删除扩展会拦截 `fs.rm -Recursive`，逐项 `unlink` 超过 2000 个文件也会触发批量确认阈值。解决方式：脚手架改为复制时按相对路径排除目录；在 IDE 内重建大目录时先用 PowerShell `Remove-Item -Recurse -Force` 清理，再生成。
- 现象：生成结果出现 `api/jeecg-server-cloud/jeecg-server-cloud/...` 这类重复嵌套目录。原因：递归复制时对已经进入子目录的 `dest` 再次应用了基于根目录的完整相对路径。解决方式：`copyTree` 固定根 `dest`，递归只传递源侧 `prefix`，基于根目录计算目标路径。
- 现象：管道输入时 `readline.question` 只响应前两个问题便结束。原因：stdin 一次性输入的行在后续 `question` 注册前已被读取并触发 `end`。解决方式：使用 `readline` 的异步迭代器统一创建 prompter，兼容管道输入与真实终端交互。
- 现象：扁平化生成后 Maven 找不到 base-core、system-api、airag 等内部构件。原因：这些工程不再复制到生成项目。解决方式：先安装 `cssz-boot-parent` 与 `cssz-boot-base` 到本地 Maven 仓库或私服，由 `cssz-boot/main-api/pom.xml` 的外部依赖链解析。
- 现象：从 `src` 子目录复制启动器后，`application.yml` 的端口和应用名没有替换。原因：递归相对路径缺少 `src/` 前缀，配置路径判断未命中。解决方式：内容转换时传入 `path.join('src', relPath)`。
- 现象：本地启动报 Nacos 占位符未替换。原因：骨架中的 `@config.*@` 需要实际值。解决方式：脚手架生成时直接把 Nacos 参数写入 `application.yml`；无 Nacos 环境用启动参数禁用。
- 现象：`cssz-boot/main-api` 的积木报表 starter 在 JeecgBoot 3.9.6 下无法解析。原因：骨架原先使用 `spring-boot3-starter`。解决方式：骨架 POM 直接改为 `spring-boot4-starter`，脚手架复制 POM 时不再做名称映射。
- 现象：`application-dev.yml` 中的 `${infra.*}` 占位符无来源。原因：`cssz-boot/main-api` 原先没有 `config/infra.yml`。解决方式：在骨架中补充 `config/infra.yml` 并由 `application.yml` 导入，脚手架写入实际连接参数。
- 现象：Spring Boot 4 编译报 `org.springframework.boot.autoconfigure.mongo`、`org.springframework.boot.autoconfigure.quartz` 包不存在。原因：启动类仍排除旧版 `MongoAutoConfiguration`/`QuartzAutoConfiguration`。解决方式：删除相关导入与 `exclude` 项，集成对应能力时按需引入 starter。
- 现象：Spring Boot 4 启动报找不到 `MongoAutoConfiguration`。原因：骨架启动类引用了旧版自动配置类。解决方式：启动类改为 `@SpringBootApplication`，集成 MongoDB 时按需引入 starter。
- 现象：启动报 YAML `mapping values are not allowed here`，位置在 `instanceId: AUTO`。原因：`application-dev.yml` 中残留缩进错误的 Quartz 配置片段。解决方式：从骨架中删除该片段。
- 现象：本地验证时 7001 已被其他 Java 进程占用。原因：历史进程仍在监听。解决方式：生成项目默认端口不变，验证时使用 `--server.port=7002` 等空闲端口，不要直接结束占用进程。
- 现象：Vite 报 `Missing catch or finally clause` 或 `Identifier 'handleDelete' has already been declared`，文件为 `DictItemList.vue`。原因：源前端文件中 `initDragSort` 被截断，后续函数错位并产生重复 `handleDelete`。解决方式：在源前端和生成项目中同时重建 `initDragSort`、删除重复删除函数，并重启 Vite。
- 现象：PowerShell `Start-Process -FilePath pnpm` 报“不是有效的 Win32 应用程序”。原因：PATH 中的 `pnpm` 是 `pnpm.ps1` 脚本。解决方式：后台启动前端时使用 `pnpm.cmd` 的完整路径。
- 现象：前端登录请求打到 mock 数据而不是真实后端。原因：源 `.env.development` 中 `VITE_USE_MOCK = true`。解决方式：源模板改为 `false`；验证时如后端使用非 7001 端口，同步修改 `VITE_PROXY`。
