# 給 AI agent 的工作說明

這份是給接手的 AI agent（Claude、ChatGPT/Codex、Cursor…）看的：哪裡改什麼、哪些不能碰，特別是**翻譯**。
人看的說明在 `README.md`；`CLAUDE.md` 只是指到這裡。

## 先記住的規則

0. **作者看網站多半用電腦，給的版面意見（字太大、太空、排版）通常是從電腦版看到的。** 先照意見改電腦版，再看手機版要不要用適合手機的方式跟著調整（手機不是不改，只是意見不一定直接套用到手機）；兩種都要檢查。
1. **不要手改產生出來的 HTML。** `index.html`、`works/`、`workshops/`、`about/`、`blog/`、`performance/` 與 `press/`（現在只是轉址）、`friends/`、`de/`、`zh/`、
   `impressum/`、`datenschutz/`、`sitemap.xml`、`robots.txt`、`llms.txt`、`blog/feed.xml`，還有根目錄那些舊 Wix 網址的
   轉址資料夾（`cv/`、`post/`、`sun/`、`fall/`、`beneath/`…）全部由 `scripts/build.py` 產生，下一次建置就會被覆蓋。
   要改就改來源（`data/`、`posts/`、`scripts/build.py`、`assets/`）。
2. **改完要重建。** `pip install markdown pillow fonttools brotli && python3 scripts/build.py`（沒有 Pillow 也能建，但圖片就不會有 `srcset` 小圖，頁面會跟著變）。產生的檔案可以一起 commit；
   就算沒有，push 到 main 之後 `.github/workflows/build.yml` 也會重建並自己 commit「Rebuild pages」。
3. **三種語言要一起改。** 新增或修改任何顯示在網頁上的文字，英文、德文、繁體中文都要處理（見下面〈翻譯〉）。
4. **另一個 repo 的東西不要動。** `aprilcoffee.github.io` 上的 `sun/` 和 `heat_as_image/` 是獨立作品，絕對不要改；
   那邊的 `liutingchun/` 已封存，只剩轉址到 liutingchun.com 的頁面（`liutingchun/assets/analytics.js` 要保留，sun 跟 heat 會載入它）。
   所有改動都在這個 repo（portfolio）。
5. **不放祕密。** API key、token 只放在 GitHub Secrets／Cloudflare，不寫進任何檔案。`wiki/raw/private/` 不進 git，
   wiki 裡不能有私人資料（地址、電話、健康、家人、財務）。
6. `data/site.json` 也是後台（`/admin/`）在改的檔案。改之前先 `git pull`，避免蓋掉作者剛從後台發佈的內容。

## 檔案地圖：要改什麼，去哪裡

