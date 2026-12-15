<div align="center">
  <img src="assets/linux.png" width="92" height="92" alt="Hooyar">
  <h1>هویار • Hooyar</h1>
  <p>دستیار فارسی برنامه‌نویسی با تیم‌های قابل تنظیم و ابزارهای MCP</p>
  <p>Windows · macOS · Linux</p>
  <a href="https://github.com/SeyedTahaKhademi/hooyar/releases/latest">دانلود آخرین نسخه</a> ·
  <a href="docs/guide-fa.md">راهنمای فارسی</a> ·
  <a href="#development">Development</a> ·
  <a href="LICENSE">MIT</a>
</div>

![ساخت تیم تحریریه در هویار با سه ایجنت پژوهشگر، نویسنده و ویراستار](docs/teams.png)

## شروع کار

۱. از [صفحهٔ انتشار](https://github.com/SeyedTahaKhademi/hooyar/releases) بستهٔ مناسب دستگاهت را بگیر و از حالت فشرده خارج کن.

۲. از کنار کادر پیام، سرویس و مدل را انتخاب کن. برای پاستاکلود از «تنظیمات» وارد [صفحهٔ API رایگان](https://paasta.cloud/ai-api/free) شو. کلید را در قسمت Paasta Cloud وارد کن و «تست اتصال» را بزن.

۳. برای کار روی کد، پوشهٔ پروژه را انتخاب کن. اولین درخواست می‌تواند این باشد «ساختار پروژه را بررسی کن و قبل از ویرایش، برنامهٔ تغییرات را توضیح بده.»

## همکاری ایجنت‌ها

از «ساخت تیم ایجنت‌ها» یک گفت‌وگوی مستقل بساز. هر عضو نام، رنگ، وظیفه و مدل خودش را دارد. ترتیب اعضا را می‌توان تغییر داد و مشخصات یک ایجنت را از تیم دیگری کپی کرد.

| روش همکاری | مسیر کار | نمونه |
| --- | --- | --- |
| هم‌زمان | اعضا مستقل کار می‌کنند و هویار پاسخ‌ها را ترکیب می‌کند. | بررسی معماری و تست |
| مرحله‌ای | هر عضو گزارش نفرات قبلی را می‌گیرد. | پژوهش، نگارش و ویرایش |
| بازبینی | نفر آخر گزارش بقیه را بررسی می‌کند. | جمع‌بندی طرح محصول |

هر پیام تیمی یک درخواست اضافه به ازای هر عضو دارد. هویار مسئول اجرای ابزارهاست. برای آشنایی با اتصال MCP، هزینهٔ مدل‌ها و دسترسی فایل‌ها، [راهنمای استفاده](docs/guide-fa.md) را بخوان.

## Development

Hooyar is a Persian-first Electron app built with React, TypeScript and Vite. It supports team conversations, Streamable HTTP MCP tools, provider selection and Markdown export.

Use Node.js 22 and npm 10 or 11. From a clean checkout run the following commands.

```sh
npm ci
npm test
npm run build
npm run electron:start
```

Run `npm run dist` to package for the current host. The **Desktop release** workflow builds Windows x64, Linux x64 and macOS arm64/x64. The platform icons are checked in. To rebuild them on macOS from the original artwork, run `node scripts/icons.cjs`.

Only trust projects and MCP servers you know. Shell commands run with your account's permissions. Keep automatic tool approval off when reviewing unfamiliar code.

[Contributing](CONTRIBUTING.md) · [Telegram](https://t.me/hooshamoozan) · [License](LICENSE)
