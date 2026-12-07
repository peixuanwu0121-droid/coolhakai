# HakkaPulse

給都會生活的客語微學習 PWA。每天花三分鐘，從茶水間、手搖飲到週末返鄉，慢慢把聽得懂的客語變成說得出口的一句話。

## 專案目錄

```text
hakkapulse/
├── prisma/
│   ├── schema.prisma          # PostgreSQL 資料模型
│   └── seed.ts                # 五組生活會話與音樂歌詞種子資料
├── public/
│   ├── icon.svg               # PWA 圖示
│   └── sw.js                  # 基礎離線快取 Service Worker
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── health/route.ts
│   │   │   ├── lessons/route.ts
│   │   │   ├── media/route.ts
│   │   │   └── progress/route.ts
│   │   ├── globals.css        # Mobile-first 響應式樣式
│   │   ├── layout.tsx
│   │   ├── manifest.ts        # Web App Manifest
│   │   └── page.tsx           # 首頁、課程、媒體、測驗與偏好設定
│   └── lib/
│       ├── data.ts            # 可離線使用的種子內容與型別
│       └── prisma.ts          # Prisma 單例
├── .env.example
├── next.config.ts
├── package.json
├── render.yaml                # Render Web Service + PostgreSQL Blueprint
└── tsconfig.json
```

## 本機啟動

需求：Node.js 20.9 以上、npm，以及可連線的 PostgreSQL。複製環境變數範例並填入資料庫連線字串：

```bash
Copy-Item .env.example .env
npm install
npx prisma generate
npx prisma db push
npm run db:seed
npm run dev
```

開啟 [http://localhost:3000](http://localhost:3000)。若尚未設定資料庫，課程和媒體頁仍會用內建資料顯示；完成進度會保存在目前裝置的瀏覽器。資料庫連線後，練習完成紀錄會同步寫入 PostgreSQL。

## 推送 GitHub

在 GitHub 建立空白 repository，於本專案目錄設定 remote 後推送：

```bash
git init
git add .
git commit -m "Build HakkaPulse MVP"
git branch -M main
git remote add origin https://github.com/<你的帳號>/hakkapulse.git
git push -u origin main
```

不要把 `.env` 或資料庫密碼提交至 GitHub；`.gitignore` 已排除 `.env`。

## 部署至 Render

1. 登入 Render，選擇 **New + → Blueprint**，連結上述 GitHub repository。
2. Render 會讀取 `render.yaml`，建立 `hakkapulse` Web Service 與 `hakkapulse-db` PostgreSQL，並把資料庫的 connection string 注入 `DATABASE_URL`。
3. 確認 Blueprint 設定並執行部署。Build Command 會安裝依賴、產生 Prisma Client、執行 `prisma db push`、建置 Next.js，並寫入五組課程與歌詞範例。部署後可用 `/api/health` 確認服務。
4. 若 Render 網址不是預設的 `https://hakkapulse.onrender.com`，請到 Web Service 的環境變數更新 `NEXT_PUBLIC_APP_URL`，然後重新部署。

Render 的免費 PostgreSQL 有效期限、容量及 Web Service 休眠政策可能調整，請在 Render 控制台確認當下方案與資料保留設定。正式長期使用建議採用有備份的付費資料庫。

## MVP 功能

- 首次偏好設定：四縣腔／海陸腔、每日提醒時間。
- 五組都會生活情境，含客語、拼音、華語翻譯、詞彙卡與瀏覽器語音播放。
- YouTube 客家音樂嵌入、逐句歌詞解析面板（示範歌詞導讀時軸）。
- 麥克風跟讀（瀏覽器權限允許時）與捷運安靜模式選擇題。
- XP、連續天數、練習紀錄，以及 PostgreSQL `UserProgress` 寫入 API。
- 可加入主畫面的 manifest、圖示與基礎 Service Worker 快取。

## 資料與瀏覽器支援說明

目前登入使用示範帳號 `demo@hakkapulse.app`，適合 MVP 展示，尚未提供帳號註冊、個人資料隔離或多使用者驗證。提醒時間目前僅保存在裝置偏好，未啟用通知。客語文字和拼音是示範種子，正式教學前請由客語母語顧問校訂。瀏覽器語音使用 Web Speech API 的系統語音合成，可能是華語語音近似示範，並非客語原生錄音。跟讀評分為模擬回饋，錄音只留在瀏覽器、結束即丟棄，不會上傳或進行真正的語音辨識。音樂嵌入使用黃子軒與山平快的《何年何月》示範 MV；面板文字與時軸是教學示範資料，並非該 MV 的逐字歌詞，也不會隨 YouTube 播放進度自動同步。正式上線前，請取得歌詞使用授權並接上 YouTube 播放進度同步。