| 想改的東西 | 檔案 |
|---|---|
| 作品、表演紀錄、工作坊、CV、講座錄影與他人評論（`press`）、朋友、文章列表、網站名稱／描述／statement（SEO 用）／首頁大字 `home_text`／email／GA／對話框網址 | `data/site.json` |
| 文章內文（中文部落格，不翻譯） | `posts/<slug>.md` |
| 介面文字（選單、按鈕、頁面引言、對話框提示…） | `scripts/build.py` 的 `UI` 字典 |
| 頁面結構、HTML、SEO（title、canonical、hreflang、JSON-LD、sitemap） | `scripts/build.py` |
| Impressum、Datenschutz（只有德文） | `scripts/build.py` 裡 `page("impressum/"…)`、`page("datenschutz/"…)`、`CHAT_PRIVACY` |
| 字型 | `assets/fonts/`（都是 SIL OFL 開源字型，放在自己的伺服器；`fonts.css`、Minipax、粉圓由 `scripts/build-fonts.py` 產生，`fonts-google.css` 與芫荽的切片由 `scripts/fetch-google-fonts.py` 從 Google Fonts 下載一次，都不要手改；授權在 `assets/fonts/LICENSES/`，出處標示在 Impressum 的「Schriften」段落）。中文的分工：`--text` 內文（Minipax＋讀者裝置的系統黑體，跟臉書一樣：蘋果是蘋方、Windows 是微軟正黑體、Android 是 Noto Sans CJK；作品文字、About、工作坊、CV）；`--display` 標題、選單、卡片標題（Minipax Bold＋LTC Round／粉圓）；`--note` 中文小字與說明（Minipax＋芫荽 Iansui：首頁問答框下方那段文字（2026-10 從粉圓改成芫荽、縮小、三語都不分段）、卡片關鍵字、頁首引言、表演與講座說明、CV 跳轉列、圖說）；問答框用 `--mono`，中文落到芫荽。2026-10 試過內文用粉圓，無法閱讀，不要再用粉圓排內文；源起明體、仙人掌明體、思源宋體 Medium 都試過，作者不喜歡，內文改用系統黑體 |
| 樣式 | `assets/style.css`（全部用 rem；桌機 `html{font-size:80%}`（2026-12 試過放大到 87.5% 與內文 16px，作者覺得整體太大；比較其他藝術家網站（Philipp Schmitt 17px、Anna Ridler 16px）後取中間：閱讀內文 15px（`--fs-body` 1.1719rem：作品說明、文章），導言、工作坊摘要 17px，作品標題 26px、頁面標題 30px；About 頁再小一級：簡介 16px、長文 14px、CV 13.5px；About 頁在寬螢幕（≥1025px）是左右兩欄（2026-12，作者選的「左側固定目錄」）：左欄固定不捲動（標題、簡介、信箱、CV 分類目錄，目前讀到的分類會標「→」，`site.js`），右欄是第一人稱長文，接著整份 CV 一欄往下排（不再兩區並排）；手機照順序排成一欄；作品列表在寬螢幕是三欄（`large` 變成兩欄寬、一列高的橫幅，`wide` 與一般卡片都是一格 3:2），平板三欄、手機兩欄照舊；區塊間距 2026-12 收緊（`.sub-sec` 3.5rem、`.sub-head` 下方 1.5rem），作者希望排得密一點），≤800px 用 91.5%（手機閱讀內文 16px，跟一般 App 差不多：`--fs-body` 1.0938rem；導言、簡介大一級 `--fs-lead`；CV 約 15px；手機的這些字級寫在 `style.css` 最後面，才蓋得過桌機的設定；問答框輸入欄固定 16px，避免 iOS 自動放大）；斷點 1024px、800px；大螢幕整頁（選單、內容、頁尾）最寬到 `--wrap`（108rem）並置中，靠 `--pad` 自動加大左右留白）。2026-12 起選單在頁面上方（`layout()` 的 `<header class="side">`：名字、主選單、語言切換，捲動時固定在上方；手機收成「選單」按鈕），原本側欄下方的部落格、朋友、email、連結、Impressum 移到每頁最下方的 `<footer class="side-foot">`，訊號線特效也在那裡；頁面內容因此用滿整個寬度 |
| 選單、語言切換等前端行為 | `assets/site.js` |
| p5.js 背景特效（首頁字元場、側欄訊號線） | `assets/effects.js`；首頁字元場裡藏的藍色標題是 `site.hidden_links`（每筆 `text`、`url`；後台「首頁背景藏的標題」），游標靠近才浮現，浮現時點一下前往連結：站內路徑由 `build.py` 的 `hidden_links()` 加上語言前綴，完整網址（文章）照原樣。只放近期的作品、工作坊、講座與文章，英文即可 |
| 首頁問答框的前端（打字機效果、ASCII 顯卡風扇與溫度顏色） | `assets/chat.js`；ASCII 顯卡由 `build.py` 的 `_ask_gpu()` 產生，HTML 在 `ask_box()` |
| GA4 同意橫幅 | `assets/analytics.js` |
| 問答的 AI 規則、模型、連結工具 | `worker/src/index.js`（`RULES`、`suggest_links`、`localize()`），設定在 `worker/wrangler.toml`。另有很少用的 `look_up` 網路查詢：只給「天氣、今天的新聞」這類即時問題，每題最多一次，關於庭均的事實仍只來自 wiki；用的模型是 `wrangler.toml` 的 `SEARCH_MODEL`，刪掉那行就關閉。Datenschutz 的 `CHAT_PRIVACY` 有一句說明。推薦讀物來自 `wiki/pages/topics/seminar-reading-list.md`，每次只推一兩篇 |
| 問答紀錄（每次提問與回答，存在 Cloudflare D1，不存 IP） | 寫入：`worker/src/index.js` 的 `save()`、主題分類 `TOPICS`；本機查看：`python3 worker/log-viewer.py`（說明在 `worker/README.md`）。改了存的內容要同步改 Datenschutz 的 `CHAT_PRIVACY` |
| 問答的知識（作品、經歷、說法） | `wiki/`（規則見 `wiki/CLAUDE.md`） |
| `llms.txt` 最後的彩蛋（ASCII 顯卡、給 agent 的話、藝術家介紹） | `data/llms-extra.md`（原樣接在後面） |
| 圖示、分享圖 | `favicon.ico`、`assets/favicon-32.png`、`assets/apple-touch-icon.png`、`assets/icon-192/512.png`、`site.webmanifest`、`images/og-latent-heat-wafer.jpg`（`site.og_image`，後台「預設分享縮圖」；換圖時用新檔名，臉書才會重新抓）。預設分享圖刻意用直式（800×1200）：臉書遇到直式圖會用「左小圖、右文字」的版型，小字能顯示三、四行；橫式 1200×630 會變成大圖、小字只剩一行。作品與工作坊的分享卡片仍是橫式大圖 |
| 圖片與影片檔 | `images/wix/`（新的 Wix 圖用 `scripts/download-images.sh` 下載） |
| 分享預覽（貼到臉書、LINE、IG 私訊等時出現的標題、小字與圖） | `build.py` 的 `layout()` 產生 `og:title`、`og:description`（就是頁面描述）、`og:image`（含寬高與替代文字）、`og:locale:alternate`；`og_image()` 把本機圖片轉成最長邊 1200px 的 JPEG 放在 `images/_og/`（因為 LINE 等不顯示 WebP），自動產生並一起 commit，不要手改。作品與工作坊的分享圖是自動做的卡片（`og_card()`：封面或 `share_image` 裁成 1200×630，下方深色漸層加 Minipax 標題與「Ting-Chun Liu · 年份」，存在 `images/_og/cards/<slug>-<雜湊>.jpg`，標題或圖換了就換檔名；需要 fonttools＋brotli 讀 Minipax）。網站小圖示（favicon、apple-touch-icon、icon-192/512）是 Latent Heat Generation 的 UV 印刷晶圓：整片圓形晶圓當邊框，透視拉正成正圓、去背（透明）；apple-touch-icon 因為 iOS 不支援透明，墊白底。跟預設分享圖同一件。首頁與關於頁另有分享用的標題 `site.share_title`（+ `_de/_zh`，例如「Ting-Chun Liu – Media Art, Critical AI, Artistic Research」，分隔用短的「–」（全形 —— 貼上時看起來怪）），只影響 `og:title`／`twitter:title`，`<title>` 仍是名字；臉書手機 App 常不顯示小字，但一定顯示標題。預覽小字的來源（都能在後台改）：首頁與關於頁＝同一份 `site.share_about`（+ `_de/_zh`；留空時首頁用 `site.description`、關於用 `about.bio`）；每件作品＝`works[].summary`（留空用說明文字開頭）；每個工作坊＝`workshops[].summary`；作品列表、講座與工作坊、部落格、朋友頁＝`site.share_works`／`share_workshops`／`share_blog`／`share_friends`（+ `_de/_zh`，留空用 `UI` 的 `*_desc`，`build.py` 的 `share_text()`）。改了之後臉書要用 Sharing Debugger 重新抓才會更新；臉書新版貼文常只顯示圖、網域與標題，不一定顯示小字 |
| 作品頁圖片排版 | `works[].images` 依重要性分三級（2026-12 起，`build.py` 的 `work_img()`、`LEVEL`）：行尾加「 \| wide」（或 `large`）＝佔滿整寬（重點、圖表與投影片）；不加＝兩張一列；加「 \| small」＝三張一列（細節、截圖）。同一列的圖照原比例排、共用同一個高度（`img_ratio()`、CSS 的 `.prow`），不裁切；連續同一級的圖才會排在同一列，湊不滿一列時照該級的寬度靠左。沒有影片時第一張預設整寬。後台作品分頁的圖片欄也這樣寫。要圖說的圖寫成 `{"src", "wide", "alt", "alt_de", "alt_zh"}`（後台一行：「路徑 \| wide \| 圖說 \| DE \| 中文」，第二欄也可以寫 small 或空著；dict 用 `size: small`），圖說會同時當替代文字並顯示在圖下方（`build.py` 的 `work_img()`），例如 Latent Heat Generation 的系統圖 |
| 響應式小圖 | `images/_w/<寬度>/…webp`（480、960），由 `build.py` 的 `srcset()` 用 Pillow 自動產生並一起 commit，不要手改；原圖換了會自動重做 |
| 本機查看 GA（依國家、城市看讀了哪些頁面與互動） | `scripts/ga-viewer.py`（GA4 Data API＋服務帳號金鑰，金鑰放 repo 外面；說明在 `README.md`〈網站訪客〉）；新增 GA 事件時，在它的 `EV`（中文說明）與 `HOT` 加上 |
| GA 語言分組與問答事件 | `assets/analytics.js` 把頁面語言設成 `content_group`；`assets/chat.js` 的 `track()` 送 `chat_question`（不含問題文字）與 `chat_link`。`assets/site.js` 的 `videoEvent()` 送 `video_open`（`video_title`、`video_host`、`video_section`＝talks／performances／work、`link_url`），點講座錄影、表演紀錄或作品頁的影片時觸發；要在 GA 報表看到標題，需在 Custom definitions 註冊 `video_title`。改了要同步 Datenschutz 的 GA 段落 |
| 講座、工作坊與書寫頁（`/workshops/`，每個工作坊另有 `/workshops/<slug>/`；選單名稱 講座、工作坊與書寫／Talks, Workshops & Writing／Vorträge, Workshops & Texte） | `data/site.json` 的 `workshops[]`：`slug`、`title`、`summary`（卡片與頁首的一句話）、`text`（用 `# ` 分小標，`· ` 開頭的行當清單）、`with`、`held`（場次，每行一場，放在頁面最下方）、`card`（卡片用的 3:2 裁切圖，`images/workshops/<slug>/card.jpg`，1200×800；留空就用第一張圖；分享卡片仍用 `share_image` 或第一張圖）、`images`（第一張是封面；可以是路徑字串，或 `{"src", "alt", "alt_de", "alt_zh"}`，後台一行寫成「路徑 | 說明 | DE | 中文」），除 `slug`／`with`／`images` 外都有 `_de/_zh`。這頁是在介紹「可以辦哪些工作坊」，辦在哪裡只放在 `held`。圖片放 `images/workshops/<slug>/`（見該資料夾 `README.md`）。頁面順序（2026-12 起）：引言 → 跳轉列 →「即將舉行」（作者希望放最上面；每場一行：左邊日期、右邊內容）→「書寫」→「工作坊」卡片 → 講座錄影（`press[]` 的 `group: watch`）→「過往講座與工作坊」→ 聯絡。「即將舉行」與「近期場次」都來自 CV 的「Lectures, Talks & Workshops」區塊：CV 行的 `date`（YYYY-MM-DD，後台 CV 每行的第 6 欄）在建置日之後就算即將舉行（這種還沒發生的行不會出現在 About 的 CV，日期過了之後下一次重建才會移進去），過往講座與工作坊是其餘最新 6 筆；「書寫」來自 CV 的「Publications & Writing」，是精簡列表（小預覽圖，加上分行的標題、副標、出處，再加年份；CV 行的 `title`／`title_zh`、`subtitle`（不翻譯）、`venue`＋`_de/_zh`，後台 CV 每行最後六欄；沒填就照 `text` 一行顯示），預覽圖是 CV 行的 `thumb`（後台第 7 欄；目前指向 `images/texts/thumbs/` 裡為列表裁好的 4:3 小圖（480×360），原圖保留不動；留空時 `fetch-talk-thumbs.py` 在建置時抓該頁的 og:image）。頁首有跳轉列。工作坊是圖在上的卡片（寬螢幕四張一列，手機兩張，說明最多四行／手機三行）；每一區用不同的版式（`assets/style.css` 的 Talks, Workshops & Writing (4)）：書寫維持「小圖＋文字」的列（寬螢幕兩欄；試過圖片牆與黑白，作者比較喜歡這個）；講座錄影是深色的放映區塊（跟作品頁的表演紀錄一樣，說明只顯示三行，手機不顯示）；即將舉行每場一行：左邊是等寬字的日期（日.月，旁邊小字年份），右邊是內容（試過紅色大標題字、日期放在文字上方，作者都不喜歡）；過往講座與工作坊是小字的安靜列表。所以場次與文章只在 CV 輸入一次。首頁在第一屏下方、精選作品上方也有一小塊「即將舉行」（2026-12，`home_news`）：最多三場、每場一行（手機兩行），沒有即將舉行時改列最近兩場過往；日期依語言寫成「13 Jan」「13.01」「1月13日」（`day_month()`，工作坊頁也一樣）。即將舉行的場次過期後，要等下一次重建才會移到近期（push 時會重建） |
| 講座錄影截圖 | `press[].thumb`；留空時 `build.yml` 會先跑 `scripts/fetch-talk-thumbs.py`，抓錄影頁的預覽圖（og:image）存到 `images/talks/` 並寫回 `site.json` |
| 圖片壓縮／轉檔 | `python3 scripts/compress-images.py [資料夾或檔案]`（預設 `images/workshops/`；需要 Pillow；長邊 2400px、JPEG 品質 82、移除 EXIF／GPS，PNG／HEIC 照片轉成 `.jpg`） |
| 工作坊工具（例如 Conditions for Emotions 的網頁工具） | `tools/<名稱>/index.html`，作者給的獨立網頁，**不是** `build.py` 產生的，可以直接改；`tools/conditions-for-emotions/` 裡有兩份同內容的檔案：`conditions_for_emotions.html`（給人下載）與 `index.html`（線上版，多了 noindex）；工具本身有「setup / Einrichtung」說明（`ollama pull gemma3:4b`、`ollama pull embeddinggemma-2:440m`，再設定 `OLLAMA_ORIGINS` 為 `*`）。換新版時兩份都要換。工作坊頁的按鈕來自 `workshops[].tool_url`（後台「工作坊工具」欄）：網址以 `.html` 結尾就是「下載工作坊工具 ↓」直接下載，其他網址是「開啟工作坊工具 ↗」開新分頁 |
| 隱藏的工作坊工具 Safety Online（`/workshops/safety-online/`） | `workshops/safety-online/index.html`（手寫，可以直接改）＋ Worker `worker-studio/`（部署 `deploy-studio.yml`，說明在 `worker-studio/README.md`）。**刻意不連結**：不要從任何頁面、`site.json`、sitemap、`llms.txt`、wiki 連到它；`build.py` 的 `KEEP` 讓重建時不被刪掉 |
| 後台 | `admin/index.html`、`admin/admin.js`；草稿預覽 `preview.html`（在瀏覽器用 Pyodide 跑同一個 `build.py`） |
| 自動化 | `.github/workflows/`：`build.yml`（重建網站）、`deploy-chat.yml`（部署問答 Worker）、`check-links.yml`（每月檢查連結）、`download-wix-images.yml` |

