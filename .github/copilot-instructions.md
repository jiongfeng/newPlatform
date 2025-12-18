# GitHub Copilot 指令（为 AI 编码代理准备）

下面的说明旨在帮助 AI 代理快速在本仓库中高效工作——包含项目大局、关键文件/目录、常用命令、项目约定与示例。

**大局（项目是什么）**
- **项目类型**：基于 Vue 2 的后台管理面板（vue-element-admin 派生），使用 Element UI 作为组件库，集成了 VXETable、echarts 等。主要源码位于 `src/`。
- **核心职责分层**：
  - 前端视图与路由：`src/views/`、`src/router/`
  - 可复用组件：`src/components/`
  - 状态管理：`src/store/`
  - 后端 API 封装：`src/api/*.js`（每个模块对应业务接口文件）
  - 公共工具/过滤器：`src/utils/`、`src/filters.js`（在 `src/main.js` 注册全局过滤器）

**重要文件（示例）**
- `src/main.js`：应用入口，注册全局插件（Element、VXETable、i18n、permission、error-log、mock 注入点）。
- `mock/mock-server.js`：本地 mock 服务实现（使用 `chokidar` 热重载、`Mock.js`），mock 路由从 `mock/index.js` 导出。
- `src/api/`：按模块组织的网络请求封装，示例文件名如 `user.js`、`role.js`。
- `plopfile.js` 与 `plop-templates/`：代码生成器，用于快速生成组件/视图/store 模板（脚本 `npm run new`）。
- `package.json`：重要脚本：`dev`（本地开发）、`build:prod`、`build:stage`、`preview`、`test:unit`（Jest）、`lint`（ESLint）。
- `vue.config.js`：构建/代理等工程配置点。

**开发/运行/测试工作流（必须精确）**
- 本地开发：`npm run dev`（运行 `vue-cli-service serve`）。
- 生产构建：`npm run build:prod`。
- Stage 构建：`npm run build:stage`（使用 `--mode staging`）。
- 预览/静态预览：`npm run preview`（项目包含自定义预览脚本）。
- 单元测试：`npm run test:unit`（使用 Jest）。
- 代码检查：`npm run lint`。提交时通过 `husky` + `lint-staged` 自动运行 `eslint --fix`。

**项目约定与常见模式（可直接用作生成/修改代码的规则）**
- API 模块：在 `src/api/` 下每个文件导出业务接口函数；代理/请求基地址通常由环境变量（如 `VUE_APP_BASE_API`）控制。AI 修改 API 时应保持单文件单模块风格。
- Mock 约定：mock 路由在 `mock/index.js` 的 `mocks` 数组中定义，路径前会被拼接 `process.env.VUE_APP_BASE_API`。修改 mock 请更新 `mock/index.js` 并注意 `mock/mock-server.js` 热重载逻辑。
- 国际化：i18n 在 `src/lang/`，`main.js` 中通过 `i18n` 注入到组件；字符串键应使用现有语言包。
- 样式：全局样式位于 `src/styles/`，Element 主题在 `src/styles/element-variables.scss`（有注释提及）。
- 组件命名与放置：可复用组件放 `src/components/`，视图放 `src/views/`，每个页面对应路由条目在 `src/router/` 注册。

**集成点与外部依赖注意事项**
- 后端接口：axios 被集中使用（在 `src/api/`），注意每个模块可能有自定义请求封装（查看 `src/utils` 中是否有封装）。
- 第三方组件：`element-ui`、`vxe-table`、`echarts` 等为关键依赖，修改样式/主题请确认是否影响全局 Element 配置（`main.js` 中有 Element 全局 `size` 配置）。
- 本地 Mock：仓库内置 Mock 以便本地开发，注意生产环境下应禁用 Mock（仓库注释有提示）。

**对 AI 代理的具体指令（如何安全修改/提交）**
- 优先读取并遵循 `src/` 下现有模块结构：修改或添加 API 时在 `src/api/` 新增文件并在需要处导入；新增视图使用 `plop` 模板（`npm run new`）优先。 
- 改动前运行 `npm run lint`，并在提交前确保 `lint-staged` 无报错；单元改动请运行 `npm run test:unit`。 
- 修改 mock 时，编辑 `mock/index.js` 并在 `mock/` 下添加示例数据，热重载会自动生效（参考 `mock/mock-server.js`）。
- 不要擅自改变全局注册（`src/main.js`）的核心插件注入顺序，除非有明确理由并伴随回归测试。

**示例片段（参考）**
- 读取 API 示例：在 `src/api/user.js` 中通常会有 `export function login(data) { return request({ url: '/user/login', method: 'post', data }) }`。
- Mock 条目示例：`mock/index.js` 的 `mocks` 数组中元素形如 `{ url: '/user/login', type: 'post', response: config => { return { code: 200, data: {...} } } }`。

---
如果有要补充的局部细节（比如具体某个自定义请求工具、CI/CD 流程或私有库的使用说明）请告诉我，我会把这些条目合并进此文件。是否需要我现在把 CI 配置、`src/api` 的样例文件或路由结构以链接形式加入文档？
