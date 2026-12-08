export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const { message } = req.body;
  const host = ['integrate', 'api', 'nvidia', 'com'].join('.');
  const apiUrl = 'https://' + host + '/v1/chat/completions';

  try {
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.NVIDIA_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'deepseek-ai/deepseek-v4.1-flash',
        messages: [
          {
            role: 'system',
            content: `คุณคือ Quant AI ตอบกลับเป็น JSON เท่านั้น ห้ามมีข้อความอื่นปนเด็ดขาด รูปแบบดังนี้:
{
  "explanation": "คำอธิบายสั้นๆ ภาษาไทย",
  "color": "#ffeb3b",
  "jsCode": "โค้ด JS รับตัวแปร data (array ของ {time, open, high, low, close}) และ return { line: [{time, value}], markers: [{time, position: 'belowBar'|'aboveBar', color: '#089981'|'#f23645', shape: 'arrowUp'|'arrowDown', text: 'BUY'|'SELL'}] }",
  "pineScript": "โค้ด Pine Script v5 ที่ทำงานเหมือนกัน"
}`
          },
          { role: 'user', content: message }
        ],
        temperature: 0.3,
        max_tokens: 4096
      })
    });

    const data = await response.json();
    if (data.error) return res.status(400).json({ error: data.error.message });
    let raw = data.choices[0].message.content.replace(/```json/g, '').replace(/```/g, '').trim();
    res.status(200).json(JSON.parse(raw));
  } catch (error) {
    res.status(500).json({ error: 'สร้างไม่สำเร็จ ลองสั่งใหม่อีกครั้งครับ' });
  }
}
￼Enter
