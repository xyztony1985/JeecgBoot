# 项目脚手架设计方案

## 1. 目标

在当前 JeecgBoot 仓库内提供一个可重复执行的 Node.js CLI，用于从现有代码快速生成独立的新项目。生成结果采用精简目录：

```text
<project>/
├── api/          # 单模块微服务后端：jeecg-system-biz 展开，并合入 cssz-boot/main-api 启动骨架
├── db/           # 数据库脚本，与 api 平行
├── web/          # 前端工程：从 jeecgboot-vue3 复制得到
├── readme.md     # 生成项目的说明文档
└── AGENTS.md     # 生成项目的协作约束
```

`api/` 不是一个多模块 Maven 聚合工程。`jeecg-system-biz` 的 `src` 直接展开为 `api/src`，`cssz-boot/main-api` 的启动类、配置和资源合并进同一棵源码树。`api/pom.xml` 直接复制 `cssz-boot/main-api/pom.xml`，只做少量替换，不再从 JeecgBoot 根 POM 合并依赖。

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
| 后端运行形态 | 只支持微服务模式，不再提供单体模式 |
| 默认工程名 | `main-app`，默认输出目录为 `<repo>/generated/main-app` |
| 脚手架技术 | Node.js CLI，放在仓库 `scaffold/` 目录，通过根 `package.json` 的 `pnpm scaffold` 执行 |
| 生成策略 | 纯复制裁剪：复制源目录、合并启动骨架、替换少量文本 |
| 后端结构 | `api/` 主体为 `jeecg-system-biz` 展开，不再保留 `jeecg-boot-base-core`、`jeecg-boot-module`、`jeecg-module-system`、`jeecg-server-cloud` 等子模块目录 |
| 启动骨架 | 使用 `cssz-boot/main-api`，启用 Nacos、`jeecg-boot-starter-cloud` 与 Feign |
| POM 方案 | 直接使用 `cssz-boot/main-api/pom.xml`，只改 `artifactId`、`name`、`description`，并移除本地 parent `relativePath` |
| 公共基础包 | `com.cssz.boot:cssz-boot-base:2.0.0` 作为外部 Maven 依赖，源码不复制 |
| db 目录 | `jeecg-boot/db/` 复制到生成项目外层 `db/`，与 `api/` 平行 |
| 参数输入 | 交互式询问并提供默认值；同时提供非交互参数用于脚本化验证和批量生成 |

## 4. 使用方式

在仓库根目录执行：

```bash
pnpm scaffold
```

常用非交互方式：

```bash
node scaffold/cli.mjs --defaults --output ../generated/demo --project-name demo --java-package com.example.demo
```

查看帮助：

```bash
pnpm scaffold:help
```

参数说明：

| 参数 | 说明 |
| --- | --- |
| `--defaults` | 跳过交互，使用全部默认值 |
| `--output <dir>` | 指定输出目录 |
| `--project-name <name>` | 指定项目名称 |
| `--java-package <pkg>` | 指定 Java 源码包名 |
| `--force` | 输出目录非空时允许覆盖 |
| `--help` | 显示帮助 |

交互式参数及默认值：

| 参数 | 默认值 | 说明 |
| --- | --- | --- |
| 项目名称 | `main-app` | 用于生成目录名、应用名、前端包名 |
| Java 包名 | `org.jeecg` | 自定义时会同步替换源码路径和文本中的 `org.jeecg` |
| 输出目录 | `<repo>/generated/main-app` | 不允许输出到源工程内部 |
| 应用显示名 | 项目名称 | 写入前端 `.env` 和生成项目 `readme.md` |
| 后端端口 | `7001` | 写入 `application.yml` |
| 后端 context-path | `/` | 写入 `application.yml` 与前端开发代理 |
| 前端端口 | `3100` | 写入前端 `.env` |
| MySQL | `127.0.0.1:3306/jeecg-boot`，`root/root` | 写入 `config/infra.yml` |
| Redis | `127.0.0.1:6379`，空密码 | 写入 `config/infra.yml` |
| Nacos | `jeecg-boot-nacos:8848`，`DEFAULT_GROUP` | 写入 `application.yml` |

## 5. 实现结构

