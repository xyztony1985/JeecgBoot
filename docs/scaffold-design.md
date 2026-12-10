# 项目脚手架设计方案

## 1. 目标

在当前 JeecgBoot 仓库内提供一个可重复执行的 Node.js CLI，用于从现有代码快速生成独立的新项目。生成结果采用精简目录：

```text
<project>/
├── main-api/     # 单模块微服务后端：jeecg-system-biz 展开，并合入 cssz-boot/main-api 启动骨架
├── db/           # 数据库脚本，与 main-api 平行
├── main-web/     # 前端工程：从 jeecgboot-vue3 复制得到
├── readme.md     # 生成项目的说明文档
└── AGENTS.md     # 生成项目的协作约束
```

`main-api/` 不是一个多模块 Maven 聚合工程。`jeecg-system-biz` 的 `src` 直接展开为 `main-api/src`，`cssz-boot/main-api` 的启动类、配置和资源合并进同一棵源码树。`main-api/pom.xml` 直接复制 `cssz-boot/main-api/pom.xml`，只做少量替换，不再从 JeecgBoot 根 POM 合并依赖。

## 2. 元项目定位

当前仓库是元项目：它本身可以独立运行，同时也是生成独立应用的源码来源。通用能力在本项目内迭代，脚手架从本项目读取代码与配置，生成可以脱离仓库运行的应用。

应用分为两类：

| 应用类型 | 定位 | 当前状态 |
| --- | --- | --- |
| 主应用 | 完整前后端系统，包含登录、菜单、用户、组织、角色等通用功能，可独立运行 | 脚手架当前生成的应用类型 |
| 子应用 | 具体业务开发工程，复用主应用的通用功能 | 规划中，生成能力尚未实现 |

主应用承载通用能力的基线。未来在本项目内新增或增强的通用功能，会随下一次脚手架执行进入新生成的主应用。子应用的目录结构、依赖方式和复用边界待后续确认后再纳入脚手架。

## 3. 已确认决策

| 决策项 | 结论 |
| --- | --- |
| 项目定位 | 当前仓库是元项目：自身可运行，也是主应用和子应用的生成来源 |
| 当前生成目标 | 生成主应用；子应用生成作为后续规划，尚未实现 |
| 包名策略 | Jeecg 源码保持 `org.jeecg`，脚手架不替换包名；新增公司功能使用公司自己的包，修改 Jeecg 功能直接在原代码中改 |
| 配置策略 | 主应用不提供端口与环境信息的灵活配置，向导只询问输出目录和应用显示名 |
| 应用标识 | 固定为 `main-app`，与输出目录无关；`main-api/`、`main-web/` 等直接写入输出目录 |
| 应用显示名 | 独立输入，默认 `主应用`，不从输出目录名推导 |
| 后端运行形态 | 只支持微服务模式，不再提供单体模式 |
| 默认输出目录 | `generated/main-app`，相对当前工作目录解析 |
| 脚手架技术 | Node.js CLI，放在仓库 `scaffold/` 目录，该目录自带 `package.json`，在其中执行 `pnpm create-main-app` |
| 生成策略 | 纯复制裁剪：复制源目录、合并启动骨架、替换少量文本 |
| 后端结构 | `main-api/` 主体为 `jeecg-system-biz` 展开，不再保留 `jeecg-boot-base-core`、`jeecg-boot-module`、`jeecg-module-system`、`jeecg-server-cloud` 等子模块目录 |
| 启动骨架 | 使用 `cssz-boot/main-api`，启用 Nacos、`jeecg-boot-starter-cloud` 与 Feign |
| 配置结构 | `cssz-boot/main-api/src/main/resources` 与 `jeecg-system-cloud-start` 保持一致：按职责拆分 `infra.yml`/`jeecg.yml`/`biz-main-app.yml`，按场景拆分 `local`/`dev`/`test` profile；脚手架仅从 `cssz-boot/main-api` 读取配置 |
| POM 方案 | 直接使用 `cssz-boot/main-api/pom.xml`，只改 `artifactId`、`name`、`description`，并移除本地 parent `relativePath` |
| 公共基础包 | `com.cssz.boot:cssz-boot-base:2.0.0` 作为外部 Maven 依赖，源码不复制 |
| db 目录 | `jeecg-boot/db/` 复制到生成项目外层 `db/`，与 `main-api/` 平行 |
| 参数输入 | 交互式询问并提供默认值；同时提供非交互参数用于脚本化验证和批量生成 |