`assets/` 的 CSS/JS 由 `versioned()` 自動加上 `?v=<hash>`，改了檔案瀏覽器就會重新抓，不用手動改版本號。
（`build.py` 裡另有一個舊的 `asset()` 函式處理圖片網址，兩個不要混用或重新命名。）

## 翻譯

網站有三種語言：英文在根目錄（`/`），德文在 `/de/`，繁體中文在 `/zh/`。
德文版與中文版第一次開啟時，右下角會出現一次提醒「本網站以英文為主，部分翻譯由人工智慧完成，可能有錯誤」（`UI` 的 `mt_note`／`mt_ok`，下方附英文；`assets/site.js` 用 localStorage 記住已看過：德文 `mt-note`、中文 `mt-note-zh-Hant`）。要暫時隱藏某個語言，把它加進 `build.py` 的 `HIDDEN_LANGS`（該語言每一頁會轉址到英文版，並從語言切換、hreflang、sitemap、`llms.txt` 拿掉），同時把 `scripts/wiki-sitemap.py` 的 `LANGS` 對應那一行拿掉。只想讓語言切換列上點不到某個語言（頁面照常產生、不轉址、hreflang 與 sitemap 不變）時，改用 `build.py` 的 `SWITCH_HIDDEN_LANGS`；目前 `{"de"}`（2026-12 暫時關閉德文入口），在該語言的頁面上仍會顯示自己。程式裡的語言代碼是 `en`、`de`、`zh`
（`LANGS`、`LP` 路徑前綴、`HREFLANG` 的 `zh` 對應 `zh-Hant`、`LOCALE` 的 `zh_TW`，都在 `build.py` 開頭）。

