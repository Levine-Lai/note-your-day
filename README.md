# 记日

一个本地优先的每日记录 MVP。打开后选择日期，写几句，选一个颜色，保存；月视图会用颜色和深浅显示每天的记录状态。

## 运行

```bash
npm install
npm run dev
```

本地预览地址：

```text
http://127.0.0.1:5173/
```

## 构建

```bash
npm run build
```

## 数据

记录暂存在浏览器本地 `localStorage`，键名是：

```text
note-your-day.entries.v1
```

当前版本没有账号、云同步、密码锁。后续如果包成安卓 app，可以先用 Capacitor，把这个 PWA 装进 Android WebView；再逐步把存储换成更稳的 SQLite。
