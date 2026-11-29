# Pine（M1）集成验收与答辩

## 个人任务与代码定位

| 负责事项 | 代码或交付物 |
| --- | --- |
| 组装 Vue、Pinia 和 Router | `src/main.js` |
| 页面路由、商品 ID、404 | `src/router/index.js` 与 `src/views/NotFoundView.vue` |
| 导航、高亮和页面布局 | `src/components/NavBar.vue` 与 `src/App.vue` |
| 集成组员分支 | M2 首页与需求、M3 界面与详情、M4 发布与商品管理、M5 订单与演示文档 |
| 回归与交付 | 本文、README、`screenshots/` |

合并时保留 M3 的界面与本地账号，接入 M2 的 SearchBar、M4 的共享商品表单和管理操作、M5 的订单状态机。商品和订单合在同一条本地存储记录中，保存成功后再更新页面。原有商品数组可继续读取。

## 集成验收

| 集成点 | 实测 |
| --- | --- |
| 1 · 页面和导航 | 首页、详情、发布、个人中心、订单和收藏可打开，未知路径显示 404 |
| 2 · 首页和详情 | 搜索无匹配时显示 0 件商品，直接打开 `/product/1` 显示正确详情 |
| 3 · 交易流程 | 表单校验、发布、首页可见、编辑、下架及重新上架。访客 102 下单后买家无确认按钮，访客 101 确认完成，刷新仍保留结果 |
| 4 · 工程和适配 | `npm ci`、`npm install`、`npm run dev`、`npm run lint`、`npm run format:check`、`npm run build` 通过。Chromium 检查了 375px 路由页面宽度和 1280px 首页，无横向溢出，主流程无页面脚本异常 |

[桌面端首页](../screenshots/home-desktop.jpg) · [手机宽度订单页](../screenshots/orders-mobile.jpg)

以上为工程回归结果。课程现场演示和组员签字由小组按课程安排完成。

## Pine 答辩提示

- 路由表把地址映射到页面。`/product/:id` 中的 ID 由 `route.params.id` 提供，详情页用它从商品 store 取出对应记录。未知路径会进入 404 页。
- `main.js` 安装 Pinia 和 Vue Router。`App.vue` 保留公共导航，由 `RouterView` 根据当前地址加载页面，导航链接由 Router 管理高亮。
- 集成时重点解决的是同一功能在不同分支存在两套实现。表单统一走 `ProductForm.vue`，购买统一走订单 store。发布、编辑和交易复用商品 store 的持久化入口。
- 现场可用 101 发布并打开商品详情，再切 102 购买，最后在订单页切回 101 确认，刷新说明持久化。各模块的原始实现由对应成员讲解。
