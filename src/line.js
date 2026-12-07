import crypto from 'node:crypto';

/**
 * Verifies X-Line-Signature header using HMAC-SHA256 per LINE Messaging API specification.
 * Uses constant-time comparison to prevent timing attacks.
 */
export function verifyLineSignature(rawBody, signature, channelSecret) {
  if (!rawBody || !signature || !channelSecret) return false;
  const expected = crypto
    .createHmac('sha256', channelSecret)
    .update(rawBody)
    .digest('base64');

  const sigBuf = Buffer.from(signature, 'utf8');
  const expBuf = Buffer.from(expected, 'utf8');
  if (sigBuf.length !== expBuf.length) return false;
  return crypto.timingSafeEqual(sigBuf, expBuf);
}

/**
 * Builds a LINE Flex Message booking confirmation card.
 */
export function buildBookingReceiptFlex({ bookingId, service, date, time, price, customerName }) {
  return {
    type: 'flex',
    altText: `預約確認：${service}（${date} ${time}）`,
    contents: {
      type: 'bubble',
      header: {
        type: 'box',
        layout: 'vertical',
        backgroundColor: '#1E293B',
        contents: [
          { type: 'text', text: '預約確認憑證', color: '#FFFFFF', weight: 'bold', size: 'md' },
          { type: 'text', text: `單號 ${bookingId}`, color: '#94A3B8', size: 'xs', margin: 'xs' },
        ],
      },
      body: {
        type: 'box',
        layout: 'vertical',
        spacing: 'sm',
        contents: [
          flexRow('預約人', customerName || 'LINE 貴賓'),
          flexRow('服務項目', service),
          flexRow('預約日期', date),
          flexRow('預約時段', time),
          flexRow('預估費用', `NT$${Number(price).toLocaleString('zh-TW')}`),
        ],
      },
      footer: {
        type: 'box',
        layout: 'vertical',
        contents: [
          {
            type: 'text',
            text: '如需改期請於預約前 24 小時直接回覆訊息',
            size: 'xs',
            color: '#64748B',
            align: 'center',
          },
        ],
      },
    },
  };
}

function flexRow(label, value) {
  return {
    type: 'box',
    layout: 'horizontal',
    contents: [
      { type: 'text', text: label, size: 'sm', color: '#64748B', flex: 2 },
      { type: 'text', text: String(value), size: 'sm', color: '#0F172A', weight: 'bold', flex: 4, align: 'end' },
    ],
  };
}