## 4. 使用方式

在 `scaffold/` 目录执行：

```bash
pnpm create-main-app
```

常用非交互方式：

```bash
node scaffold/cli.mjs --defaults --output ../generated/demo
```

输出目录支持相对路径和绝对路径。默认值 `generated/main-app` 是相对路径，执行时按当前工作目录解析；脚手架不硬编码绝对路径。

查看帮助：

```bash
pnpm create-main-app:help
```

参数说明：

| 参数 | 说明 |
| --- | --- |
| `--defaults` | 跳过交互，使用全部默认值 |
| `--output <dir>` | 指定输出目录，支持相对路径和绝对路径；相对路径按当前工作目录解析 |
| `--force` | 输出目录非空时允许覆盖 |
| `--help` | 显示帮助 |

交互式参数及默认值：

| 参数 | 默认值 | 说明 |
| --- | --- | --- |
| 输出目录 | `generated/main-app` | 相对当前工作目录解析；不允许输出到源工程内部；仅决定文件放置位置，不影响生成文件内容 |
| 应用显示名 | `主应用` | 与输出目录无关；写入前端 `.env`、POM `name`/`description` 和生成项目 `readme.md` |

主应用不提供端口和环境信息的灵活配置，脚手架使用以下固定值并写入生成文件：

| 配置项 | 固定值 | 写入位置 |
| --- | --- | --- |
| 后端端口 | `7001` | `main-api/src/main/resources/application.yml` |
| 后端 context-path | `/` | `main-api/src/main/resources/application.yml` |
| 前端端口 | `3100` | `main-web/.env` |
| MySQL | `127.0.0.1:3306/jeecg-boot`，`root/root` | `main-api/src/main/resources/config/infra.yml` |
| Redis | `127.0.0.1:6379`，空密码 | `main-api/src/main/resources/config/infra.yml` |
| Nacos | `10.122.39.1:8848`，`DEFAULT_GROUP` | `main-api/src/main/resources/application-dev.yml`、`application-test.yml` |

## 5. 实现结构

```text
scaffold/
├── cli.mjs              # CLI 入口：问答、复制、替换、生成文档
└── package.json         # 脚手架脚本：pnpm create-main-app / pnpm create-main-app:help
docs/scaffold-design.md  # 本方案文档
```

脚手架从自身位置向上定位仓库根目录，不依赖当前工作目录。源目录固定为：

- 后端业务主体：`jeecg-boot/jeecg-module-system/jeecg-system-biz/`
- 启动骨架：`cssz-boot/main-api/`
- 公共基础包：`cssz-boot/base/`（仅作为依赖来源，不复制源码）
- 数据库脚本：`jeecg-boot/db/`
- 前端：`jeecgboot-vue3/`

生成项目依赖的外部 Maven 构件：

- `com.cssz.boot:cssz-boot-parent:2.0.0`
- `com.cssz.boot:cssz-boot-base:2.0.0`
- `org.jeecgframework.boot3:jeecg-boot-parent:3.9.6`

## 6. 后端复制、合并与裁剪

### 6.1 源码与 POM 合并

| 源路径 | 目标路径 | 用途 |
| --- | --- | --- |
| `jeecg-system-biz/src/` | `main-api/src/` | 后端业务源码与资源主体 |
| `cssz-boot/main-api/src/` | `main-api/src/` | 启动类、`application.yml`、`application-dev.yml`、`config/infra.yml`、日志配置 |
| `cssz-boot/main-api/pom.xml` | `main-api/pom.xml` | 直接作为生成项目 POM |

启动骨架源码复制到业务源码之后，同名文件以 `cssz-boot/main-api` 为准。`cssz-boot/main-api/src/main/resources/config/infra.yml` 由脚手架维护，集中保存 MySQL、Redis、RabbitMQ 连接信息。

`SystemApplication.main` 捕获启动异常后执行 `System.exit(1)`。`codegenerate-1.6.0.jar` 在静态初始化中创建了非守护的授权校验线程，启动失败时 main 线程虽已结束，JVM 仍被该线程挂住；强制退出确保端口占用等失败场景能立即结束进程。

### 6.2 POM 转换