### 1. 內容：`data/site.json` 的 `_de` / `_zh` 欄位

同一個欄位加後綴就是翻譯，`build.py` 用 `tr(obj, key, lang)` 讀取：有 `key_de`／`key_zh` 就用，**空的或沒有就顯示英文**。

| 位置 | 英文欄位 | 翻譯欄位 |
|---|---|---|
| `site` | `description`、`statement`、`job_title`、`home_text` | `description_de/_zh`、`statement_de/_zh`、`job_title_de/_zh`、`home_text_de/_zh` |

`home_text` 是首頁下方的大字，留空時只留白不顯示（不會退回英文或 statement）；`statement` 只用在 JSON-LD、分享與 llms.txt，不顯示在首頁。
| `works[]` | `text`、`type`、`materials`、`status`、`tags`（主題標籤，list）、`lead`、`dimensions`、`duration`、`setup` | `text_de/_zh`、`type_de/_zh`、`materials_de/_zh`、`status_de/_zh`、`tags_de/_zh`、`lead_de/_zh`、`dimensions_de/_zh`、`duration_de/_zh`、`setup_de/_zh` |
| `press[]`（講座錄影與他人評論） | `note` | `note_de/_zh` |
| `performances[]`（作品頁下方的表演紀錄） | `note`、`title`（只在需要區分時，例如 Imaginary Landscape（表演版）） | `note_de/_zh`、`title_de/_zh` |
| `workshops[]` | `title`、`summary`、`text`、`held` | `_de/_zh` |
| `about` | `bio`（短，也是頁面描述與 JSON-LD）、`text`（較長的介紹，顯示在 bio 下方（寬螢幕在右欄），空一行分段；2026-12 起用第一人稱「我」，bio 仍是第三人稱，因為它也是頁面描述與 JSON-LD；About 頁的 bio 上方標「Short bio／Kurzbiografie／簡介」並有「複製」按鈕（`UI` 的 `bio_label`、`bio_copy`、`bio_copied`，`site.js`），讓人知道這段可以直接引用） | `bio_de/_zh`、`text_de/_zh` |
| `about.sections[]`（CV 區塊，順序即頁面順序：教學、獎項與獎助、展覽、講座、出版、學歷、表演、新媒體專案；寬螢幕時分類目錄在左欄，標題放在列表上方、條目佔滿寬度，每個區塊一個接一個；超過 10 筆的區塊只先顯示 8 筆，其餘收進「顯示全部」） | `title` | `title_de/_zh` |
| `about.sections[].items[]`（CV 每一行：`year`、`text`、`url`、選填 `date`） | `text` | `text_de/_zh`；後台每行寫「年份 \| 內容 \| 連結 \| 中文 \| DE \| 日期 \| 類型 \| 預覽圖」；`date` 可寫 `TBA`（日期待定，也算即將舉行）；`kind` 是 `talk` 或 `workshop`，在近期場次標成「演講」「工作坊」，舊版後台只有前三欄、存檔會弄掉翻譯，已修正 |

