# 项目定位

当前仓库是元项目：本身可独立运行，也是主应用的脚手架来源。通用能力在本项目内迭代，新增通用能力时先改本项目，再重新生成主应用。

- 主应用：完整前后端系统，包含登录、菜单、用户、组织、角色等通用功能；当前脚手架生成此类型。
- 子应用：具体业务开发工程，复用主应用通用能力；生成能力在后续迭代中确定。

`jeecg-boot/` 提供 JeecgBoot 原生后端，`cssz-boot/` 提供公司级适配层与启动骨架，`jeecgboot-vue3/` 提供 Web 前端。脚手架从这三层取材，输出可脱离本仓库运行的主应用。

## 环境要求

- JDK 17+、Maven 3.9+、Node.js 20+、pnpm 9+。
- MySQL、Redis；Nacos 和 XXL-JOB 按需准备。
- 初始化 SQL 在 `jeecg-boot/db/`，本仓库根 `db/` 下的脚本按需执行。

## 项目结构

```text
/
├── db/                   # 新增业务表和数据修复脚本
├── docs/                 # 设计与脚手架方案
├── scaffold/             # 主应用脚手架 CLI
├── cssz-boot/            # CSSZ 适配层与启动骨架
│   ├── parent/           # 继承 JeecgBoot 父 POM
│   ├── base/             # 公共基础包，存放自开发工具类
│   ├── main-api/         # 主应用启动骨架（脚手架模板源）
│   └── sub-api/          # 子应用启动示例
├── jeecg-boot/           # JeecgBoot 原生后端代码
├── jeecgboot-vue3/       # Web 前端代码
└── generated/            # 脚手架生成的主应用（运行时产生）
```

## cssz-boot 作用

`cssz-boot/` 不是 JeecgBoot 官方模块，也不是单个 Maven 构件；它是 JeecgBoot 之上的公司级适配层和主应用模板源，Maven 聚合工程为 `com.cssz.boot:build`。

| 子模块 | 作用 |
| --- | --- |
| `parent` | 继承 `jeecg-boot-parent`，统一管理 CSSZ 构件版本。 |
| `base` | 公共基础包，继承 `jeecg-boot-base-core`，自行开发的工具类等放在这里。 |
| `main-api` | 主应用启动骨架，提供 `SystemApplication`、Feign/Nacos 配置和 `config/infra.yml`；脚手架把它的 `src/` 合入生成项目的 `api/src/`。 |
| `sub-api` | 子应用启动示例；当前脚手架不生成子应用。 |

### 与 JeecgBoot 模块/类库的关系

- `cssz-boot-parent` 继承 `jeecg-boot-parent`；`cssz-boot-base` 继承 `jeecg-boot-base-core` 的能力，并传递引入 `jeecg-boot-common`。
- `main-api` 依赖 `jeecg-system-local-api`、`jeecg-online`、`jeecg-boot-module-airag`、`jeecg-boot-starter-cloud/job` 以及报表、BI、微信集成类库；`sub-api` 仅依赖基础包和微服务 starter。
- `jeecg-system-biz` 是系统管理业务源码主体。生成主应用时，脚手架把它的 `src/` 展开为 `api/src/`，再合并 `main-api/src/`；`cssz-boot/base/` 只作为 Maven 依赖，不复制源码。
- `jeecg-system-start`、`jeecg-server-cloud`、`jeecg-module-demo` 等原生启动和示例工程保留在源仓库，生成的主应用不使用。
- Jeecg 源码保持 `org.jeecg` 包名；新增公司功能使用公司自己的包，修改 Jeecg 功能直接在原代码中改。

## 生成主应用

1. 安装 CSSZ 公共构件：

   ```bash
   mvn -f cssz-boot/parent/pom.xml install -DskipTests
   mvn -f cssz-boot/base/pom.xml install -DskipTests "-Dmaven.javadoc.skip=true"
   ```

2. 生成主应用。在 `scaffold/` 目录执行：

   ```bash
   pnpm create-main-app
   ```

   查看帮助用 `pnpm create-main-app:help`；非交互方式可在仓库根目录执行 `node scaffold/cli.mjs --defaults --output generated/demo`。默认输出 `generated/main-app/`：

   ```text
   generated/main-app/
   ├── api/          # 单模块后端
   ├── db/           # 数据库脚本
   ├── web/          # 前端工程
   ├── readme.md     # 生成项目说明
   └── AGENTS.md     # 生成项目协作约束
   ```

生成项目的启动方式见其 `readme.md`；脚手架规则与实现细节见 `docs/scaffold-design.md`。
