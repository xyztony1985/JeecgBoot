#!/usr/bin/env node
import fs from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import readline from 'node:readline/promises';
import { fileURLToPath } from 'node:url';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(SCRIPT_DIR, '..');
const BACKEND_SRC = path.join(REPO_ROOT, 'jeecg-boot');
const BIZ_SRC = path.join(BACKEND_SRC, 'jeecg-module-system', 'jeecg-system-biz');
const CSSZ_MAIN_API_SRC = path.join(REPO_ROOT, 'cssz-boot', 'main-api');
const CSSZ_BASE_VERSION = '2.0.0';
const DB_SRC = path.join(BACKEND_SRC, 'db');
const WEB_SRC = path.join(REPO_ROOT, 'jeecgboot-vue3');

const HELP = `
用法：
  node scaffold/cli.mjs [options]

选项：
  --defaults                    跳过交互，使用全部默认值
  --output <dir>                指定输出目录
  --force                       输出目录非空时允许覆盖
  --help                        显示帮助

示例：
  cd scaffold && pnpm create-main-app
  node scaffold/cli.mjs --defaults --output ../generated/demo
`;

const EXCLUDE_NAMES = new Set([
  'node_modules',
  'target',
  'dist',
  '.git',
  '.svn',
  '.idea',
  '.vscode',
  'coverage',
  '.cache',
  '.turbo',
  '.DS_Store',
  'Thumbs.db',
]);

const TEXT_EXTENSIONS = new Set([
  '.java', '.xml', '.yml', '.yaml', '.properties', '.json', '.md', '.txt',
  '.ts', '.tsx', '.js', '.jsx', '.vue', '.html', '.css', '.less', '.scss',
  '.sass', '.ftl', '.sql', '.sh', '.bat', '.gitignore', '.dockerignore',
]);

function parseArgs(argv) {
  const result = {
    help: false,
    defaults: false,
    force: false,
    output: undefined,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') result.help = true;
    else if (arg === '--defaults') result.defaults = true;
    else if (arg === '--force') result.force = true;
    else if (arg === '--output') result.output = argv[++i];
    else throw new Error(`未知参数：${arg}\n${HELP}`);
  }
  if (result.help) return result;
  if (result.output === '') {
    throw new Error('参数值不能为空');
  }
  return result;
}

function shortName(value) {
  const name = String(value).toUpperCase().replace(/[^A-Z0-9]+/g, '_').replace(/^_+|_+$/g, '');
  return name || 'MAIN_APP';
}

function isTextFile(name) {
  return name.startsWith('.env') || TEXT_EXTENSIONS.has(path.extname(name).toLowerCase());
}

function isInside(parent, child) {
  const rel = path.relative(parent, child);
  return rel !== '' && !rel.startsWith('..') && !path.isAbsolute(rel);
}

function createPrompter(rl) {
  const iterator = rl[Symbol.asyncIterator]();
  return async function ask(label, defaultValue) {
    const suffix = defaultValue === undefined || defaultValue === '' ? '' : `（默认：${defaultValue}）`;
    rl.setPrompt(`${label}${suffix}：`);
    rl.prompt();
    const { value, done } = await iterator.next();
    if (done) {
      rl.setPrompt('');
      throw new Error('输入已结束，无法继续问答');
    }
    const answer = String(value).trim();
    return answer === '' ? defaultValue : answer;
  };
}

async function collectConfig(args, ask) {
  const interactive = !args.defaults;
  const defaultOutput = path.join('generated', 'main-app');
  const outputDir = path.resolve(args.output || (interactive
    ? await ask('输出目录', defaultOutput)
    : defaultOutput));
  const projectKey = 'main-app';

  const displayName = interactive
    ? await ask('应用显示名', '主应用')
    : '主应用';

  const backendPort = '7001';
  const normalizedContextPath = '';
  const webPort = '3100';

  const dbHost = '127.0.0.1';
  const dbPort = '3306';
  const dbName = 'jeecg-boot';
  const dbUser = 'root';
  const dbPassword = 'root';

  const redisHost = '127.0.0.1';
  const redisPort = '6379';
  const redisPassword = '';

  const nacos = {
    serverAddr: '10.122.39.1:8848',
    namespace: '',
    group: 'DEFAULT_GROUP',
    username: '',
    password: '',
  };

  const devApiTarget = `http://localhost:${backendPort}`;

  return {
    projectKey,
    displayName,
    shortName: shortName(projectKey),
    outputDir,
    backendPort,
    contextPath: normalizedContextPath,
    webPort,
    dbHost,
    dbPort,
    dbName,
    dbUser,
    dbPassword,
    dbUrl: `jdbc:mysql://${dbHost}:${dbPort}/${dbName}?characterEncoding=UTF-8&useUnicode=true&useSSL=false&tinyInt1isBit=false&allowPublicKeyRetrieval=true&serverTimezone=Asia/Shanghai`,
    redisHost,
    redisPort,
    redisPassword,
    nacos,
    devApiTarget,
  };
}

