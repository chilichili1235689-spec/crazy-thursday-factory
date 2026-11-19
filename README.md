# 疯四制造局

根据故事灵感、文学风格和自由 Tag 生成疯狂星期四文案。前端使用 React、TypeScript 和 Tailwind CSS。Cloudflare Pages 托管前端，Pages Functions 通过 Workers AI 执行生成和 Tag 释义。

## 本地运行

使用 Node.js 24 和 pnpm 11.25.0。安装锁定的依赖后启动 Vite。

```sh
pnpm install --frozen-lockfile
pnpm dev
```

按终端显示的地址打开页面，默认是 `http://localhost:5173`。可以直接检查布局、风格选择、推荐组合以及 Tag 编辑。Vite 只运行前端，页面会明确提示 AI 服务暂不可用。

`pnpm build` 会检查 TypeScript 并构建到 `dist/`。需要在本机实际调用 AI 时，运行 `pnpm exec wrangler login`，在 Cloudflare 的官方浏览器授权页选择目标账户，然后运行 `pnpm pages:dev`。使用 Wrangler 输出的地址，默认是 `http://localhost:8788`。本地 AI 请求也会计入 Cloudflare 账户用量。 [Pages Functions 绑定说明](https://developers.cloudflare.com/pages/functions/bindings/#workers-ai)

## GitHub 自动部署

1. 在 GitHub 创建或选择此项目的仓库，并推送 `main`。首次推送时可通过 Git Credential Manager 在浏览器登录。也可以安装 GitHub CLI 并运行 `gh auth login --web --git-protocol https`，按官方页面的提示授权。 [GitHub CLI 浏览器登录](https://cli.github.com/manual/gh_auth_login)
2. 打开 Cloudflare 控制台的 **Workers & Pages → Create application → Pages → Connect to Git**，选择 GitHub。安装 Cloudflare Workers & Pages GitHub App 时，选择 **Only select repositories** 并仅授权该项目仓库。 [Cloudflare GitHub 集成](https://developers.cloudflare.com/pages/configuration/git-integration/github-integration/)
3. 选择仓库并填写下表，再点 **Save and Deploy**。Pages 配置中的项目名称应和 `wrangler.jsonc` 的 `name` 一致。 [Pages Git 部署](https://developers.cloudflare.com/pages/get-started/git-integration/) · [Pages 构建环境](https://developers.cloudflare.com/pages/configuration/build-image/)

| 设置 | 值 |
| --- | --- |
| Project name | `crazy-thursday-factory` |
| Production branch | `main` |
| Framework preset | `None` |
| Build command | `pnpm build` |
| Build output directory | `dist` |
| Root directory | 留空，使用仓库根目录 |
| Build environment variables | `NODE_VERSION=24`、`PNPM_VERSION=11.25.0` |

保持 **Enable automatic production branch deployments** 开启。之后推送到 `main` 就会自动构建和更新生产站点，非生产分支按项目的预览分支规则部署。站点域名和部署使用的提交 SHA 可在该项目的 **Deployments** 中核对。 [预览与生产分支设置](https://developers.cloudflare.com/pages/configuration/git-integration/github-integration/#custom-branches)

`wrangler.jsonc` 声明名为 `AI` 的 Workers AI 绑定，生产与预览部署使用同一份配置。Git 自动部署和模型调用通过 GitHub App 与 Cloudflare 账户授权，无需在仓库、聊天、前端环境变量或 GitHub Actions Secrets 中填写密钥。 [Pages Wrangler 配置](https://developers.cloudflare.com/pages/functions/wrangler-configuration/#workers-ai)

### 上线验证

1. 在 Deployments 中核对生产部署为成功，记录提交 SHA，打开对应的 `*.pages.dev` 地址。
2. 输入「期末周凌晨，图书馆出现未署名的答题卡」，选择悬疑推理，再点「开始生成」。确认页面显示真实生成的文案，能编辑、复制和重新生成。
3. 添加一个新 Tag，打开它的释义面板，确认服务返回释义或待确认状态。对一个有多义的 Tag，试着选择候选含义并保存。
4. 下次测试通过并推送 `main` 后，查看生产部署是否自动使用新提交的 SHA，打开正式地址检查改动。

## AI 接口

两个接口接受同源 `POST` JSON，由 Pages Functions 调用 Workers AI 的 Gemma 4 26B A4B 模型。 [模型文档](https://developers.cloudflare.com/workers-ai/models/gemma-4-26b-a4b-it/)

| 路由 | 请求 | 成功响应 |
| --- | --- | --- |
| `/api/generate` | `{inspiration, style, length?, tags: [{label, meaning?}]}` | `{text}` |
| `/api/tags/interpret` | `{label}` | `{meaning, alternatives, uncertain}` |

`length` 支持 `short`（约 100 字）、`medium`（约 200 字）和 `long`（350–500 字）。省略时使用 `medium`，其他值返回 `400`。初稿超出目标字数范围时，服务会尝试校准一次。

失败响应为 `{error}`。例如缺少 `AI` 绑定时返回 `503`，推理失败或返回空结果时返回 `502`。推理按账户用量计费，服务端限制请求体、标签数量和输出 token。公开使用时可在 Cloudflare 账户查看使用量。自定义域名若走 Cloudflare 代理，可对这两个 API 路径添加 WAF 速率限制。 [Workers AI 用量及计费](https://developers.cloudflare.com/workers-ai/platform/pricing/) · [WAF 速率限制](https://developers.cloudflare.com/waf/rate-limiting-rules/)