`main-api/pom.xml` 直接复制 `cssz-boot/main-api/pom.xml`，只做以下替换：

- 删除 `<relativePath>../parent/pom.xml</relativePath>`，使 parent 从 Maven 仓库解析。
- `artifactId` 改为 `main-app-api`。
- `name` 改为 `<displayName> API`。
- `description` 改为 `<displayName> API`。

不再合并 JeecgBoot 根 POM 的 dependencyManagement、profiles、repositories 或依赖。POM 从原来的 861 行缩减为约 94 行。

`cssz-boot/parent/pom.xml` 继承 `jeecg-boot-parent:3.9.6`，通过空 `<relativePath/>` 从 Maven 仓库解析父 POM；`cssz-boot/main-api/pom.xml` 已直接使用 `jimureport-spring-boot4-starter` 与 `jimubi-spring-boot4-starter`。

### 6.3 配置文件处理

配置骨架已与 `jeecg-boot/jeecg-server-cloud/jeecg-system-cloud-start` 对齐，按职责和场景拆分：

| 文件 | 职责 |
| --- | --- |
| `application.yml` | 端口、应用名、默认场景 |
| `application-local.yml` | 纯本地场景：关闭 Nacos，从 classpath 加载 `infra.yml`、`jeecg.yml`、`biz-main-app.yml`、`local-override.yml` |
| `application-dev.yml` | 开发场景：共享 Nacos，服务发现分组按开发机主机名隔离 |
| `application-test.yml` | 测试场景：共享 Nacos，服务发现分组固定 |
| `config/infra.yml` | 基础设施连接参数基线：local 场景从 classpath 直接加载；dev/test 及线上各环境把本文件导入 Nacos，再按目标环境修改连接参数 |
| `config/jeecg.yml` | Jeecg 官方框架配置，数据源与 Redis 引用 `infra.*` 插值 |
| `config/biz-main-app.yml` | 主应用业务差异配置 |
| `config/local-override.yml` | 本地专用覆盖，不上传 Nacos |
| `config/liteflow.el.xml` | 本地占位流程规则 |
| `jeecg/jeecg_config.properties`、`jeecg/jeecg_database.properties` | 代码生成器配置 |

脚手架的文本替换：

| 文件 | 替换内容 |
| --- | --- |
| `application.yml` | 应用名改为 `main-app-system`，端口改为固定 `7001`，context-path 改为 `/` |
| `application-dev.yml`、`application-test.yml` | Nacos `server-addr` 固定为 `10.122.39.1:8848` |
| `config/infra.yml` | 写入固定 MySQL、Redis 连接参数 |
| `jeecg_database.properties` | 写入 JDBC URL、账号、密码、库名 |
| `jeecg_config.properties` | `project_path` 改为 `.` |

不再使用旧骨架的 `@config.*@` 占位符，也不再把 `enabled: false` 全局替换为 `true`：`local` 场景的 Nacos 关闭状态是刻意设计，必须保留。默认场景为 `dev`，使用线上共享基础设施。

### 6.4 不复制的工程

以下工程不再复制到生成项目：

- `jeecg-boot-base-core/`
- `jeecg-boot-module/`
- `jeecg-module-system/`（作为目录整体）
- `jeecg-server-cloud/`（作为目录整体）
- `jeecg-module-demo/`
- `cssz-boot/base/`（作为源码目录）
- gateway、nacos、visual 等辅助模块

这些工程的 Maven 依赖由 `cssz-boot-parent` 与 `cssz-boot-base` 提供的外部依赖链解析。`cssz-boot-parent` 和 `cssz-boot-base` 必须先安装到本地 Maven 仓库或私服。

### 6.5 通用排除规则

统一排除 `target/`、`node_modules/`、`dist/`、`.git/`、`.idea/`、`.vscode/`、`coverage/`、`.cache/`、`*.log`、`.env.local`、`.env.*.local`。

### 6.6 文件属性保留

纯复制文件保留源文件的权限、访问时间和修改时间；内容发生替换的文件使用新的修改时间。目录的访问权限、访问时间和修改时间也在复制完成后恢复为源目录值。

文件系统创建时间（`birthtime`）无法跨平台可靠写入，脚手架不保证该属性一致；可设置的 `atime`、`mtime` 和权限会保留。

## 7. db 与前端复制清单

