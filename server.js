const http = require('http');
const fs = require('fs');
const querystring = require('querystring');

const DB_FILE = '/tmp/ads_data.json';


if (!fs.existsSync(DB_FILE)) {
    const initialAds = [
        { id: 1, title: "تويوتا ايكو موديل 2005 مجدد", price: "2800 $", category: "سيارات", location: "صنعاء - حدة", phone: "967770000000", date: "اليوم" },
        { id: 2, title: "بيت مستقل دورين مساحة 4 لبن", price: "45,000 $", category: "عقارات", location: "صنعاء - الروضة", phone: "967770000000", date: "أمس" }
    ];
    fs.writeFileSync(DB_FILE, JSON.stringify(initialAds, null, 2));
}

function getAds() {
    try {
        return JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
    } catch (e) {
        return [];
    }
}

function saveAd(newAd) {
    const ads = getAds();
    newAd.id = Date.now();
    newAd.date = "الآن";
    ads.unshift(newAd);
    fs.writeFileSync(DB_FILE, JSON.stringify(ads, null, 2));
}

const server = http.createServer((req, res) => {
    if (req.method === 'POST' && req.url === '/add-ad') {
        let body = '';
        req.on('data', chunk => body += chunk.toString());
        req.on('end', () => {
            const formData = querystring.parse(body);
            if (formData.title && formData.price) {
                saveAd({
                    title: formData.title,
                    price: formData.price + " $",
                    category: formData.category || "عام",
                    location: formData.location || "اليمن",
                    phone: formData.phone || "967770000000"
                });
            }
            res.writeHead(302, { 'Location': '/' });
            res.end();
        });
        return;
    }

    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    const ads = getAds();

    let cardsHtml = ads.map(ad => `
        <div class="card">
            <div class="card-header">
                <span class="tag">${ad.category}</span>
                <span class="date">🕒 ${ad.date}</span>
            </div>
            <h3>${ad.title}</h3>
            <p class="price">${ad.price}</p>
            <p class="loc">📍 ${ad.location}</p>
            <a href="https://wa.me/${ad.phone}?text=${encodeURIComponent('مرحباً، أستفسر عن منتجك في منصة انشر منتجك: ' + ad.title)}" class="btn-wa">💬 تواصل مع البائع</a>
        </div>
    `).join('');

    res.end(`
        <!DOCTYPE html>
        <html lang="ar" dir="rtl">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>انشر منتجك - منصة الإعلانات المباشرة</title>
            <style>
                * { box-sizing: border-box; font-family: system-ui, sans-serif; margin: 0; padding: 0; }
                body { background-color: #f1f5f9; color: #1e293b; padding-bottom: 50px; }
                header { background: linear-gradient(135deg, #0284c7, #0369a1); color: white; padding: 25px 15px; text-align: center; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1); }
                header h1 { font-size: 26px; margin-bottom: 5px; }
                .container { max-width: 900px; margin: 20px auto; padding: 0 15px; }
                .add-box { background: white; padding: 20px; border-radius: 12px; margin-bottom: 30px; border: 1px solid #cbd5e1; box-shadow: 0 2px 4px rgba(0,0,0,0.05); }
                .add-box h3 { margin-bottom: 15px; color: #0f172a; border-bottom: 2px solid #e2e8f0; padding-bottom: 8px; }
                .form-group { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 12px; margin-bottom: 15px; }
                input, select { padding: 10px; border: 1px solid #cbd5e1; border-radius: 8px; font-size: 14px; width: 100%; }
                .btn-submit { background: #16a34a; color: white; border: none; padding: 12px 20px; border-radius: 8px; font-weight: bold; cursor: pointer; width: 100%; font-size: 16px; transition: 0.2s; }
                .btn-submit:hover { background: #15803d; }
                .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 20px; }
                .card { background: white; padding: 18px; border-radius: 12px; border: 1px solid #e2e8f0; box-shadow: 0 2px 5px rgba(0,0,0,0.05); }
                .card-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; }
                .tag { background: #e0f2fe; color: #0369a1; padding: 4px 10px; border-radius: 20px; font-size: 12px; font-weight: bold; }
                .date { font-size: 12px; color: #94a3b8; }
                .card h3 { font-size: 17px; margin-bottom: 8px; color: #0f172a; }
                .price { font-size: 20px; font-weight: bold; color: #15803d; margin-bottom: 6px; }
                .loc { font-size: 13px; color: #64748b; margin-bottom: 15px; }
                .btn-wa { display: block; text-align: center; background: #25d366; color: white; text-decoration: none; padding: 10px; border-radius: 8px; font-weight: bold; font-size: 14px; }
            </style>
        </head>
        <body>
            <header>
                <h1>📦 منصة انشر منتجك</h1>
                <p>مكانك الأول لنشر واستعراض الإعلانات والمنتجات مباشرة</p>
            </header>
            <div class="container">
                <div class="add-box">
                    <h3>➕ انشر منتجك أو خدمتك مجاناً</h3>
                    <form action="/add-ad" method="POST">
                        <div class="form-group">
                            <input type="text" name="title" placeholder="اسم المنتج/الخدمة" required>
                            <input type="number" name="price" placeholder="السعر ($)" required>
                            <select name="category">
                                <option value="إلكترونيات">إلكترونيات وهواتف</option>
                                <option value="سيارات">سيارات ومحركات</option>
                                <option value="عقارات">عقارات وأراضي</option>
                                <option value="خدمات">مستلزمات وخدمات</option>
                            </select>
                            <input type="text" name="location" placeholder="المنطقة (مثلاً: صنعاء)" required>
                            <input type="tel" name="phone" placeholder="رقم الواتساب للتواصل" required>
                        </div>
                        <button type="submit" class="btn-submit">🚀 انشر منتجك الآن</button>
                    </form>
                </div>

                <h2 style="margin-bottom: 15px; color: #1e293b;">📋 المنتجات المعروضة مؤخراً</h2>
                <div class="grid">
                    ${cardsHtml}
                </div>
            </div>
        </body>
        </html>
    `);
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