async function removeTree(target) {
  const stat = await fs.lstat(target).catch(() => null);
  if (!stat) return;
  if (stat.isDirectory() && !stat.isSymbolicLink()) {
    for (const entry of await fs.readdir(target)) {
      await removeTree(path.join(target, entry));
    }
    await fs.rmdir(target);
    return;
  }
  await fs.unlink(target);
}

async function ensureOutputDir(outputDir, args, ask) {
  if (outputDir === REPO_ROOT || isInside(outputDir, BACKEND_SRC) || isInside(outputDir, WEB_SRC) || isInside(outputDir, SCRIPT_DIR)) {
    throw new Error(`输出目录不能位于源工程内部：${outputDir}`);
  }
  if (!existsSync(outputDir)) {
    await fs.mkdir(outputDir, { recursive: true });
    return;
  }
  const entries = await fs.readdir(outputDir);
  if (entries.length === 0) return;
  if (args.force) {
    await removeTree(outputDir);
    await fs.mkdir(outputDir, { recursive: true });
    return;
  }
  if (args.defaults) {
    throw new Error(`输出目录非空，使用 --force 覆盖：${outputDir}`);
  }
  const answer = await ask(`输出目录非空，是否清空并继续？输入 yes 确认（${outputDir}）`, '');
  if (answer.toLowerCase() !== 'yes') throw new Error('已取消生成');
  await removeTree(outputDir);
  await fs.mkdir(outputDir, { recursive: true });
}

async function copyFilePreservingMetadata(src, dest, stat) {
  const srcStat = stat || await fs.stat(src);
  await fs.copyFile(src, dest);
  await fs.chmod(dest, srcStat.mode).catch(() => {});
  await fs.utimes(dest, srcStat.atime, srcStat.mtime).catch(() => {});
}

async function copyTree(src, dest, options = {}) {
  await fs.mkdir(dest, { recursive: true });

  async function walk(currentSrc, prefix) {
    const entries = await fs.readdir(currentSrc, { withFileTypes: true });
    for (const entry of entries) {
      if (EXCLUDE_NAMES.has(entry.name) || entry.name.endsWith('.log')) continue;
      if (entry.name.startsWith('.env.') && entry.name.endsWith('.local')) continue;
      if (entry.name === '.env.local') continue;

      const srcPath = path.join(currentSrc, entry.name);
      const relPath = path.join(prefix, entry.name);
      if (options.excludeRel && options.excludeRel(relPath)) continue;

      if (entry.isDirectory()) {
        await walk(srcPath, relPath);
        continue;
      }
      if (!entry.isFile()) continue;

      const destRel = options.transformRelPath ? options.transformRelPath(relPath) : relPath;
      const destPath = path.join(dest, destRel);
      await fs.mkdir(path.dirname(destPath), { recursive: true });

      if (options.transformContent && isTextFile(entry.name)) {
        const srcStat = await fs.stat(srcPath);
        const content = await fs.readFile(srcPath, 'utf8');
        const next = await options.transformContent(content, relPath);
        if (next === content) {
          await copyFilePreservingMetadata(srcPath, destPath, srcStat);
        } else {
          await fs.writeFile(destPath, next, 'utf8');
        }
      } else {
        await copyFilePreservingMetadata(srcPath, destPath);
      }
    }

    const dirStat = await fs.stat(currentSrc);
    const destDir = path.join(dest, prefix);
    await fs.chmod(destDir, dirStat.mode).catch(() => {});
    await fs.utimes(destDir, dirStat.atime, dirStat.mtime).catch(() => {});
  }

  await walk(src, '');
}