- `jeecg-boot/db/` 整目录复制到生成项目根目录 `db/`，与 `main-api/` 平行。
- `jeecgboot-vue3/` 整目录复制到 `main-web/`。
- `main-web/` 保留 `pnpm-lock.yaml`，保证依赖版本可复现。
- `main-web/` 按通用排除规则排除构建产物、依赖目录和本地环境文件。

## 8. 参数替换清单

| 参数 | 替换位置 | 说明 |
| --- | --- | --- |
| Java 包名 | 不处理 | Jeecg 源码包保持 `org.jeecg`；新增公司功能使用公司自己的包 |
| 应用标识 | `main-web/package.json` 的 `name`、`main-api/pom.xml` 的 `artifactId`、Spring `application.name`、`main-web/.env` 的 `VITE_GLOB_APP_SHORT_NAME`、生成文档 | 固定为 `main-app`，与输出目录无关；前端包名为 `main-app-web`，后端为 `main-app-api` |
| 应用显示名 | `main-web/.env` 的 `VITE_GLOB_APP_TITLE`、POM `name`/`description`、生成项目 `readme.md` 标题 | 与输出目录名无关；不影响应用标识、artifactId、Spring 应用名或前端包名 |
| 后端端口 | `src/main/resources/application.yml` | 默认 `7001` |
| context-path | `src/main/resources/application.yml`、前端开发代理、生产环境 API 前缀 | 默认 `/` |
| MySQL | `src/main/resources/config/infra.yml` | 写入 `infra.mysql.*` |
| Redis | `src/main/resources/config/infra.yml` | 写入 `infra.redis.*` |
| Nacos | `src/main/resources/application.yml` | 地址、分组、命名空间、身份和开关 |

## 9. 生成项目文档

脚手架在输出根目录生成：

- `readme.md`：工程结构、启动命令、配置项位置、重新生成方式。
- `AGENTS.md`：生成项目的协作约束、目录说明、生成约束和坑点清单。

生成项目不复制源仓库的 `.git`，不自动执行 `git init`、`pnpm install` 或 Maven 构建。

## 10. 已知简化

- 后端只展开 `jeecg-system-biz` 与 `cssz-boot/main-api` 启动骨架，内部 Maven 模块不再以源码形式存在。
- `cssz-boot-parent` 与 `cssz-boot-base` 作为外部 Maven 构件使用，源码不复制进生成项目。
- 构建依赖来自本地 Maven 仓库或私服；离线且缺少对应构件时无法完成编译。
- Maven groupId 保持 `org.jeecgframework.boot3`，不要随意替换框架 groupId。
- Jeecg 源码包名保持 `org.jeecg`，脚手架不替换；新增公司功能使用公司自己的包，修改 Jeecg 功能直接在原代码中改。
- 业务配置由 Nacos 管理，脚手架只写入 Nacos 连接参数和连接身份；本地验证可禁用 Nacos。
- 原生 `jeecg-server-cloud/jeecg-system-cloud-start` 的 local/dev/test 场景配置见 `docs/microservice-config.md`；脚手架生成的主应用不使用该启动工程。
- 生成过程是文件复制和文本转换，不保留源仓库 Git 历史。
- 当前脚手架只生成主应用；子应用生成尚未实现，其结构和复用方式在后续迭代中确定。

## 11. 验证方式

准备外部依赖：

```bash
mvn -f cssz-boot/parent/pom.xml install -DskipTests
mvn -f cssz-boot/base/pom.xml install -DskipTests "-Dmaven.javadoc.skip=true"
```

脚手架代码验证：

```bash
node --check scaffold/cli.mjs
```

生成与构建验证：

```bash
node scaffold/cli.mjs --defaults
mvn -f generated/main-app/main-api/pom.xml -DskipTests package
```

本地运行验证（默认 `dev` 场景，使用线上共享基础设施；如 7001 被占用可改端口）：

```bash
java "-Dfile.encoding=utf-8" -jar generated/main-app/main-api/target/main-app-api-2.0.0.jar --server.port=7002
```

命令写为单行以兼容 PowerShell。若需在本机独立开发且不依赖外部服务，使用 `local` 场景并确保本机 MySQL、Redis 已启动：

```bash
java "-Dfile.encoding=utf-8" -jar generated/main-app/main-api/target/main-app-api-2.0.0.jar --spring.profiles.active=local
```

