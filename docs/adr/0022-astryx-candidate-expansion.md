# Astryx 候选扩展：Meta 设计系统作为 Beta 候选接入 React 轴

在 React 候选轴新增 [Astryx](https://github.com/meta/astryx)（`astryx`，Meta 开源设计系统，Beta 阶段）真机 Candidate：Form/Table/Modal/Profile/Theme Mode 与现网全对齐后注册进 Switcher，排在 Base UI 之后；React 默认库仍为 Ant Design。前置条件：Astryx 所有版本要求 `react >= 19`，本仓已先按 [ADR-0021](./0021-react-19-baseline.md) 升级 React 19 Baseline。接入决议：**精确锁定** `@astryxdesign/core@0.7.17` 与 `@astryxdesign/theme-neutral@0.7.17`（主题包 peer 对 core 精确匹配），`@stylexjs/stylex` 作为运行时 peer 常规安装；只用 `theme-neutral` 单主题、外观中立，换肤能力不在本批展示范围；不运行 `astryx init`（不向仓库写入 AGENTS.md/CLAUDE.md 指南），组件 API 以 `npx @astryxdesign/cli` 临时查询；CSS 走官方 Vite 方式（fonts/reset/astryx/theme 四行按序导入，无构建插件），随 Showcase 模块懒加载并由 L1 隔离在离开时卸表；`<Theme theme mode>` 直接映射全站 Theme Mode；Beta 状态写进 Library Profile 文案，不扩展 `LibraryProfile` 类型。两处仓内基建需与 Astryx 共存：其一，`postcss-preset-mantine` 的 `lightDarkFunction` polyfill 把原生 `light-dark()` 改写成 Mantine 门控规则，破坏 Astryx 暗色 token，已全局关闭（本仓与 Mantine dist 均不依赖该 polyfill）；其二，Flowbite 的未分层 base 表单重置压过 Astryx 的 `@layer` 控件样式（输入白底、按钮无填充），由 `src/showcases/astryx/astryxBaseFix.css` 在 `[data-astryx-theme]` 域内以 `revert-layer` 恢复。不做的：为多主题换肤加展示入口；引入 `@astryxdesign/lab`/charts 等 canary 包；把 Astryx 挂进 Vue/Vanilla 轴。

## Considered Options

- **运行 `astryx init`**：放弃。它向仓库写 AGENTS.md/CLAUDE.md 并使用例钉死；手动四行 CSS + Theme Provider 是官方明确支持的 Vite 路径。
- **升级 `LibraryProfile` 加 Beta/status 字段**：放弃。为一个库扩展公共类型不划算；档案文案本就承载成熟度描述。
- **单独展示多主题（butter/matcha 等）**：放弃。对比视角外观中立优先；换肤可作为后续独立增强，不阻塞本批。
- **为 Astryx 单独装 React 19 岛**：已由 ADR-0021 否决；全仓 React 19 是既定基线。