注意：
- **作品標題不翻譯。** `works[].title` 各語言都一樣；`works[].title_zh` 不是翻譯，而是作品的中文名，三種語言的頁面都會顯示在英文標題旁。
  `site.name_zh`（劉庭均）也一樣。
- CV 行沒有翻譯時，`build.py` 會給那一行加 `lang="en"`，讓瀏覽器與搜尋引擎知道這段是英文。
- `works[].summary`（選填，+ `_de/_zh`）：搜尋結果與分享用的描述。只有作品文字開頭不適合當描述時才填（例如 Sixteen Tokens for a Cave 以 token 詩開頭）；沒填就用文字開頭。
- `works[].lead`（選填，+ `_de/_zh`）：作品頁標題下方、資訊表上方的兩三句開頭摘要，用較大的字，寫觀眾在現場看到什麼（展覽的角度，不放論文引用）；也是 `summary` 留空時的頁面描述。`dimensions`（尺寸）、`duration`（長度）、`setup`（技術需求）顯示在資訊表的「媒材」下面，留空就不顯示；尺寸不要再寫進 `materials`。
- `works[].size`（`large`／`wide`／不填；後台作品分頁上方的「作品列表卡片大小」）：作品列表是大小混排的格線（`grid-auto-flow: dense`）：桌機三欄（2026-12，作者覺得四欄時圖太大），`large` 是兩欄寬、一列高的橫幅，`wide` 與一般卡片都是一格 3:2；平板（801–1024px）四欄的舊規則改成三欄：`large` 佔兩欄兩列、`wide` 佔兩欄一列；手機兩欄（大卡與寬卡變成整列的 3:2）。順序仍是 `site.json` 的作品順序。
- `works[].versions`（選填，2026-12，目前只有 Imaginary Landscape）：同一件作品的不同版本，作品頁資訊表下方每個版本一段（`build.py` 作品頁迴圈）：`title`、`year`、`type`、`materials`、`shown`（展演場次，list）、`links`（`{url, label}`）、`text`。沒有 `text` 的版本顯示作品本身的 `text`（主要版本放第一個）。版本內容只寫英文（作者要求），德文、中文頁面標 `lang="en"`；欄位名稱「Shown」在 `UI` 的 `Shown`。後台沒有這個欄位的輸入框，但存檔會保留，要改請直接改 `site.json`。
- `works[].status`（例如 In development）顯示在作品卡與作品頁的「Status」列；留空就不顯示。
- `press[]` 的 `group` 只能是 `watch`（講座錄影，顯示在工作坊與講座頁）、`read`（他人引用或討論作品的文字，About 頁簡介下方、CV 之前的「引用與討論」／Cited and discussed，`#texts`）；展覽、活動、機構介紹頁不放；標題與來源不翻譯，沒有 `note_de/_zh` 時該語言顯示英文並標 `lang="en"`。
- 選單（2026-12 從左側欄移到上方）：主選單只有 `NAV`（創作計畫、講座與工作坊、關於），部落格與朋友在頁尾的小字（`FOOT`），都在 `build.py` 開頭。表演沒有獨立頁，是作品頁最下方深色的「表演紀錄」區塊（`#performances`），沒有引言，依年份由新到舊排；中文寫「音像演出」不寫「影音表演」。作品的 `type` 與卡片小字 `kw` 用同一套詞（兩者保持一致）；影像裝置中文寫「影像裝置」；舊的 `/performance/`、`/press/` 轉址到新位置。中文名稱在 `UI["zh"]["nav"]`；中文側邊欄用標題字體（`assets/style.css` 的 `html:lang(zh) .nav a`）。
- 聯絡信箱：邀約（工作坊、講座、合作、委託）一律給 Weimar 信箱：問答框（`worker/src/index.js` 的 `RULES`）、錯誤訊息 `ask_err`、`llms.txt`、wiki 都用 `site.email_alt`。`site.email`（Impressum、JSON-LD）維持 gmail；頁尾（2026-12 起）顯示 `site.email_alt`，因為 Weimar 信箱是主要聯絡方式；`site.email_alt`（Weimar 信箱）是 About 頁顯示的聯絡信箱（沒填就用 `site.email`）；`site.orcid`（只填 iD）有填才會在 About 頁出現，目前留空。`friends/` 頁刻意只有標題與卡片（沒有引言和主題）。頁尾沒有 HTML 網站地圖的連結（`/sitemap/` 仍在 `sitemap.xml` 裡）。
- **搜尋引擎（SEO）用語**：主要敘述是 “research-based media artist working with critical AI”（`site.description`、`statement`、About 的 bio 第一句）；看不到的地方（JSON-LD 的 `jobTitle`、`occupations`、`llms.txt`）用 “Critical AI Artist”；首頁 `<title>` 刻意只放名字。文字裡一律寫全名 Ting-Chun Liu。部落格文章的作者列寫 “Ting-Chun Liu, media artist”。
- 主題標籤：`works[].tags`（`_de/_zh` 沒填就用英文）只寫進 JSON-LD 的 `keywords`，2026-12 起不顯示在作品頁（About 頁的 Topics 也拿掉了，`UI[...]["tags"]["about"]` 只進 JSON-LD）；各列表頁的標籤在 `build.py` 的 `UI[...]["tags"]`。
- 作品頁資訊表的連結合併成一行（一個連結叫「Link」，多個叫「Links」，用「 · 」分開）；`credits` 收在頁面最下方、上一件／下一件之上的「Credits」展開按鈕裡。
- 隱藏的作品（`hidden`）沒有頁面；`aliases` 裡的舊網址會轉到 `moved_to`（例如 Self-cannibalizing AI 轉到 `workshops/#talks`，因為它是講座、錄影在那裡），沒填就轉到作品列表；`/zh/…`、`/de/…` 的別名轉到同語言。
- `data/lastmod.json` 由 `build.py` 自動維護（每頁的內容雜湊與最後更新日），給 `sitemap.xml` 的 `<lastmod>` 用，不要手改。HTML 版網站地圖在 `/sitemap/`（`/de/sitemap/`、`/zh/sitemap/`），側欄頁尾有連結。
- **合作一律在最外層標出來**：作品卡片（`work_card()`，取 `collaborators` 分號前的部分）與工作坊卡片（`shop_card()`，`with`）都顯示「與 X 合作」，不只在內頁。新增合作作品或工作坊時一定要填 `collaborators`／`with`。
- `performances[]` 選填 `slug`（變成作品頁上的錨點，例如 `/works/#loud-noise`）與 `title_plain`（標題用特殊字元時的一般寫法，用在圖片替代文字、GA 的 `video_title`、wiki 的 site-map；畫面上照原標題顯示）。例如 2023 KHM Hofkonzerte 的噪音演出，標題要原樣保留所有字元。後台「表演紀錄」每行最後三欄是 `link`（活動頁）、`slug`、`title_plain`（2026-12 以前後台沒有這三欄，存檔會弄掉）。
- 表演影片標題（除了上面說的區分用 `title_zh`）、合作者（`collaborators`）、年份、網址不翻譯。
- 新增一個要翻譯的欄位時：在 `site.json` 加 `xxx_de`/`xxx_zh`，在 `build.py` 用 `tr(obj, "xxx", L)` 讀，
  並在 `admin/admin.js` 加對應的輸入框（照 `text_de`、`type_zh` 那幾行的寫法），作者才能在後台編輯。
