import { buildBookingReceiptFlex } from './line.js';

export const DEFAULT_SERVICES = [
  { id: 'svc_a', name: '基礎諮詢服務（60 分鐘）', price: 1200 },
  { id: 'svc_b', name: '進階客製療程（90 分鐘）', price: 1800 },
  { id: 'svc_c', name: '完整專案檢測（120 分鐘）', price: 2600 },
];

export class BookingEngine {
  constructor(services = DEFAULT_SERVICES) {
    this.services = services;
    this.reservedSlots = new Set();
    this.bookings = [];
  }

  isSlotAvailable(date, time) {
    return !this.reservedSlots.has(`${date}_${time}`);
  }

  createBooking({ userId, customerName, serviceId, date, time }) {
    const service = this.services.find((s) => s.id === serviceId);
    if (!service) {
      throw new Error(`Unknown serviceId: ${serviceId}`);
    }
    const key = `${date}_${time}`;
    if (this.reservedSlots.has(key)) {
      throw new Error(`Slot already booked: ${date} ${time}`);
    }
    this.reservedSlots.add(key);
    const booking = {
      bookingId: `BK-${date.replaceAll('-', '')}-${String(this.bookings.length + 1).padStart(3, '0')}`,
      userId,
      customerName,
      service: service.name,
      price: service.price,
      date,
      time,
      createdAt: new Date().toISOString(),
    };
    this.bookings.push(booking);
    return {
      booking,
      flexMessage: buildBookingReceiptFlex(booking),
    };
  }

  handleTextCommand(text) {
    const clean = String(text || '').trim();
    if (clean === '預約' || clean === '我要預約') {
      return {
        type: 'text',
        text: '請選擇欲預約的服務項目（輸入代碼即可）：\n' +
          this.services.map((s) => `• ${s.id}：${s.name}（NT$${s.price}）`).join('\n'),
      };
    }
    if (clean === '價目表' || clean === '價格') {
      return {
        type: 'text',
        text: '目前服務價目表：\n' +
          this.services.map((s) => `• ${s.name}：NT$${s.price}`).join('\n'),
      };
    }
    return {
      type: 'text',
      text: '您好！請輸入「預約」開始 24H 自動排程，或輸入「價目表」查看服務項目。',
    };
  }
}