```text
scaffold/
└── cli.mjs              # CLI 入口：问答、复制、替换、生成文档
package.json             # 根脚本：pnpm scaffold / pnpm scaffold:help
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

### 5.1 源码与 POM 合并

| 源路径 | 目标路径 | 用途 |
| --- | --- | --- |
| `jeecg-system-biz/src/` | `api/src/` | 后端业务源码与资源主体 |
| `cssz-boot/main-api/src/` | `api/src/` | 启动类、`application.yml`、`application-dev.yml`、`config/infra.yml`、日志配置 |
| `cssz-boot/main-api/pom.xml` | `api/pom.xml` | 直接作为生成项目 POM |

启动骨架源码复制到业务源码之后，同名文件以 `cssz-boot/main-api` 为准。`cssz-boot/main-api/src/main/resources/config/infra.yml` 由脚手架维护，集中保存 MySQL、Redis、RabbitMQ 连接信息。

### 5.2 POM 转换

`api/pom.xml` 直接复制 `cssz-boot/main-api/pom.xml`，只做以下替换：

- 删除 `<relativePath>../parent/pom.xml</relativePath>`，使 parent 从 Maven 仓库解析。
- `artifactId` 改为 `<projectKey>-api`。
- `name` 改为 `<displayName> API`。
- `description` 改为 `<displayName> API`。

不再合并 JeecgBoot 根 POM 的 dependencyManagement、profiles、repositories 或依赖。POM 从原来的 861 行缩减为约 94 行。

`cssz-boot/parent/pom.xml` 继承 `jeecg-boot-parent:3.9.6`，`cssz-boot/main-api/pom.xml` 已直接使用 `jimureport-spring-boot4-starter` 与 `jimubi-spring-boot4-starter`。

### 5.3 配置文件处理

| 配置项 | 生成结果 |
| --- | --- |
| `spring.application.name` | `<projectKey>-system` |
| `server.port` | 输入端口，默认 `7001` |
| `server.servlet.context-path` | 输入值，默认 `/` |
| `spring.cloud.nacos.config.enabled` | `true` |
| `spring.cloud.nacos.discovery.enabled` | `true` |
| `@config.server-addr@` | 输入的 Nacos 地址 |
| `@config.group@` | 输入的 Nacos 分组 |
| `@config.namespace@` | 输入的 Nacos 命名空间 |
| `@config.username@` / `@config.password@` | 输入的 Nacos 身份 |
| `@profile.name@` | `dev` |

### 5.4 不复制的工程

以下工程不再复制到生成项目：

- `jeecg-boot-base-core/`
- `jeecg-boot-module/`
- `jeecg-module-system/`（作为目录整体）
- `jeecg-server-cloud/`（作为目录整体）
- `jeecg-module-demo/`
- `cssz-boot/base/`（作为源码目录）
- gateway、nacos、visual 等辅助模块

这些工程的 Maven 依赖由 `cssz-boot-parent` 与 `cssz-boot-base` 提供的外部依赖链解析。`cssz-boot-parent` 和 `cssz-boot-base` 必须先安装到本地 Maven 仓库或私服。

### 5.5 通用排除规则

统一排除 `target/`、`node_modules/`、`dist/`、`.git/`、`.idea/`、`.vscode/`、`coverage/`、`.cache/`、`*.log`、`.env.local`、`.env.*.local`。

## 7. db 与前端复制清单

- `jeecg-boot/db/` 整目录复制到生成项目根目录 `db/`，与 `api/` 平行。
- `jeecgboot-vue3/` 整目录复制到 `web/`。
- `web/` 保留 `pnpm-lock.yaml`，保证依赖版本可复现。
- `web/` 按通用排除规则排除构建产物、依赖目录和本地环境文件。

## 8. 参数替换清单

| 参数 | 替换位置 | 说明 |
| --- | --- | --- |
| Java 包名 | `api/`、`db/` 下 Java/XML/YAML/Properties/SQL 等文本文件及 `api/src` 目录路径 | 将 `org.jeecg` 替换为输入包名；`org.jeecgframework` 不受影响 |
| 项目名称 | `web/package.json` 的 `name`、`api/pom.xml` 的 `artifactId`、Spring `application.name`、生成文档 | 前端包名为 `<projectKey>-web`，后端为 `<projectKey>-api` |
| 应用显示名 | `web/.env` 的 `VITE_GLOB_APP_TITLE`、POM `name`、生成文档 | 简称由项目 key 转为大写下划线形式 |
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
- Java 包名可替换，但第三方 Jeecg/积木报表等框架包名保持不变。
- 业务配置由 Nacos 管理，脚手架只写入 Nacos 连接参数和连接身份；本地验证可禁用 Nacos。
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
mvn -f generated/main-app/api/pom.xml -DskipTests package
```

本地运行验证（无 Nacos 环境时禁用 Nacos；如 7001 被占用可改端口）：

```bash
java -Dfile.encoding=utf-8 -jar generated/main-app/api/target/main-app-api-2.0.0.jar \
  --server.port=7002 \
  --spring.cloud.nacos.config.enabled=false \
  --spring.cloud.nacos.discovery.enabled=false \
  --jeecg.xxljob.enabled=false
```

访问：

```text
http://127.0.0.1:7002/doc.html
http://127.0.0.1:7002/v3/api-docs
```

前端验证：

```bash
cd generated/main-app/web
pnpm install
pnpm dev
```

前端默认使用真实后端，开发代理指向 `http://localhost:7001`。如后端改用其他端口，需同步修改 `web/.env.development` 的 `VITE_PROXY`。验证地址为前端首页与代理接口：

```text
http://127.0.0.1:3100/
http://127.0.0.1:3100/api/doc.html
```

检查要点：

- 生成 `api/`、`db/`、`web/`、`readme.md`、`AGENTS.md`。
- `api/` 只有 `src/` 和 `pom.xml`，不再有子模块目录。
- `api/pom.xml` 约 94 行，无 `<modules>`、无 `<packaging>pom</packaging>`，包含 `cssz-boot-base`、`jeecg-boot-starter-cloud` 与 `spring-boot-maven-plugin`。
- 合入 `SystemApplication`，保留 `@EnableFeignClients`。
- `application.yml` 中 Nacos enabled 为 `true`，占位符已替换为实际值。
- 默认输出目录为 `<repo>/generated/main-app`。
- 自定义 Java 包时，`org/jeecg/` 路径已迁移，文本内容中的 `org.jeecg` 已替换。
- MySQL、Redis 参数写入 `config/infra.yml`。
- 打包成功，启动日志出现 `Started SystemApplication`，`doc.html` 与 `v3/api-docs` 返回 200。
- `web/.env.development` 中 `VITE_USE_MOCK = false`，前端走真实后端代理。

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