- 翻譯風格：德文用 Sie、性別中立寫法（`Künstler*innen`）；中文用繁體、台灣用語、全形標點，作品名用《》；中文裡能不用英文就不用：AI 一律寫「人工智慧」；技術詞用中文，長文裡第一次出現時括號附英文：回授（Feedback）、詞元（Token）、嵌入向量（Embedding）、強制登入頁面（captive portal），之後只寫中文。其他固定譯法：cybernetics 寫「模控論」、operational image 寫「操作性影像」、technopolitics 寫「技術政治」（作者喜歡這三個詞）、audiovisual performance 寫「音像演出」、prompt 寫「提示詞」。職稱、機構、活動保留原文括號，例如「講師暨藝術研究員（Künstlerischer Mitarbeiter）」「科隆媒體藝術學院（KHM）」「（39C3）」，但 TNUA 不加；博物館等不音譯，寫原文全名再括號附中文意思，例如 Rautenstrauch-Joest-Museum – Kulturen der Welt（科隆世界文化民族學博物館，RJM）。Storage Museum、Transformer 保留英文。保留英文的還有：作品與文章標題、人名、軟體與模型名稱（Stable Diffusion、CLIP、ChatGPT）、實驗裡實際輸入的英文字（giraffe、happy）。

### 2. 介面文字：`scripts/build.py` 的 `UI` 字典