async function transformApiContent(content, relPath, config) {
  let next = content;
  const normalized = relPath.split(path.sep).join('/');

  if (normalized === 'pom.xml') {
    next = next
      .replace('<relativePath>../parent/pom.xml</relativePath>', '')
      .replace('<artifactId>cssz-boot-main-api</artifactId>', `<artifactId>${config.projectKey}-api</artifactId>`)
      .replace('<name>CSSZ Main API</name>', `<name>${config.displayName} API</name>`)
      .replace('<description>CSSZ Main API - 独立的系统管理模块</description>', `<description>${config.displayName} API</description>`);
  }

  if (normalized === 'src/main/resources/application.yml') {
    next = next
      .replace(/name:\s*main-api/, `name: ${config.projectKey}-system`)
      .replace(/port:\s*7001/, `port: ${config.backendPort}`)
      .replace(/context-path:\s*\S+/, `context-path: ${config.contextPath || '/'}`);
  }

  if (['src/main/resources/application-dev.yml', 'src/main/resources/application-test.yml'].includes(normalized)) {
    next = next.replace(/server-addr:\s*10\.122\.39\.1:8848/, `server-addr: ${config.nacos.serverAddr}`);
  }

  if (normalized === 'src/main/resources/config/infra.yml') {
    next = next
      .replace(/(mysql:\s*\n\s+host:\s*)[^\r\n]+/, (_m, prefix) => `${prefix}${config.dbHost}`)
      .replace(/(mysql:[\s\S]*?\n\s+port:\s*)\d+/, (_m, prefix) => `${prefix}${config.dbPort}`)
      .replace(/(mysql:[\s\S]*?\n\s+username:\s*)[^\r\n]+/, (_m, prefix) => `${prefix}${config.dbUser}`)
      .replace(/(mysql:[\s\S]*?\n\s+password:\s*)[^\r\n]+/, (_m, prefix) => `${prefix}${config.dbPassword}`)
      .replace(/(mysql:[\s\S]*?\n\s+database-system:\s*)[^\r\n]+/, (_m, prefix) => `${prefix}${config.dbName}`)
      .replace(/(redis:\s*\n\s+host:\s*)[^\r\n]+/, (_m, prefix) => `${prefix}${config.redisHost}`)
      .replace(/(redis:[\s\S]*?\n\s+port:\s*)\d+/, (_m, prefix) => `${prefix}${config.redisPort}`)
      .replace(/(redis:[\s\S]*?\n\s+password:\s*)[^\r\n]+/, (_m, prefix) => `${prefix}${config.redisPassword === '' ? '""' : config.redisPassword}`);
  }

  if (normalized.endsWith('jeecg_database.properties')) {
    next = next
      .replace(/^url=.*$/m, `url=${config.dbUrl}`)
      .replace(/^username=.*$/m, `username=${config.dbUser}`)
      .replace(/^password=.*$/m, `password=${config.dbPassword}`)
      .replace(/^database_name=.*$/m, `database_name=${config.dbName}`);
  }

  if (normalized.endsWith('jeecg_config.properties')) {
    next = next.replace(/^project_path=.*$/m, 'project_path=.');
  }

  if (normalized.endsWith('/Dockerfile')) {
    next = next.replace(/EXPOSE\s+\d+/, `EXPOSE ${config.backendPort}`);
  }

  return next;
}

async function transformWebContent(content, relPath, config) {
  let next = content;
  const normalized = relPath.split(path.sep).join('/');

  if (normalized === 'package.json') {
    next = next.replace(/"name"\s*:\s*"jeecgboot-vue3"/, `"name": "${config.projectKey}-web"`);
  }

  if (normalized === '.env') {
    next = next
      .replace(/^VITE_PORT\s*=.*$/m, `VITE_PORT = ${config.webPort}`)
      .replace(/^VITE_GLOB_APP_TITLE\s*=.*$/m, `VITE_GLOB_APP_TITLE = ${config.displayName}`)
      .replace(/^VITE_GLOB_APP_SHORT_NAME\s*=.*$/m, `VITE_GLOB_APP_SHORT_NAME = ${config.shortName}`);
  }

  if (normalized === '.env.development') {
    next = next.replace(/^VITE_PROXY\s*=.*$/m, `VITE_PROXY = [["/api","${config.devApiTarget}"],["/upload","http://localhost:3300/upload"]]`);
    next = next.replace(/^VITE_GLOB_DOMAIN_URL\s*=.*$/m, 'VITE_GLOB_DOMAIN_URL=/api');
  }

  if (['.env.production', '.env.docker', '.env.dockercloud'].includes(normalized) && config.contextPath) {
    next = next.replace(/\/jeecgboot/g, config.contextPath);
  }

  return next;
}

