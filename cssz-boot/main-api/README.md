# CSSZ Main API 启动骨架

本工程是脚手架生成后端项目时使用的启动骨架，当前只保留启动类、基础配置和 POM 依赖声明。`jeecg-system-biz` 的业务源码由脚手架复制到生成项目的 `api/src`，不在本目录内重复保存。

## 目录结构

```text
main-api/
├── pom.xml
└── src/main/
    ├── java/org/jeecg/SystemApplication.java
    └── resources/
        ├── application.yml
        ├── application-dev.yml
        ├── logback-spring.xml
        └── config/infra.yml
```

## 依赖定位

- `cssz-boot-base`：公共基础包，作为外部 Maven 依赖使用，源码不复制到生成项目。
- `jeecg-system-local-api`、`jeecg-online`、`jeecg-boot-module-airag`：业务源码依赖的 JeecgBoot 构件。
- `jeecg-boot-starter-cloud`：微服务启动依赖，生成项目会保留。
- 积木报表 starter 已直接使用 JeecgBoot 3.9.6 对应的 `spring-boot4-starter`，脚手架复制 POM 时不再做名称映射。

## 配置定位

- `application.yml`：端口、context-path、应用名、Nacos 开关与连接占位符。
- `application-dev.yml`：JeecgBoot 框架开发环境配置，基础设施连接使用 `${infra.*}` 占位符。
- `config/infra.yml`：MySQL、Redis、RabbitMQ 连接信息；脚手架生成项目时写入实际参数。

## 生成配置

脚手架固定按微服务模式处理本骨架：

| 配置项 | 生成结果 |
| --- | --- |
| Nacos config/discovery | 启用 |
| `jeecg-boot-starter-cloud` | 保留 |
| `@EnableFeignClients` | 保留 |
| `server.port` | 默认 `7001` |
| `server.servlet.context-path` | 默认 `/` |

## 使用方式

不要直接运行本目录作为完整项目。请在 `scaffold/` 目录执行：

```bash
pnpm create-main-app
```

生成后的 `api/` 才是完整的后端工程。