`UI = {"en": {...}, "de": {...}, "zh": {...}}`，三個語言的 key 必須一樣。新增 key 時三個都要加，否則該語言的頁面建置時會出錯。
`%s`、`%d` 是程式填入的值（名字、年份、數量、網址），翻譯時要保留、數量相同。

問答框的字串也在這裡：
- `ask`（區塊的 aria-label）、`ask_ph`（輸入框提示：Ask me anything／Fragen Sie mich alles／問我任何事）、`ask_btn`
- `ask_note`：框下方的提醒。**只有德文版有 `· %s`**，會被換成 Datenschutz 的連結（`ask_more`）；英文、中文刻意沒有連結，不要加回去。
- `ask_ex`：範例問題（list，四個）；輸入框空著時，placeholder 會輪流顯示它們（`chat.js`），打字、focus 或在回答時暫停；減少動態效果時不輪播。區塊上方可見的標題用 `ask`
- `ask_err`（`%s` 會填 email）、`ask_busy`、`ask_refusal`：錯誤訊息，由 `chat.js` 顯示
- 介面用第一人稱（「問我」、「我的作品」），因為問答框代表藝術家本人。
- 問答框以外的中文介面文字與翻譯，少用第一人稱：寫「工作坊內容包含：……」，不寫「我開設的工作坊……」。
- 問答框的回答用「Ting-Chun」稱呼藝術家（中文用「庭均」或「劉庭均」），不要單獨用「Liu」；wiki 內文仍寫 Liu，規則在 `RULES`。不談個人隱私。

