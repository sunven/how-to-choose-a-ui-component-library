# React 19 Baseline（全仓由 React 18 升级到 19）

React 外壳的全部 React Candidate（antd、MUI、shadcn/ui、Arco Design、Semi Design、Mantine、Base UI、daisyUI/Bootstrap/Bulma 的 React 真机承载）统一升级到 React 19（`react`/`react-dom` `^19`，`@types/react(-dom)` `^19`）。动因：Astryx（`@astryxdesign/core` 所有版本）要求 `react >= 19`，而本站是单一 React 树，无法只为单库引入第二份 React；React Router 7 与 Vite 6 均原生支持 React 19。已知兼容代价与处置：antd v5 的静态方法在 React 19 下需要官方补丁 `@ant-design/v5-patch-for-react-19`，本站不用补丁，而是把 Showcase 中的 4 处 `message.*` 静态调用改为 `App.useApp()` 的 context 版本（antd 官方推荐用法，且对比台应示范正确 API）；antd v5 在 React 19 下仍会打印一条 dev-only 兼容提示（`v5 support React is 16 ~ 18`），组件级与 context 级 API 已验证无碍，未来若需静态 API 再引入官方补丁。Semi Design 内部在 React 19 下会打印 `element.ref` 弃用报错（渲染与交互正常）；其传递依赖 `react-window@1.8.2` 的 peer 范围停留在 React 15/16，属过期声明。验收：48 个 vitest 用例、生产构建、浏览器逐库走查全部 22 个 Candidate（antd 全量 CRUD + 校验 + toast + 暗色；其余库渲染与场景检查）。

## Considered Options

- **为 Astryx 单独跑 React 19（双 React 版本共存 / iframe 岛）**：放弃。同一 React 树无法混版；别名多实例或 iframe 宿主都是为单库付出的长期架构债，且破坏现有 Vue Island 之外的挂载模型。
- **留在 React 18、暂缓 Astryx**：放弃。升级面可控（Vite 6 + React Router 7 已支持 19），测试与浏览器走查能兜底，拖延只会让后续升级成本更高。
- **引入 `@ant-design/v5-patch-for-react-19`**：放弃。本站已无 antd 静态方法调用，context 化改造零新增依赖且更符合 antd v5 官方最佳实践。
- **某候选库不兼容则降级/移除该库**：保留为兜底，但未触发。实测除上述控制台噪音外无运行时问题。
