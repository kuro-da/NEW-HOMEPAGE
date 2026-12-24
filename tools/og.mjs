import sharp from 'sharp';
import fs from 'fs';
const ROOT = 'C:/Users/kuroda/Desktop/CLAUDE OAK/NEW-HOMEPAGE/';
const OUT = ROOT + 'assets/og/';
fs.mkdirSync(OUT, { recursive: true });
const b64 = async (buf) => 'data:image/png;base64,' + buf.toString('base64');
const logoRed = await b64(fs.readFileSync(ROOT + 'assets/logo.png?v=20261225'));
// white version of logo
const logoWhite = await b64(await sharp(ROOT + 'assets/logo.png?v=20261225').ensureAlpha().linear([0, 0, 0, 1], [255, 255, 255, 0]).png().toBuffer());
const gpLogo = await b64(fs.readFileSync(ROOT + 'assets/gp-logo-horizontal.png'));

const JP = "'Yu Gothic','YuGothic','Noto Sans JP','Meiryo',sans-serif";
const EN = "'Segoe UI','Arial',sans-serif";
const W = 1200, H = 630;

// Corporate layout: white base, a heavy red diagonal band carrying the copy
const corp = ({ en, label, lines, size = 72, sub = '' }) => `
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<rect width="${W}" height="${H}" fill="#fff"/>
<polygon points="0,150 1200,96 1200,560 0,614" fill="#DB1D16"/>
<polygon points="0,614 1200,560 1200,574 0,628" fill="#7f0d09"/>
<text x="1220" y="520" text-anchor="end" font-family="${EN}" font-weight="700" font-size="250" fill="#fff" fill-opacity=".08" letter-spacing="-10">${en}</text>
<image href="${logoRed}" x="64" y="44" width="320" height="55"/>
<text x="1136" y="80" text-anchor="end" font-family="${EN}" font-weight="700" font-size="20" letter-spacing="6" fill="#1a1a1a">${label}</text>
<rect x="88" y="${330 - ((lines.length - 1) / 2) * size * 1.3 - size - 24}" width="56" height="6" fill="#fff"/>
${lines.map((l, i) => `<text x="88" y="${330 + (i - (lines.length - 1) / 2) * size * 1.3}" font-family="${JP}" font-weight="700" font-size="${size}" fill="#fff" letter-spacing="2">${l}</text>`).join('')}
${sub ? `<text x="90" y="${330 + ((lines.length - 1) / 2) * size * 1.3 + 70}" font-family="${JP}" font-weight="700" font-size="26" fill="#fff" fill-opacity=".9">${sub}</text>` : ''}
</svg>`;

const imgs = {
  default: corp({ en: 'KOTO', label: 'MEDIA BRAIN', lines: ['モノを売る会社から、', 'コトを起こす会社へ'], size: 76 }),
  recruit: corp({ en: 'RECRUIT', label: 'RECRUIT', lines: ['ズバ抜けて働きがいのある', '職場で、一緒に挑戦しませんか。'], size: 60, sub: '採用情報｜山梨・甲府で働く' }),
  service: corp({ en: 'SERVICE', label: 'SERVICE', lines: ['お客様の「こうなりたい」から、', 'つくる。'], size: 66, sub: '取扱商品・サービス' }),
  works: corp({ en: 'CASE', label: 'CASE STUDY', lines: ["導入実績（コトの実績）"], size: 70, sub: 'お客さまとともに取り組んだ事例' }),
  news: corp({ en: 'NEWS', label: 'NEWS ／ BLOG', lines: ['お知らせ・ブログ'], size: 84, sub: 'お知らせ・プレスリリース・メディア掲載' }),
  gp: `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<rect width="${W}" height="${H}" fill="#F7F1E6"/>
<rect x="40" y="40" width="1120" height="550" rx="8" fill="#FFFBF4" stroke="#E6DAC6" stroke-width="2"/>
<image href="${gpLogo}" x="80" y="78" width="479" height="120"/>
<rect x="80" y="238" width="520" height="44" rx="8" fill="#CE3C2C"/>
<text x="100" y="268" font-family="${JP}" font-weight="700" font-size="22" fill="#fff">「日本でいちばん大切にしたい会社」がつくった。</text>
<text x="80" y="356" font-family="${JP}" font-weight="700" font-size="46" fill="#3B2A20">営業にAIを実装する仕組みで</text>
<text x="80" y="420" font-family="${JP}" font-weight="700" font-size="46" fill="#3B2A20">企業の成長発展と社員の<tspan fill="#CE3C2C">しあわせ</tspan>が</text>
<text x="80" y="484" font-family="${JP}" font-weight="700" font-size="46" fill="#3B2A20">両立する社会を実現する</text>
<text x="80" y="550" font-family="${EN}" font-weight="700" font-size="22" letter-spacing="5" fill="#CE3C2C">GROW PEOPLE. GROW BUSINESS.</text>
<rect x="900" y="470" width="220" height="80" rx="8" fill="#3B2A20"/>
<image href="${logoWhite}" x="920" y="496" width="180" height="31"/>
</svg>`,
  e1000: `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<defs>
<radialGradient id="g1" cx="80%" cy="20%" r="55%"><stop offset="0" stop-color="#ff3d33" stop-opacity=".55"/><stop offset="1" stop-color="#ff3d33" stop-opacity="0"/></radialGradient>
<radialGradient id="g2" cx="5%" cy="100%" r="50%"><stop offset="0" stop-color="#DB1D16" stop-opacity=".5"/><stop offset="1" stop-color="#DB1D16" stop-opacity="0"/></radialGradient>
</defs>
<rect width="${W}" height="${H}" fill="#0a0a0b"/>
<rect width="${W}" height="${H}" fill="url(#g1)"/><rect width="${W}" height="${H}" fill="url(#g2)"/>
<text x="64" y="84" font-family="${EN}" font-size="18" letter-spacing="7" fill="#ff6e64">MEDIA BRAIN ／ ENTREPRENEURSHIP 1000</text>
<text x="40" y="420" font-family="${EN}" font-weight="700" font-size="380" letter-spacing="-22" fill="#fff">1000</text>
<text x="70" y="500" font-family="${JP}" font-weight="700" font-size="50" fill="#fff">1000社。1000人のアントレプレナー。</text>
<rect x="70" y="534" width="80" height="4" fill="#ff3d33"/>
<image href="${logoWhite}" x="884" y="540" width="256" height="44"/>
</svg>`,
};

for (const [k, svg] of Object.entries(imgs)) {
  fs.writeFileSync(`${k}.svg`, svg);
  const file = OUT + `og-${k}.png`;
  await sharp(Buffer.from(svg)).png({ compressionLevel: 9, palette: k !== "e1000", quality: 90 }).toFile(file);
  console.log(k, fs.statSync(file).size);
}
