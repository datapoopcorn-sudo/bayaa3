function cleanText(val = '') {
  return String(val)
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function parsePriceNumber(raw) {
  if (!raw) return null;
  const cleaned = String(raw)
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 1632)) // أرقام عربية إلى إنجليزية
    .replace(/[^\d.]/g, '');
  const num = Number(cleaned);
  return Number.isFinite(num) && num > 0 ? num : null;
}

function between(html, startStr, endStr) {
  const i = html.indexOf(startStr);
  if (i === -1) return '';
  const rest = html.slice(i + startStr.length);
  const j = rest.indexOf(endStr);
  return j === -1 ? rest : rest.slice(0, j);
}

export default async function handler(req, res) {
  const url = String(req.query?.url || '').trim();
  if (!/^https?:\/\/(www\.)?amazon\./i.test(url)) {
    return res.status(400).json({ error: 'Invalid Amazon URL' });
  }

  try {
    const response = await fetch(url, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
        'Accept':
          'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
        'Accept-Language': 'ar-EG,ar;q=0.9,en-US;q=0.8,en;q=0.7',
        'Upgrade-Insecure-Requests': '1',
        'Cache-Control': 'no-cache',
      },
    });

    const html = await response.text();

    // 1. Title
    const titleRaw =
      between(html, 'id="productTitle"', '</span>') ||
      between(html, "id='productTitle'", '</span>');
    const title = cleanText(titleRaw.replace(/^[^>]*>/, '')) || null;

    // 2. Brand (مطابق لسكربت PHP)
    const brandRaw = between(
      html,
      '<span class="a-size-base a-text-bold">العلامة التجارية</span>',
      '</span>'
    );
    const brand =
      cleanText(brandRaw.replace(/^[\s\S]*?<span[^>]*>/i, '')) ||
      cleanText(between(html, 'id="bylineInfo"', '</a>').replace(/^[^>]*>/, '')) ||
      null;

    // 3. Original / List Price (سعر القائمة)
    const listRaw = between(html, 'سعر القائمة:', '</span>');
    const originalPrice =
      parsePriceNumber(listRaw) ||
      parsePriceNumber(
        (html.match(/class=["'][^"']*a-text-price[^"']*["'][^>]*>\s*<span[^>]*class=["']a-offscreen["'][^>]*>([^<]+)/i) || [])[1]
      );

    // 4. Current Price (أولوية لـ tp-tool-tip-subtotal-price-value ثم a-price-whole ثم a-offscreen)
    const subtotalBlock = between(
      html,
      'id="tp-tool-tip-subtotal-price-value"',
      '</span>'
    );
    const subtotalOffscreen = cleanText(
      between(subtotalBlock, 'class="a-offscreen">', '</span>')
    );

    const wholeMatch =
      html.match(/<span[^>]*class=["'][^"']*a-price-whole[^"']*["'][^>]*>([\d٠-٩,]+)/i) ||
      html.match(/"priceAmount"\s*:\s*([\d.]+)/i);

    const offscreenMatch = html.match(
      /<span[^>]*class=["'][^"']*a-offscreen[^"']*["'][^>]*>([^<]+)/i
    );

    const price =
      parsePriceNumber(subtotalOffscreen) ||
      parsePriceNumber(wholeMatch?.[1]) ||
      parsePriceNumber(offscreenMatch?.[1]);

    // 5. Image (مطابق لـ "main":{" + fallback لـ landingImage)
    let imageUrl = null;
    const mainBlock = between(html, '"main":{"', '":');
    const mainUrlMatch = mainBlock.match(/https?:\/\/[^"\\\s]+/i);
    if (mainUrlMatch) {
      imageUrl = mainUrlMatch[0];
    } else {
      const hiResMatch =
        html.match(/"hiRes"\s*:\s*"([^"]+)"/i) ||
        html.match(/id=["']landingImage["'][^>]*src=["']([^"']+)["']/i);
      if (hiResMatch?.[1]) {
        imageUrl = hiResMatch[1].replace(/\\u002F/g, '/');
      }
    }

    const blocked = !title && !price;
    return res.status(200).json({
      title,
      brand,
      price,
      originalPrice,
      imageUrl,
      blocked,
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