访问：

```text
http://127.0.0.1:7002/doc.html
http://127.0.0.1:7002/v3/api-docs
```

前端验证：

```bash
cd generated/main-app/main-web
pnpm install
pnpm dev
```

前端默认使用真实后端，开发代理指向 `http://localhost:7001`。如后端改用其他端口，需同步修改 `main-web/.env.development` 的 `VITE_PROXY`。验证地址为前端首页与代理接口：

```text
http://127.0.0.1:3100/
http://127.0.0.1:3100/api/doc.html
```

检查要点：

- 生成 `main-api/`、`db/`、`main-web/`、`readme.md`、`AGENTS.md`。
- `main-api/` 只有 `src/` 和 `pom.xml`，不再有子模块目录。
- `main-api/pom.xml` 约 94 行，无 `<modules>`、无 `<packaging>pom</packaging>`，包含 `cssz-boot-base`、`jeecg-boot-starter-cloud` 与 `spring-boot-maven-plugin`。
- 合入 `SystemApplication`，保留 `@EnableFeignClients`。
- `application.yml` 中默认场景为 `dev`，`application-dev.yml`、`application-test.yml` 的 Nacos 地址为 `10.122.39.1:8848`。
- 默认输出目录为相对路径 `generated/main-app`，运行时按当前工作目录解析。
- Jeecg 源码路径保持 `main-api/src/main/java/org/jeecg/`，未做包名替换。
- MySQL、Redis 参数写入 `config/infra.yml`，供 `local` 场景从 classpath 加载。
- 打包成功，启动日志出现 `Started SystemApplication`，`doc.html` 与 `v3/api-docs` 返回 200。
- `main-web/.env.development` 中 `VITE_USE_MOCK = false`，前端走真实后端代理。

## 12. 坑点记录

