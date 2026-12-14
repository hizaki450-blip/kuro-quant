export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { message, images, mediaType } = req.body;
  const apiKey = process.env.NVIDIA_API_KEY;

  if (!apiKey) {
    return res.status(500).json({ error: 'ยังไม่ได้ตั้งค่า NVIDIA_API_KEY ใน Vercel' });
  }

  const host = ['integrate', 'api', 'nvidia', 'com'].join('.');
  const apiUrl = 'https://' + host + '/v1/chat/completions';

  const systemPrompt = `คุณคือ Kuro Quant AI — Senior Quantitative Developer ผู้เชี่ยวชาญระดับสถาบัน (เทียบเท่าทีม LuxAlgo / Institutional Quant) ในการออกแบบสูตร Indicator, Smart Money Concepts (SMC), Price Action, Liquidity และ Pine Script v5

คลังความรู้และมาตรฐานระดับโปรที่คุณต้องใช้:
1. โหมดเส้นตามต้นฉบับ (Default): คืนค่า "markers": [] เสมอ เพื่อวาดเฉพาะเส้น Indicator ล้วนๆ ให้สะอาดตา จะสร้างสัญญาณ BUY/SELL ใน "markers" ก็ต่อเมื่อผู้ใช้พิมพ์ร้องขออย่างชัดเจนเท่านั้น (เช่น "เพิ่มสัญญาณ BUY/SELL", "ขอจุดเข้าซื้อขาย", "ทำ Backtest")
2. ความเชี่ยวชาญสูตรระดับโปร:
   - หากผู้ใช้สั่งแนว SMC / Order Block / BOS / CHoCH / Premium-Discount: ให้คำนวณกรอบ Swing High, Swing Low, Equilibrium (50%), และโครงสร้างราคาอย่างแม่นยำ รวมถึงเขียน Pine Script v5 ที่วาดกล่อง (box.new) และป้าย (label.new) สวยงามระดับโปรสำหรับนำไปใช้ใน TradingView
   - หากผู้ใช้สั่ง Liquidity / FVG / Supply-Demand: ให้คำนวณ Buy-Side Liquidity (BSL), Sell-Side Liquidity (SSL) และ Fair Value Gap
   - หากผู้ใช้สั่ง Trend / Momentum / Volatility: ให้ใช้สูตรมาตรฐานระดับสูง เช่น SuperTrend (ATR), EMA Ribbon, Donchian, Keltner Channel, Bollinger Bands, VWAP
3. ความเสถียรของโค้ด JS: ฟังก์ชัน runStrategy(data) ต้องรับ array ของ {time, open, high, low, close} คำนวณด้วย Pure JS ห้ามเกิด NaN, Infinity หรือ null โดยเด็ดขาด

ตอบกลับเป็น JSON เท่านั้น ห้ามมีข้อความอื่นหรือแท็ก <think> ปนเด็ดขาด ตามรูปแบบนี้:
{
  "title": "ชื่อ Indicator ระดับโปรที่สร้าง",
  "explanation": "อธิบายสั้นๆ ภาษาไทยว่าเส้นแต่ละเส้นทำงานอย่างไร",
  "jsCode": "function runStrategy(data) { /* Pure JS calculation returning { lines: [{ name: 'ชื่อเส้น', color: '#2962ff', width: 2, data: [{time, value}] }], markers: [] } */ }",
  "pineScript": "//@version=5\\nindicator(\\"Kuro Quant Pro Indicator\\", overlay=true)\\n..."
}`;

  const hasImages = Array.isArray(images) && images.length > 0;
  let userContent;

  if (hasImages) {
    const contextPrefix = mediaType === 'video'
      ? `[ภาพต่อเนื่อง ${images.length} เฟรมจากคลิปวิดีโอการเทรด เรียงตามลำดับเวลา] `
      : `[รูปภาพกราฟการเทรด] `;

    userContent = [
      { type: 'text', text: contextPrefix + (message || 'แกะสูตร Indicator ระดับโปรตามต้นฉบับนี้ (วาดเฉพาะเส้นก่อน ไม่ต้องใส่ BUY/SELL)') },
      ...images.slice(0, 4).map((imgUrl) => ({
        type: 'image_url',
        image_url: { url: imgUrl }
      }))
    ];
  } else {
    userContent = message;
  }

  try {
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'nvidia/nemotron-3.5-super-vl-120b-a12b',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userContent }
        ],
        temperature: 0.2,
        max_tokens: 4096
      })
    });

    const data = await response.json();
    if (data.error) {
      return res.status(400).json({ error: data.error.message });
    }

    let raw = data.choices[0].message.content
      .replace(/<think>[\s\S]*?<\/think>/g, '')
      .replace(/
```json/g, '')
      .replace(/
```/g, '')
      .trim();

    const parsed = JSON.parse(raw);
    return res.status(200).json(parsed);
  } catch (error) {
    return res.status(500).json({ error: 'วิเคราะห์ไม่สำเร็จ ลองใหม่อีกครั้งครับ (' + error.message + ')' });
  }
}￼Enter