async function copyBackend(targetDir, config) {
  const apiDir = path.join(targetDir, 'main-api');
  const transformOptions = {
    transformContent: async (content, relPath) => transformApiContent(content, path.join('src', relPath), config),
  };

  await copyTree(path.join(BIZ_SRC, 'src'), path.join(apiDir, 'src'), transformOptions);

  const systemPom = await fs.readFile(path.join(CSSZ_MAIN_API_SRC, 'pom.xml'), 'utf8');
  const apiPom = await transformApiContent(systemPom, 'pom.xml', config);
  await fs.writeFile(path.join(apiDir, 'pom.xml'), apiPom, 'utf8');

  await copyTree(path.join(CSSZ_MAIN_API_SRC, 'src'), path.join(apiDir, 'src'), transformOptions);

  const dockerfileSrc = path.join(CSSZ_MAIN_API_SRC, 'Dockerfile');
  if (existsSync(dockerfileSrc)) {
    const dockerfile = await transformApiContent(await fs.readFile(dockerfileSrc, 'utf8'), 'Dockerfile', config);
    await fs.writeFile(path.join(apiDir, 'Dockerfile'), dockerfile, 'utf8');
  }
}

async function copyDb(targetDir) {
  await copyTree(DB_SRC, path.join(targetDir, 'db'));
}

async function copyWeb(targetDir, config) {
  await copyTree(WEB_SRC, path.join(targetDir, 'main-web'), {
    transformContent: async (content, relPath) => transformWebContent(content, relPath, config),
  });
}

function buildReadme(config) {
  const jarName = `${config.projectKey}-api-2.0.0.jar`;
  return `# ${config.displayName}

由元项目脚手架生成的主应用，包含登录、菜单、用户、组织、角色等通用能力，可独立运行。未来子应用会复用本主应用的通用能力。

## 目录结构

- \`main-api/\`：单模块后端工程，主体为 \`jeecg-system-biz\` 展开，并合入 \`cssz-boot/main-api\` 启动骨架（微服务）。
- \`db/\`：数据库脚本。
- \`main-web/\`：前端 Vue3 + Vite 工程。
- \`AGENTS.md\`：项目协作约束。

## 后端启动

环境要求：JDK 17+、Maven 3.8+。

\`\`\`bash
cd main-api
mvn clean package -DskipTests
java "-Dfile.encoding=utf-8" -jar target/${jarName}
\`\`\`

默认场景为 \`dev\`，使用线上 Nacos 与共享基础设施；多人协作时无需各自搭建依赖服务。若 7001 端口被占用，可追加 \`--server.port=7002\` 换端口；命令写为单行以兼容 PowerShell。

本地独立开发（不依赖 Nacos，需本机 MySQL、Redis）时切换 \`local\` 场景：

\`\`\`bash
java "-Dfile.encoding=utf-8" -jar target/${jarName} --spring.profiles.active=local
\`\`\`

配置位置：

- Nacos 连接与各场景开关：\`main-api/src/main/resources/application-dev.yml\`、\`application-test.yml\`。
- 主配置（端口、应用名、默认场景）：\`main-api/src/main/resources/application.yml\`。
- 基础设施连接：\`main-api/src/main/resources/config/infra.yml\`（local 场景从 classpath 加载；dev/test 及线上环境把本文件导入 Nacos 后按环境修改）。
- 公共基础包：\`com.cssz.boot:cssz-boot-base:${CSSZ_BASE_VERSION}\`，作为外部 Maven 依赖。
- 启动类：\`main-api/src/main/java/org/jeecg/\`。
- Jeecg 源码包名保持 \`org.jeecg\`，不提供包名替换；新增公司功能使用公司自己的包。
- 数据库脚本：\`db/\`。
- 业务配置：Nacos 中的 \`${config.projectKey}-system\`。

## 前端启动

环境要求：Node.js 18+ 或 20+、pnpm。

\`\`\`bash
cd main-web
pnpm install
pnpm dev
\`\`\`

前端开发端口：\`${config.webPort}\`。开发代理目标：\`${config.devApiTarget}\`。

## 重新生成

在源仓库的 \`scaffold/\` 目录执行：

\`\`\`bash
pnpm create-main-app
\`\`\`

生成过程只复制和裁剪文件，不会保留 Git 历史，也不会自动安装依赖或执行 Maven 构建。
`;
}