- 现象：脚手架覆盖大目录时报 `safe-delete ... ETIMEDOUT` 或 `SAFE_DELETE_BULK_CONFIRM_REQUIRED`。原因：IDE 安全删除扩展会拦截 `fs.rm -Recursive`，逐项 `unlink` 超过 2000 个文件也会触发批量确认阈值。解决方式：脚手架改为复制时按相对路径排除目录；在 IDE 内重建大目录时先用 PowerShell `Remove-Item -Recurse -Force` 清理，再生成。
- 现象：生成结果出现 `api/jeecg-server-cloud/jeecg-server-cloud/...` 这类重复嵌套目录。原因：递归复制时对已经进入子目录的 `dest` 再次应用了基于根目录的完整相对路径。解决方式：`copyTree` 固定根 `dest`，递归只传递源侧 `prefix`，基于根目录计算目标路径。
- 现象：管道输入时 `readline.question` 只响应前两个问题便结束。原因：stdin 一次性输入的行在后续 `question` 注册前已被读取并触发 `end`。解决方式：使用 `readline` 的异步迭代器统一创建 prompter，兼容管道输入与真实终端交互。
- 现象：扁平化生成后 Maven 找不到 base-core、system-api、airag 等内部构件。原因：这些工程不再复制到生成项目。解决方式：先安装 `cssz-boot-parent` 与 `cssz-boot-base` 到本地 Maven 仓库或私服，由 `cssz-boot/main-api/pom.xml` 的外部依赖链解析。
- 现象：从 `src` 子目录复制启动器后，`application.yml` 的端口和应用名没有替换。原因：递归相对路径缺少 `src/` 前缀，配置路径判断未命中。解决方式：内容转换时传入 `path.join('src', relPath)`。
- 现象：本地启动报 Nacos 占位符未替换。原因：骨架中的 `@config.*@` 需要实际值。解决方式：脚手架生成时直接把 Nacos 参数写入 `application.yml`；无 Nacos 环境用启动参数禁用。
- 现象：`cssz-boot/main-api` 的积木报表 starter 在 JeecgBoot 3.9.6 下无法解析。原因：骨架原先使用 `spring-boot3-starter`。解决方式：骨架 POM 直接改为 `spring-boot4-starter`，脚手架复制 POM 时不再做名称映射。
- 现象：`application-dev.yml` 中的 `${infra.*}` 占位符无来源。原因：`cssz-boot/main-api` 原先没有 `config/infra.yml`。解决方式：在骨架中补充 `config/infra.yml` 并由 `application.yml` 导入，脚手架写入实际连接参数。
- 现象：向导式输入时输入内容再按退格，会删掉前面的字段描述。原因：提示文本用 `process.stdout.write` 手工输出，readline 不知道 prompt，退格重绘时按空 prompt 清理整行。解决方式：使用 `rl.setPrompt()` + `rl.prompt()` 让 readline 管理提示文本。
- 现象：脚手架复制后，纯复制文件的修改时间变成生成时间、权限被重置。原因：`fs.copyFile()` 只复制内容，默认不保留 `atime`、`mtime` 和权限；内容未变化的文本文件若走 `writeFile` 也会刷新时间。解决方式：新增 `copyFilePreservingMetadata()`，复制后 `chmod()` + `utimes()` 恢复权限与时间；文本文件转换前后内容一致时按纯复制处理；目录属性在复制完成后统一恢复；`birthtime` 无法跨平台可靠写入，不保证一致。
- 现象：输出目录输入 `aaa` 后，`web/package.json` 的 `name`、POM `artifactId`、Spring 应用名等随目录名变化。原因：应用标识由输出目录名推导，把文件放置位置和文件内容耦合。解决方式：应用标识固定为 `main-app`，输出目录只决定文件写到哪里，不参与任何文本替换。
- 现象：在 PowerShell 执行生成的启动命令 `java -Dfile.encoding=utf-8 -jar ...` 报“找不到或无法加载主类 .encoding=utf-8”。原因：PowerShell 会把未加引号的 `-D...=...` 拆开，java 只收到 `.encoding=utf-8` 并当作主类名。解决方式：写成 `java "-Dfile.encoding=utf-8" -jar ...`；双引号在 bash 和 PowerShell 下都有效，脚手架生成的 readme 同步采用该写法。
- 现象：端口占用等启动失败打印 `APPLICATION FAILED TO START` 后，进程不退出、仍持续刷 Nacos 重连日志。原因：`codegenerate-1.6.0.jar` 的 `CodeConfigProperties` 在静态初始化中 `new Thread(...).start()` 创建非守护的授权校验线程（先 sleep 20 天），main 线程结束后 JVM 仍被该线程挂住。解决方式：在骨架 `SystemApplication.main` 中 try-catch 启动异常并 `System.exit(1)`；第三方加密 jar 无法直接修改，用启动兜底覆盖所有启动失败场景。
- 现象：按生成的 `readme.md` 裸命令启动，因 `jeecg-boot-nacos` 无法解析、`NacosServiceRegistry.register` 抛 `ErrCode:-401` 导致启动中止。原因：旧骨架把 Nacos 写死为 Docker 服务名，本地裸命令会尝试连不可达的 Nacos。解决方式：配置骨架改为按场景分 profile，默认 `dev` 使用固定地址 `10.122.39.1:8848` 的线上共享基础设施；本地独立开发改用 `local` 场景（关闭 Nacos、从 classpath 加载配置）；命令写为单行以兼容 PowerShell 的续行差异。
- 现象：`cssz-boot/parent/pom.xml` 报 `'parent.relativePath' ... points at com.cssz.boot:build instead of org.jeecgframework.boot3:jeecg-boot-parent`。原因：Maven 默认从 `../pom.xml` 查找父工程，而该路径是聚合 POM `cssz-boot/pom.xml`（artifact `build`）。解决方式：在 `parent` 中声明空 `<relativePath/>`，从本地 Maven 仓库或私服解析 `jeecg-boot-parent:3.9.6`。

## 变更记录

