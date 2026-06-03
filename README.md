# 记日

一个本地优先的每日记录 MVP。主页面是月历；点击日期弹出小窗口写记录，保存后月视图会用色块和标记显示每天的记录状态。

## 运行

```bash
npm install
npm.cmd run dev -- --host 0.0.0.0
```

本地预览地址：

```text
http://localhost:5173/
```

## 构建

```bash
npm.cmd run build
```

## 数据

记录暂存在浏览器本地 `localStorage`，键名是：

```text
note-your-day.entries.v1
```

当前版本没有账号、云同步、密码锁。安卓端通过 Capacitor 打包为 WebView 应用；后续如果需要更稳的数据能力，可以再逐步把存储换成 SQLite。
