// صفحة تحميل وسيطة: تبعت إشعار Telegram مع كل ضغطة تحميل بشرية، وبعدها تحوّل لملف الـAPK على GitHub.
// التوكن والـchat id بيتحطّوا كـ Environment Variables في Vercel (مش في الكود) للأمان:
//   TG_TOKEN = توكن بوت تيليجرام
//   TG_CHAT  = الـ chat id بتاعك

const APPS = {
  reminder: { name: "Amar Reminder", url: "https://github.com/amarsalman/Project-Amar/releases/latest/download/Amar-Reminder.apk" },
  ide:      { name: "Amar IDE",      url: "https://github.com/amarsalman/Project-Amar/releases/latest/download/Amar-IDE.apk" },
  security: { name: "Amar Security", url: "https://github.com/amarsalman/Project-Amar/releases/latest/download/Amar-Security.apk" },
  salman:   { name: "Amar Salman",   url: "https://github.com/amarsalman/Project-Amar/releases/latest/download/Amar-Salman.apk" },
  downloader: { name: "Amar Downloader", url: "https://github.com/amarsalman/Project-Amar/releases/latest/download/Amar-Downloader.apk" },
  share:    { name: "Amar Share",    url: "https://github.com/amarsalman/Project-Amar/releases/latest/download/Amar-Share.apk" },
};

const BOTS = /bot|crawl|spider|slurp|preview|scan|monitor|headless|lighthouse|facebookexternalhit|whatsapp|curl|wget|python|axios|node|java\/|go-http|okhttp/i;

// ضغطة حقيقية من صفحة على الموقع؟ المتصفح نفسه هو اللي بيبعت علامات sec-fetch مع ضغطة المستخدم،
// والبوتات اللي بتلف على اللينكات مش بتبعتها. بتأثر على الإشعار بس، التحميل شغال للكل.
function isHumanClick(req) {
  const h = req.headers;
  const ua = String(h["user-agent"] || "");
  const purpose = String(h["sec-purpose"] || h["purpose"] || "");
  return req.method === "GET"
    && h["sec-fetch-user"] === "?1"
    && h["sec-fetch-mode"] === "navigate"
    && h["sec-fetch-site"] === "same-origin"
    && !purpose.includes("prefetch")
    && ua !== "" && !BOTS.test(ua);
}

export default async function handler(req, res) {
  const key = String(req.query.app || "").toLowerCase();
  const app = APPS[key];

  // تطبيق مش معروف؟ رجّعه لصفحة المشاريع بدل خطأ.
  if (!app) {
    res.writeHead(302, { Location: "/projects" });
    res.end();
    return;
  }

  // إشعار تيليجرام (لو فشل، مايمنعش التحميل خالص).
  const token = process.env.TG_TOKEN;
  const chat = process.env.TG_CHAT;
  if (token && chat && isHumanClick(req)) {
    const country = req.headers["x-vercel-ip-country"] || "غير معروف";
    const when = new Date().toLocaleString("ar-EG", { timeZone: "Africa/Cairo" });
    const text = `📥 تحميل جديد: ${app.name}\n🌍 الدولة: ${country}\n🕐 ${when}`;
    try {
      await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id: chat, text, disable_web_page_preview: true }),
      });
    } catch (e) {
      // نتجاهل أي خطأ في الإشعار — المهم إن التحميل يكمّل.
    }
  }

  // تحويل لملف الـAPK.
  res.writeHead(302, { Location: app.url });
  res.end();
}
