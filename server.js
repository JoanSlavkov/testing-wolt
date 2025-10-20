const express = require('express');
const path = require('path');
const puppeteer = require('puppeteer');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname)));

app.post('/scrape', async (req, res) => {
    const { url } = req.body;
    if (!url) return res.json({ error: 'URL is required' });

    try {
        const browser = await puppeteer.launch({ headless: true });
        const page = await browser.newPage();
        await page.goto(url, { waitUntil: 'networkidle2' });

        // Wait for images or timeout if none appear
        await page.waitForSelector('img', { timeout: 5000 }).catch(() => {});

        const images = await page.evaluate(() => {
            const imgs = Array.from(document.querySelectorAll('img'));
            if (!imgs.length) return ["no image found"];
            return imgs.map(img => {
                const src = img.src;
                return src && src.startsWith('http') ? src : "no image found";
            });
        });

        await browser.close();

        res.json({ images });

    } catch (err) {
        res.json({ error: 'Failed to scrape the menu.' });
    }
});

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

const PORT = 3000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
