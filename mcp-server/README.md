# راه‌اندازی MCP در SVG Scrapper

این سرور، ابزار جست‌وجو و دریافت SVG را به دستیارهای هوش مصنوعی سازگار با MCP می‌دهد. سرور از نوع `stdio` است؛ بعد از ثبت در Codex، خود Codex آن را هر زمان لازم باشد اجرا می‌کند و لازم نیست پنجرهٔ ترمینال جداگانه باز بماند.

## پیش‌نیازها

- Node.js نسخهٔ ۱۸ یا جدیدتر
- Codex CLI در PATH ویندوز
- دسترسی شبکه به `api.iconify.design`

## راه‌اندازی در Codex

از PowerShell در ریشهٔ مخزن اجرا کن:

```powershell
npm run mcp:install
npm run mcp:setup:codex
codex mcp get svg-scrapper-icons
```

بعد Codex را ببند و دوباره باز کن تا ابزارها بارگذاری شوند. راه‌انداز، مسیر واقعی Node و فایل `server.mjs` را پیدا می‌کند و اگر ثبت قبلی همین سرور وجود داشته باشد، آن را به نسخهٔ داخل مخزن منتقل می‌کند. اگر نام `svg-scrapper-icons` متعلق به MCP دیگری باشد، راه‌انداز متوقف می‌شود و تنظیم آن را دست نمی‌زند.

## ابزارها

- `search_icons`: جست‌وجو در همهٔ مجموعه‌ها یا یک مجموعه مثل `solar`
- `fetch_icon_svg`: دریافت SVG یک آیکون با نام کامل، مثل `solar:calendar-date-linear`
- `get_collection_info`: دیدن عنوان، سازنده و مجوز مجموعه پیش از استفاده
- `search_farsify_logos`: جست‌وجوی ۴۱۷ لوگوی برند ایرانی بر اساس نام یا دسته، با انتخاب نسخهٔ رنگی یا تک‌رنگ
- `fetch_farsify_logo_svg`: دریافت SVG یک لوگوی مشخص با شناسه‌ای مثل `bank-parsian`

## نکته‌های دسترسی و مجوز

این MCP از API عمومی Iconify و فایل‌های SVG محلی Farsify در `public/brands/farsify/` استفاده می‌کند و برای لوگوها به شبکه یا حساب AllSVGIcons نیاز ندارد. فهرست نام‌ها و دسته‌ها در `public/farsify-logos.json` است و `manifest.json` مسیر منبع و SHA-256 هر نسخه را ثبت می‌کند. لوگوها متعلق به برندهای مربوط‌اند و مجوزشان یکسان نیست؛ پیش از انتشار یا بازتوزیع، شرایط همان برند را بررسی کن.

این MCP محلی است. GitHub Pages فقط صفحهٔ استاتیک SVG Scrapper را میزبانی می‌کند و فرایند `stdio` را اجرا نمی‌کند.

## حذف از Codex

```powershell
codex mcp remove svg-scrapper-icons
```