- 2026-11-29：初始方案。支持微服务/单体模式、Node.js CLI、纯复制裁剪、交互式默认参数及非交互验证参数。
- 2026-11-29：后端改为 `jeecg-system-biz` 展开并合并启动器；`jeecg-boot-base-core`、`jeecg-boot-module` 等工程不再复制；`db/` 移到生成项目外层与 `api/` 平行。
- 2026-11-29：启动骨架统一改为 `cssz-boot/system`；`cssz-boot/base` 作为外部 Maven 依赖；连接参数集中写入 `config/infra.yml`。
- 2026-11-29：只保留微服务模式；默认工程名改为 `main-app`；移除 `--mode` 参数与单体相关逻辑。
- 2026-11-29：`api/pom.xml` 改为直接复制 `cssz-boot/system/pom.xml`；`cssz-boot-parent` 对齐 JeecgBoot 3.9.6；修复启动类与开发环境 YAML 的兼容性问题，并完成实际启动验证。
- 2026-11-29：`cssz-boot/system` 重命名为 `cssz-boot/main-api`，`cssz-boot/demo` 重命名为 `cssz-boot/sub-api`；同步更新聚合 POM、模块 Maven 坐标、脚手架引用及生成文档。
- 2026-11-29：`sub-api` 启动类同步移除 Spring Boot 4 已不存在的 `MongoAutoConfiguration`/`QuartzAutoConfiguration` 排除项，确保重命名后聚合工程编译通过。
- 2026-11-29：明确当前仓库的元项目定位；记录主应用与子应用的目标分工，当前脚手架仍只生成主应用。
- 2026-11-29：修复字典项组件语法错误，前端默认关闭 mock；补充前后端联调验证步骤并完成实际启动验证。
- 2026-11-29：移除 Java 包名替换逻辑与 `--java-package` 参数；Jeecg 源码包保持 `org.jeecg`，新增公司功能使用公司自己的包。
- 2026-11-30：修复向导输入退格时删除字段描述的问题，改用 readline 自身 prompt 管理提示文本。
- 2026-11-30：`cssz-boot/parent/pom.xml` 显式清空 parent `relativePath`，消除误指向聚合 POM 的 Maven 告警并同步文档。
- 2026-11-30：精简向导，仅保留项目名称、输出目录和应用显示名；后端/前端端口、context-path、MySQL、Redis、Nacos 使用固定默认配置。
- 2026-11-30：移除项目名称输入与 `--project-name` 参数，应用标识由输出目录名推导，`api/`、`web/` 等直接写入输出目录。
- 2026-11-30：默认输出目录改为相对路径 `generated/main-app`，输出目录支持相对路径和绝对路径，运行时按当前工作目录解析。
- 2026-11-30：应用显示名默认固定为 `主应用`，与输出目录名解耦。
- 2026-11-30：纯复制文件保留权限、访问时间和修改时间；内容未变化的文本文件也按纯复制处理，目录属性同步恢复。
- 2026-11-30：应用标识固定为 `main-app`，输出目录只决定文件放置位置，不再影响 `package.json` name、POM artifactId、Spring 应用名等文件内容。
- 2026-11-30：项目定位与使用说明移入 `README.md`，`AGENTS.md` 只保留通用 AI 编码约定，脚手架规则与坑点统一收拢到本文档。
- 2026-11-30：后端启动命令的 `-Dfile.encoding=utf-8` 加双引号以兼容 PowerShell，设计文档验证命令同步调整。
- 2026-11-30：脚手架脚本改名为 `create-main-app`，`pnpm create-main-app` 生成主应用，`pnpm create-main-app:help` 查看帮助；相关文档同步更新。
- 2026-11-30：脚手架 `package.json` 从仓库根目录移入 `scaffold/` 目录，删除失效的根空锁文件；脚手架命令改为在 `scaffold/` 目录执行。
- 2026-11-30：骨架 `SystemApplication.main` 捕获启动异常并 `System.exit(1)`，解决 codegenerate 非守护线程导致启动失败后 JVM 不退出的问题。
- 2026-11-30：生成项目 `readme.md` 的启动命令显式关闭 Nacos 与 xxl-job，并改为单行以兼容 PowerShell；设计文档验证命令同步调整。
- 2026-11-30：生成目录名调整：后端 `api/` 改为 `main-api/`，前端 `web/` 改为 `main-web/`，脚手架代码、生成文档与设计文档同步更新。
- 2026-12-10：`cssz-boot/main-api` 配置结构同步为 `jeecg-system-cloud-start` 的分层结构；默认场景保持 `dev`；两处 Nacos 地址改为 `10.122.39.1:8848`；脚手架适配新结构，启动指引改为默认 dev、本地改用 local 场景；设计文档同步更新。
- 2026-12-10：调整 `infra.yml` 顶部注释及文档描述，明确该文件是基础设施参数基线：local 从 classpath 加载，dev/test 及线上环境导入 Nacos 后按环境修改。
- 2026-12-01：补充原生微服务启动工程场景化配置文档引用。
