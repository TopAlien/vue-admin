# Vue Admin

基于 **Vue 3.5 + Vite 8 + Ant Design Vue 4 + Pinia 4 + Vue Router 5 + UnoCSS 66** 的中后台管理系统模板，支持动态路由权限、按钮级权限指令、局部按需加载、多环境构建与 Vite 8 Rolldown 分包优化。

### 参考项目
- ProTable 封装参考：[base-admin-naive](https://github.com/TopAlien/base-admin-naive) / [vue3-admin-cli](https://github.com/TopAlien/vue3-admin-cli) / [Ant Design ProTable](https://procomponents.ant.design/components/table)

---

## 快速开始

### 环境要求
- Node.js `>= 20`（推荐 `22+` / `24+`）
- pnpm `>= 10`

### 安装与运行

```bash
# 安装依赖
pnpm install

# 启动开发环境（--mode dev）
pnpm dev
```

### 构建与工程化脚本

```bash
# 打包开发环境 / 测试环境 / 正式环境
pnpm build:dev
pnpm build:test
pnpm build:prod

# 本地预览构建产物
pnpm preview

# 运行回归测试
pnpm test

# 代码规范检查与自动修复（ESLint 9 Flat Config）
pnpm lint
pnpm lint:fix

# 代码格式化（Prettier）
pnpm format
pnpm format:check
```

> 自定义环境可新增 `.env.[mode]` 文件，并在 `package.json` 的 `scripts` 中配置对应 `--mode [mode]`。
> 通过 `import.meta.env` 访问环境变量，自定义变量需以 `VITE_` 开头（如 `VITE_BASE_API`、`VITE_APIFOX_TOKEN`）。

### 自动导入

[`vite.config.js`](./vite.config.js) 中的 `unplugin-vue-components` 会递归扫描 `src/components` 下的 `.vue` 文件，并在编译模板时按使用情况注入组件导入。业务页面可以直接写 `<ProTable />` 或 `<ModalFooter />`，分别对应 `src/components/pro-table/index.vue` 和 `src/components/modal-footer/index.vue`。

在脚本里把组件当作变量使用时，例如 `h(ProTable)` 或 `<component :is="ProTable" />`，请显式导入该组件。模板中的 `<a-table>` 等 Ant Design Vue 组件由 `AntDesignVueResolver` 解析。

`unplugin-auto-import` 负责脚本中的 Vue API 和 `dayjs`，例如 `ref`、`computed` 和 `watch`。插件生成 `auto-imports.d.ts` 和 `eslint-auto-imports.mjs`，供编辑器补全和 ESLint 使用。

---

## 技术栈与核心特性

| 类别 | 技术选型与说明 |
| --- | --- |
| **核心框架** | `vue@3.5`、`vue-router@5`、`pinia@4`（Setup Store） |
| **构建工具** | `vite@8`（Rolldown）、`@vitejs/plugin-vue@6`、`unplugin-vue-components`、`unplugin-auto-import`、`vite-plugin-env-parse` |
| **UI 与样式** | `ant-design-vue@4`（按需自动引入 + `zh-cn`）、`unocss@66`（`presetWind3` + `@iconify-json/carbon`）、`less` |
| **状态枚举** | `enum-plus@3.4`（统一收口业务状态、下拉选项及颜色/图标扩展元数据） |
| **网络请求** | 基于 `@vueuse/core@15` 的 `createFetch` 二次封装（动态 Token、超时控制、Query 拼接、401 自动登出、忽略 AbortError） |
| **可视化与打印** | `echarts@6`（`echarts/core` 按需引入 + 自动 resize/dispose）、`vue-plugin-hiprint`（局部打印与 PDF 导出） |
| **常用插件** | `@open-file-viewer/vue` + `pdfjs-dist`（PDF/Office/代码/多媒体/压缩包本地预览）、`v-calendar`、`vue3-tree-org`（局部按需懒加载）、`codemirror-editor-vue3`、`vue-json-pretty`、`vue-esign`、`@fingerprintjs/fingerprintjs@5`、`idcard`、`xlsx`、`jszip`、`lodash-es`、`dayjs` |
| **工程化** | `eslint@9`（Flat Config）+ `eslint-plugin-vue@10` + `prettier@3` + `jsconfig.json` |

### 内置能力一览
- **路由与权限**：标准返回值导航守卫、动态路由权限过滤、404 路由延后注册、登出自动清理动态路由与菜单缓存、登录支持安全站内 `redirect` 跳转。
- **工作台与交互体验**：新版 Dashboard 数据工作台（KPI 卡片 + ECharts 折柱趋势 + 新手漫游引导 `Tour`）、Header 同行多页签缓存（`TabsBar` + `KeepAlive` + 右键菜单）、全局 `Cmd/Ctrl + K` 命令面板模糊直达菜单。
- **构建与性能优化**：Vite 8 `codeSplitting` 独立拆分 `vendor-vue`、`vendor-antd`、`vendor-echarts`、`vendor-office`、`vendor-editor`、`vendor-file-viewer`；重型插件页面局部按需引入，显著降低首屏体积。
- **高级表格与表单**：对标 Ant Design ProTable 的 `pro-table`（8 个专题实战页）、分步审批表单（`StepsForm`）、动态联动与防丢失表单（自动草稿暂存 + `onBeforeRouteLeave` 离开拦截）。
- **硬核工程案例**：大文件分片上传（SHA-256 秒传 + 并发队列 + 断点续传）、十万级虚拟滚动列表（`useVirtualList`）、`AbortController` 竞态取消与并发池、Canvas 图片压缩旋转导出、JSON/配置行级 Diff 对比器。
- **可视化与文件预览**：ECharts 6 按需引入（柱状/折线/饼图/雷达/漏斗/实时仪表盘/散点/热力矩阵/贡献日历）、Open File Viewer 本地文件预览（PDF/Office/代码/多媒体/压缩包）。
- **自定义指令**：`v-loading`（按钮防连点 loading，卸载自动清理）、`v-auth`（命名空间按钮级权限）、`v-lazyImg`（基于 `IntersectionObserver` 的图片懒加载，卸载自动停止监听）。

---

## 目录结构

```text
src/
├── assets/          # 静态资源
├── components/      # 可在模板中自动导入的公共组件（ProTable、ModalFooter、CheckCard 等）
├── config/          # 全局配置与 UnoCSS 图标 safelist
├── directive/       # 自定义指令（v-auth、v-loading、v-lazyImg）
├── hooks/           # 通用组合式函数（useFetch、useModal、useCountDown）
├── layout/          # 主布局（Header、Sider、ColumnTabs、Menu）
├── lib/             # 第三方库按需初始化（ECharts）
├── mock/            # 本地 Mock 数据
├── pages/           # 业务与功能演示页面
├── router/          # 基础路由、404 路由与分组动态路由
├── service/         # 接口路径常量定义
├── store/           # Pinia Setup Store（user-info、dynamic-router、side-menu、setting）
├── styles/          # 全局 Less 样式与变量
├── utils/           # 公共业务枚举（enum.js）、存储安全解析、路由事件总线、日期工具
├── vendor/          # Excel / Zip 导出工具
├── bootstrap.js     # 路由守卫、进度条与初始化逻辑
└── main.js          # 应用入口
```

---

## 项目部分截图

### 新版核心界面
![工作台与趋势分析](public/shot-dashboard.png)
![ProTable 查询表格](public/shot-pro-table.png)
![ProTable 行内编辑](public/shot-editable.png)
![Open File Viewer 文件预览](public/shot-file-viewer.png)
![大文件分片上传与断点续传](public/shot-chunk-upload.png)
![热力矩阵与贡献日历图表](public/shot-charts.png)

### 更多历史演示截图
![img14.png](public/img14.png)
![img15.png](public/img15.png)
![img16.png](public/img16.png)
![img.png](public/img.png)
![img.png](public/img1.png)
![img.png](public/img2.png)
![img.png](public/img3.png)
![img.png](public/img4.png)
![img5.png](public/img5.png)
![img.png](public/img6.png)
![img7.png](public/img7.png)
![img8.png](public/img8.png)
![img9.png](public/img9.png)
![img10.png](public/img10.png)
![img11.png](public/img11.png)
![img12.png](public/img12.png)
![img13.png](public/img13.png)

---

## ProTable 与 enum-plus 使用指南

`ProTable` 统一使用标准 `{ title, dataIndex }` 列配置，原生集成 `enum-plus`：

```vue
<script setup>
  import { ref } from 'vue'
  import { PublishStatusEnum, FilterMethodEnum } from '@/utils/enum.js'
  import { mockFetchSearchList } from '@/mock/data.js'

  const tableRef = ref(null)

  const columns = [
    { title: '序号', dataIndex: 'index', valueType: 'indexBorder', width: 64 },
    { title: '集合编号', dataIndex: 'no', search: true, copyable: true },
    { title: '集合名称', dataIndex: 'name', search: true, ellipsis: true },
    { title: '筛选方式', dataIndex: 'fs', search: true, valueEnum: FilterMethodEnum },
    { title: '内容量', dataIndex: 'num', search: true, valueType: 'digit', sorter: true },
    { title: '创建时间', dataIndex: 'createTime', valueType: 'dateTime', sorter: true },
    { title: '状态', dataIndex: 'status', search: true, valueEnum: PublishStatusEnum },
    { title: '操作', dataIndex: 'action', key: 'action', width: 140, fixed: 'right' }
  ]
</script>

<template>
  <ProTable
    ref="tableRef"
    header-title="查询表格"
    row-key="no"
    columns-state-key="search-list"
    :columns="columns"
    :request="mockFetchSearchList"
    :row-selection="{}"
  >
    <template #extraR>
      <a-button type="primary" @click="tableRef?.reload()">新建</a-button>
    </template>

    <template #bodyCell="{ column, record }">
      <!-- 只需自定义关心的列，其余列自动走内置 valueEnum / valueType / copyable 渲染 -->
      <template v-if="column.key === 'action'">
        <a>编辑</a>
      </template>
    </template>
  </ProTable>
</template>
```

### 核心配置项说明
- **列声明式属性**：
  - `search: true`：自动加入顶部查询栏（支持列级 `transform: (val) => ({ startDate, endDate })` 拆分日期区间）。
  - `valueEnum`：直接传入 `enum-plus` 实例，单元格自动读取 `.label()` 并在存在 `color`/`status` 元数据时渲染 `a-badge`（配合 `valueType: 'tag'` 可渲染彩色 `a-tag`）。
  - `valueType`：支持 `'index'` | `'indexBorder'` | `'date'` | `'dateTime'` | `'dateRange'` | `'digit'` | `'money'` | `'percent'` | `'progress'` | `'tag'` | `'avatar'` | `'code'` | `'image'` | `'select'` | `'option'`。
  - `editable`：行内编辑模式下自动匹配输入控件，传 `editable: false` 锁定只读列。
  - `copyable: true`：自动附带一键复制图标；`hideInTable: true` / `hideInSearch: true` 控制显隐。
- **组件 Props 与实例方法**：
  - `request(params, sorter, filters)`：托管分页、加载态与并发防竞态；支持 `polling`（定时自动轮询，最小 2000ms）、`debounceTime`、`beforeSearchSubmit`、`postData`。
  - `search`：传 `{ filterType: 'light' }` 切换紧凑单行轻量筛选条（`LightFilter`）；传 `false` 隐藏搜索栏。
  - `editable`：开启行内可编辑表格（`{ type: 'single' | 'multiple', onSave, onDelete, onCancel }`），支持 `v-model:data-source`。
  - `toolbar` & `options`：支持 `toolbar.menu` 状态分段 Tabs、`subTitle`、`tooltip`、`options.search` 右侧快捷搜索框，以及刷新 / 密度 / 列设置（显隐、排序、左右固定列，`columnsStateKey` 本地持久化）/ 全屏。
  - `ref` 暴露方法：`reload()`、`reloadAndRest()`、`reset()`、`clearSelected()`、`startEditable(rowKey)`、`cancelEditable(rowKey)`、`saveEditable(rowKey)`、`getParams()`、`getDataSource()`。

### 内置演示路由（`/list` 菜单组）
- `/list/search`：综合查询表格（栅格折叠查询、排序、多选批量删除、复制与持久化）
- `/list/editable`：行内编辑表格（单行/多行实时编辑、新增行自动进入编辑态）
- `/list/polling`：轮询监控表格（2.5s 自动轮询、顶部状态 Tabs、快捷搜索、可展开日志行、底部汇总栏）
- `/list/light`：轻量筛选报表（`LightFilter`、日期区间 `transform`、多级分组表头、左右固定列与区域滚动）
- `/list/split`：左右联动表格（左侧节点选择通过 `:params` 自动驱动右侧日志表格重载）
- `/list/nested`：嵌套子表格（`#expandedRowRender` 内嵌精简子 `ProTable`）
- `/list/manual`：手动触发与防抖（`manual-request`、`debounce-time`、自定义 `#emptyText`）
- `/list/value-type`：ValueType 展厅（内置全量 `valueType` 与空值占位速查）

---

## 路由配置示例

```js
import Layout from '@/layout/index.vue'

const BASE_URL = '/other'

export default [
  {
    // path 必须写完整路径，用于路由与侧边菜单高亮匹配
    path: BASE_URL,
    component: Layout,
    name: 'Com',
    // icon 为 carbon 时需同步在 src/config/icons.js 的 safelist 中声明
    // meta: { icon, hideInMenu, title, isGroup }
    meta: {
      title: '组件',
      // 需要显示到左侧 column tab 中的分组
      isGroup: true,
      icon: 'i-carbon-ibm-cloud-transit-gateway'
    },
    children: [
      {
        path: `${BASE_URL}/list-1`,
        name: 'List-1',
        meta: {
          title: '列表-1',
          icon: 'i-carbon-list-boxes'
        }
      }
    ]
  }
]
```

---

## 自定义指令说明

1. **`v-loading`**（`src/directive/loading.js`）
   - 按钮点击防连点 loading，默认持续 `1500ms`，支持自定义时长：`v-loading="2000"`。
   - 内部通过 `WeakMap` 管理事件监听与定时器，组件卸载时自动清理。

2. **`v-auth`**（`src/directive/hasAuth.js`）
   - 按钮级权限控制，支持修饰符与对象命名空间写法：
     ```html
     <a-button v-auth.user="'api/user/list'">查看</a-button>
     <a-button v-auth.user="['api/user/list', 'api/user/detail']">详情</a-button>
     <a-button v-auth="{ user: ['api/user/list'], setting: ['api/auth/add'] }">多模块</a-button>
     ```

3. **`v-lazyImg`**（`src/directive/lazyImg.js`）
   - 基于 `useIntersectionObserver` 的图片懒加载指令，用法：`v-lazyImg="imageUrl"`。
   - 图片进入视口或元素卸载时自动停止观察，避免内存泄漏。

---

## 开发经验与备忘

1. **合理使用 `watch`**：避免对大对象做隐式深度监听，监听属性时优先使用 getter 函数：
   ```js
   watch(
     () => state.value.list,
     (newVal, oldVal) => {
       // ...
     }
   )
   ```

2. **判断父组件是否传入了事件回调**：
   ```vue
   <!-- 父组件 -->
   <ModalFooter @confirm="handleConfirm" />

   <!-- 子组件：在 props 中声明 onConfirm / onCancel 即可直接判断 -->
   <script setup>
     const props = defineProps({
       onConfirm: Function,
       onCancel: Function
     })
   </script>
   ```

---

## 推荐资源

- [图表参考（PPChart）](http://ppchart.com/#/)
- [插画（unDraw）](https://undraw.co/illustrations)
- [404 插画](https://error404.fun/)
- [打印插件（vue-plugin-hiprint）](https://www.npmjs.com/package/vue-plugin-hiprint)
- [数据 Mock（Apifox）](https://apifox.com/)