function buildAgents(config) {
  return `# AGENTS.md

## 项目定位

本项目是由元项目脚手架生成的主应用，包含登录、菜单、用户、组织、角色等通用能力，可独立运行。子应用用于具体业务开发，复用本主应用的通用能力。

## 项目结构

- \`main-api/\`：单模块后端工程，主体为 \`jeecg-system-biz\` 展开，合入 \`cssz-boot/main-api\` 启动骨架，运行形态为微服务。
- \`db/\`：数据库脚本，与 \`main-api/\` 平行。
- \`main-web/\`：JeecgBoot Vue3 前端裁剪工程。
- \`docs/\`：项目设计与规范文档；新功能必须同步更新。

## 硬性要求

1. 任何功能、接口、表结构、鉴权或配置变更，必须同步更新 \`docs/\` 下对应文档。
2. 文档正文描述当前最新状态；变更记录只追加在文档末尾。
3. 修改功能逻辑后必须实际验证；无法验证时明确说明原因。
4. 调试中发现的坑必须记录到本文件 \`坑点清单\`。

## 生成约束

- 新增通用能力应先在元项目内迭代，再通过脚手架重新生成主应用；本项目不作为通用能力的源头。
- \`main-api/\` 不再保留 \`jeecg-boot-base-core\`、\`jeecg-boot-module\`、\`jeecg-module-system\`、\`jeecg-server-cloud\` 等子模块目录。
- 公共基础包 \`com.cssz.boot:cssz-boot-base:${CSSZ_BASE_VERSION}\` 作为外部依赖，源码不复制进本项目。
- \`main-api/pom.xml\` 直接复制 \`cssz-boot/main-api/pom.xml\`，只改 artifactId、name、description，并移除本地 parent relativePath。
- 启动骨架来自 \`cssz-boot/main-api\`；启用 Nacos、Feign 与 cloud starter。
- Maven 坐标保持 \`org.jeecgframework.boot3\`，不要随意替换框架 groupId。
- Jeecg 源码包保持 \`org.jeecg\`，脚手架不替换包名；新增业务功能使用公司自己的包，修改 Jeecg 功能直接在原代码中改。
- 数据库与 Redis 参数写入 \`src/main/resources/config/infra.yml\`，其他 profile 部署前需单独确认。
- 微服务业务配置由 Nacos 管理，本地 \`application.yml\` 负责 Nacos 连接与开关；无 Nacos 环境可通过启动参数禁用。
- 前端开发代理指向 \`${config.devApiTarget}\`，修改后端端口或 context-path 时同步更新。

## 坑点清单

- 现象：单模块 API 编译时找不到 base-core、module、airag 等内部构件。原因：这些工程不再复制进项目。解决方式：先安装 \`cssz-boot-parent\` 与 \`cssz-boot-base\` 到本地 Maven 仓库或私服。
- 现象：只展开 \`jeecg-system-biz\` 后缺少启动类。原因：启动骨架位于 \`cssz-boot/main-api\`。解决方式：生成时把其 \`src\` 合并进 \`main-api/src\`。
- 现象：本地启动连不上 Nacos 导致服务注册失败。原因：默认 \`dev\` 场景使用线上共享 Nacos \`10.122.39.1:8848\`。解决方式：本机独立开发时切换 \`local\` 场景，关闭 Nacos 并从 classpath 加载配置。
- 现象：Spring Boot 4 启动时报找不到 \`MongoAutoConfiguration\`。原因：启动骨架引用了旧版自动配置类。解决方式：骨架启动类不再排除该自动配置，集成 MongoDB 时按需引入 starter。
- 现象：启动时报 YAML mapping values are not allowed here，位置在 \`instanceId: AUTO\`。原因：\`application-dev.yml\` 中残留缩进错误的 Quartz 配置片段。解决方式：从启动骨架中删除该片段。
`;
}

async function writeGeneratedDocs(targetDir, config) {
  await fs.writeFile(path.join(targetDir, 'readme.md'), buildReadme(config), 'utf8');
  await fs.writeFile(path.join(targetDir, 'AGENTS.md'), buildAgents(config), 'utf8');
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    process.stdout.write(HELP);
    return;
  }

  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  const ask = createPrompter(rl);
  try {
    const config = await collectConfig(args, ask);
    await ensureOutputDir(config.outputDir, args, ask);
    await copyBackend(config.outputDir, config);
    await copyDb(config.outputDir);
    await copyWeb(config.outputDir, config);
    await writeGeneratedDocs(config.outputDir, config);
    process.stdout.write(`\n生成完成：${config.outputDir}\n`);
    process.stdout.write('运行形态：microservice\n');
    process.stdout.write(`后端：${path.join(config.outputDir, 'main-api')}\n`);
    process.stdout.write(`数据库脚本：${path.join(config.outputDir, 'db')}\n`);
    process.stdout.write(`前端：${path.join(config.outputDir, 'main-web')}\n`);
  } finally {
    rl.close();
  }
}

main().catch((error) => {
  process.stderr.write(`\n生成失败：${error.message}\n`);
  process.exitCode = 1;
});
