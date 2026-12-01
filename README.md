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

# 代码规范检查与自动修复（ESLint 9 Flat Config）
pnpm lint
pnpm lint:fix

# 代码格式化（Prettier）
pnpm format
pnpm format:check
```

> 自定义环境可新增 `.env.[mode]` 文件，并在 `package.json` 的 `scripts` 中配置对应 `--mode [mode]`。
> 通过 `import.meta.env` 访问环境变量，自定义变量需以 `VITE_` 开头（如 `VITE_BASE_API`、`VITE_APIFOX_TOKEN`）。

---

## 技术栈与核心特性

| 类别 | 技术选型与说明 |
| --- | --- |
| **核心框架** | `vue@3.5`、`vue-router@5`、`pinia@4`（Setup Store） |
| **构建工具** | `vite@8`（Rolldown）、`@vitejs/plugin-vue@6`、`unplugin-vue-components`、`vite-plugin-env-parse` |
| **UI 与样式** | `ant-design-vue@4`（按需自动引入 + `zh-cn`）、`unocss@66`（`presetWind3` + `@iconify-json/carbon`）、`less` |
| **网络请求** | 基于 `@vueuse/core@15` 的 `createFetch` 二次封装（动态 Token、超时控制、Query 拼接、401 自动登出、忽略 AbortError） |
| **可视化与打印** | `echarts@6`（`echarts/core` 按需引入 + 自动 resize/dispose）、`vue-plugin-hiprint`（局部打印与 PDF 导出） |
| **常用插件** | `v-calendar`、`vue3-tree-org`（局部按需懒加载）、`codemirror-editor-vue3`、`vue-json-pretty`、`vue-esign`、`@fingerprintjs/fingerprintjs@5`、`idcard`、`xlsx`、`jszip`、`lodash-es`、`dayjs` |
| **工程化** | `eslint@9`（Flat Config）+ `eslint-plugin-vue@10` + `prettier@3` + `jsconfig.json` |

### 内置能力一览
- **路由与权限**：标准返回值导航守卫、动态路由权限过滤、404 路由延后注册、登出自动清理动态路由与菜单缓存、登录支持安全站内 `redirect` 跳转。
- **构建与性能优化**：Vite 8 `codeSplitting` 独立拆分 `vendor-vue`、`vendor-antd`、`vendor-echarts`、`vendor-office`、`vendor-editor`；重型插件页面局部按需引入，显著降低首屏体积。
- **业务组件与 Hooks**：`ProTable`（区域滚动高度自适应）、`SearchBox`、`ModalFooter`、`CheckCard`、`TextMark`、`TextEllipsis`、`RadiusTabs`、`Lock` 锁屏、`useModal` 函数式弹窗、`useCountDown` 倒计时。
- **自定义指令**：`v-loading`（按钮防连点 loading，卸载自动清理）、`v-auth`（命名空间按钮级权限）、`v-lazyImg`（基于 `IntersectionObserver` 的图片懒加载，卸载自动停止监听）。
- **视觉与交互**：原生轻量滚动条样式、`NProgress` 页面切换进度条、路由切换内容区自动回顶、Apifox 云端 Mock 数据支持。

---

## 目录结构

```text
src/
├── assets/          # 静态资源
├── components/      # 全局与公共业务组件（ProTable、SearchBox、CheckCard 等）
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
├── utils/           # 存储安全解析、路由事件总线、表格与日期工具
├── vendor/          # Excel / Zip 导出工具
├── bootstrap.js     # 路由守卫、进度条与初始化逻辑
└── main.js          # 应用入口
```

---

## 项目部分截图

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