### 3. 不翻譯、只有一種語言的部分

- **部落格文章**（`posts/*.md`）：只有一份，在 `/blog/<slug>/`，中文；外框用英文介面。德文、中文的部落格列表頁會連到同一份。
- **Impressum、Datenschutz**：只有德文（德國法律要求），三種語言的頁尾都連到同一頁。問答框的隱私說明在 `CHAT_PRIVACY`。
- **`wiki/`**：只用英文寫。問答會用訪客的語言回答（`chat.js` 送出 `document.documentElement.lang`）。
- **`llms.txt`、`data/llms-extra.md`**：英文。

### 4. 問答框推薦的連結

`wiki/pages/site-map.md` 由 `scripts/wiki-sitemap.py` 從 `site.json` 自動產生（不要手改），列出每頁的三種語言網址。
模型被要求給**英文網址**，Worker 的 `localize(url, lang)` 再依頁面語言改成 `/de/…` 或 `/zh/…`（只在 site-map 裡有那個語言版本時才換；
部落格、Impressum、Datenschutz 只有一份，外部連結也不改）。新增語言或改網址結構時，要同步改 `worker/src/index.js` 的 `PREFIX`。

### 5. 新增一種語言（例如日文）要改的地方

`build.py` 的 `LANGS`、`LP`、`HREFLANG`、`LOCALE`、`LANG_NAME`、`UI`；`site.json` 加 `_ja` 欄位；
`admin/admin.js` 的輸入框；`scripts/wiki-sitemap.py` 的 `LANGS`；`worker/src/index.js` 的 `PREFIX`。

## 常見工作

- **新增作品**：在 `site.json` 的 `works` 加一筆（`slug`、`title`、`title_zh`、`year`、`type`、`text`、圖片…，加上 `_de`/`_zh` 翻譯），
  重建。如果這件作品在 wiki 裡還沒有，順便在 `wiki/pages/works/` 新增一頁（照 `wiki/CLAUDE.md`）。
- **改問答的知識或語氣**：改 `wiki/`，跑 `python3 scripts/wiki-lint.py --index`，在 `wiki/log.md` 記一行。
  push 到 main 後 `deploy-chat.yml` 會用 `scripts/build-knowledge.py` 打包 wiki 並部署 Worker。語氣規則在 `wiki/CLAUDE.md` 的
  “The chat's voice” 與 `worker/src/index.js` 的 `RULES`。
- **改問答框外觀**：`assets/style.css`（`.ask…`）、`assets/chat.js`、`build.py` 的 `ask_box()`／`_ask_gpu()`。
- **本機預覽**：`python3 scripts/build.py && python3 -m http.server 8000`，開 http://localhost:8000/ 、/de/、/zh/ 三種語言都看一次。
- **問答 Worker 本機測試**：`cd worker && npm install && npx wrangler dev`（需要 `.dev.vars` 裡的 `OPENAI_API_KEY`，不要 commit）。

## 網域與部署（不用 agent 處理，但要知道）

- 網站由 GitHub Pages 從這個 repo 的 main 提供，網域 `liutingchun.com`（`CNAME`）。DNS 目前在 Wix，之後會搬到 Cloudflare；
  細節見 `README.md` 的〈網域〉。Google Search Console 的 TXT 記錄不要刪。
- 問答 Worker：`liutingchun-com-chat`（Cloudflare），網址存在 `site.chat_endpoint`，頁面裡以反轉＋base64 的 `data-e` 呈現。
  只接受 liutingchun.com 與 www 的來源，每位訪客每分鐘 5 次、全站 20 次。
