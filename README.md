# LINE Booking Bot Starter (Node.js)

零第三方套件依賴的 **LINE 官方帳號 24H 自動預約後端範本**，專為台灣中小店家（美業、診所、餐飲、課程工作室）設計。

## 核心功能

- **HMAC-SHA256 簽章驗證**：嚴格驗證 `X-Line-Signature`，使用 `crypto.timingSafeEqual` 防止時序攻擊。
- **防重複預約鎖定**：`BookingEngine` 即時檢查時段衝突，避免同一時段重複接單。
- **LINE Flex Message 預約憑證產生器**：自動組裝結構化預約確認卡片 JSON。
- **零外部相依**：純 Node.js 內建模組（`node:http`、`node:crypto`、`node:test`），部署極輕量，可輕鬆移植至 Cloudflare Workers、Render 或 Cloud Run。

## 快速啟動與測試

```bash
# 執行自動化單元測試
npm test

# 啟動 Webhook 伺服器（預設 Port 3000）
LINE_CHANNEL_SECRET=your_secret npm start
```

## 授權

MIT License
