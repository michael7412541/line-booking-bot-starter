import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { verifyLineSignature } from '../src/line.js';
import { BookingEngine } from '../src/booking.js';

test('verifyLineSignature validates authentic HMAC-SHA256 signatures', () => {
  const secret = 'test_channel_secret_123';
  const body = Buffer.from(JSON.stringify({ events: [] }));
  const validSig = crypto.createHmac('sha256', secret).update(body).digest('base64');

  assert.equal(verifyLineSignature(body, validSig, secret), true);
  assert.equal(verifyLineSignature(body, 'invalid_sig', secret), false);
});

test('BookingEngine prevents double-booking the same slot and generates Flex receipt', () => {
  const engine = new BookingEngine();
  assert.equal(engine.isSlotAvailable('2026-12-10', '14:00'), true);

  const result = engine.createBooking({
    userId: 'U123456',
    customerName: '林小姐',
    serviceId: 'svc_a',
    date: '2026-12-10',
    time: '14:00',
  });

  assert.equal(result.booking.bookingId, 'BK-20261210-001');
  assert.equal(result.flexMessage.type, 'flex');
  assert.equal(engine.isSlotAvailable('2026-12-10', '14:00'), false);

  assert.throws(() => {
    engine.createBooking({
      userId: 'U999999',
      customerName: '陳先生',
      serviceId: 'svc_b',
      date: '2026-12-10',
      time: '14:00',
    });
  }, /already booked/);
});

test('BookingEngine replies to keyword commands', () => {
  const engine = new BookingEngine();
  const res = engine.handleTextCommand('價目表');
  assert.match(res.text, /NT\$1200/);
});
