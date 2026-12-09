# jeecg-system-cloud-start

微服务启动工程，默认使用 `dev` 场景。

jar 启动必须设置 `-Dfile.encoding=utf-8`，否则会加载不到 Nacos 配置文件：

```bash
java -Dfile.encoding=utf-8 -jar xxxx.jar
```

## 配置文件说明

Jeecg 原版配置已按职责拆分：

- 发布到不同环境，基础设施信息必改，故统一抽取放到 `infra.yml`
- `jeecg.yml` 尽量与官方保持一致，方便后续升级。通过插值方式引用 `infra.yml` 中的基础设施信息。
- `biz-main-app.yml` 存放与 `jeecg.yml` 差异项与业务配置

```
application.yml          主配置文件：端口、应用名、默认场景
application-local.yml    纯本地开发：不依赖外部，需本地搭建 mysql、redis
application-dev.yml      日常开发：直接使用 test 环境基础设施，最快进入开发
application-test.yml     部署 test 环境使用：config 下 3 个文件需上传 Nacos 同名 dataId，并按需修改 infra.yml、biz-main-app.yml
config/
├── infra.yml            基础设施配置，非 local 场景需上传 Nacos
├── jeecg.yml            Jeecg 官方框架配置，非 local 场景需上传 Nacos
├── biz-main-app.yml     主应用业务配置，非 local 场景需上传 Nacos
├── local-override.yml   本地专用配置，不上传
└── liteflow.el.xml      本地流程规则，不上传
```

后续可按需增加 `application-uat.yml`、`application-prod.yml`，用于 uat 和生产环境。
