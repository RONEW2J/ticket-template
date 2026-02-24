export interface TicketData {
  eventId: string;
  eventName: string;
  location: string;
  dateTime: string;
  qrCodeUrl: string;
  seat?: string;
  price?: string;
  orderNumber: string;
  ticketNumber: string;
  attendeeName?: string;
  refundDays?: string;
}

export interface Template {
  id: string;
  name: string;
  html: string;
  lastModified: string;
}