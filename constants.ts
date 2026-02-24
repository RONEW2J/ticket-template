import { TicketData, Template } from './types';

export const MOCK_TICKET_DATA: TicketData = {
  eventId: "{{EVENT_ID}}",
  eventName: "{{EVENT_NAME}}",
  location: "{{LOCATION}}",
  dateTime: "{{TIME}}",
  // QR code with random-looking data to simulate a real ticket ID for visual preview
  qrCodeUrl: "https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=TICKET-PREVIEW-8A7B9C-2024-VALID",
  seat: "{{SEAT}}",
  price: "{{PRICE}}",
  orderNumber: "{{ORDER_NUMBER}}",
  ticketNumber: "{{TICKET_NUMBER}}",
  attendeeName: "{{ATTENDEE_NAME}}",
  refundDays: "{{REFUND_DAYS}}"
};

// Common style variables for consistency
const STYLE_ACCENT_BG = "bg-slate-900";
const STYLE_ACCENT_TEXT = "text-indigo-600";
const STYLE_LABEL = "text-[10px] uppercase text-slate-400 font-bold tracking-wider";
const STYLE_VALUE = "text-sm font-bold text-slate-800";

export const BLANK_TEMPLATE_HTML = `<!-- Вертикальный шаблон (Единый стиль) -->
<div class="w-[320px] bg-white rounded-3xl overflow-hidden shadow-2xl font-sans flex flex-col relative border border-slate-200">
    <!-- Header Image / Decoration -->
    <div class="h-24 ${STYLE_ACCENT_BG} relative overflow-hidden flex items-center justify-center p-6">
        <div class="absolute top-0 left-0 w-full h-full opacity-20 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-indigo-500 to-transparent"></div>
        <h1 class="text-xl font-black text-white text-center leading-tight relative z-10 uppercase tracking-tight">{{EVENT_NAME}}</h1>
    </div>

    <!-- Body -->
    <div class="p-6 flex flex-col gap-5 bg-white relative">
        <!-- Cutout Circles (Decoration) -->
        <div class="absolute -top-3 -left-3 w-6 h-6 rounded-full bg-slate-100"></div>
        <div class="absolute -top-3 -right-3 w-6 h-6 rounded-full bg-slate-100"></div>

        <!-- Info Grid -->
        <div class="grid grid-cols-2 gap-4">
            <div class="col-span-2 border-b border-dashed border-slate-200 pb-3">
                <span class="${STYLE_LABEL}">Дата и Время</span>
                <div class="${STYLE_VALUE} text-base">{{TIME}}</div>
            </div>

            <div class="col-span-2">
                <span class="${STYLE_LABEL}">Место проведения</span>
                <div class="${STYLE_VALUE}">{{LOCATION}}</div>
            </div>

            <div>
                <span class="${STYLE_LABEL}">Место</span>
                <div class="${STYLE_VALUE} ${STYLE_ACCENT_TEXT}">{{SEAT}}</div>
            </div>
             <div class="text-right">
                <span class="${STYLE_LABEL}">Цена</span>
                <div class="${STYLE_VALUE}">{{PRICE}}</div>
            </div>
        </div>

        <!-- Stub Area -->
        <div class="bg-slate-50 rounded-xl p-4 border border-slate-100 flex flex-col items-center gap-3">
            <img src="{{QR_CODE}}" class="w-32 h-32 mix-blend-multiply" />
            
            <div class="w-full flex justify-between items-center text-[10px] font-mono text-slate-400 pt-2 border-t border-slate-200">
                <span>БИЛЕТ: {{TICKET_NUMBER}}</span>
                <span>ЗАКАЗ: {{ORDER_NUMBER}}</span>
            </div>
        </div>
        
        <!-- Return Policy -->
        <div class="text-[9px] text-center text-slate-400 leading-tight px-2">
            *Условия возврата: полный возврат средств возможен не позднее чем за <span class="font-bold text-slate-500">{{REFUND_DAYS}} дня(ей)</span> до даты начала мероприятия.
        </div>
    </div>
</div>`;

export const HORIZONTAL_TEMPLATE_HTML = `<!-- Горизонтальный шаблон (Единый стиль) -->
<div class="w-[700px] h-[260px] bg-white rounded-3xl overflow-hidden shadow-xl font-sans flex relative border border-slate-200">
    
    <!-- Left Section (Main) -->
    <div class="flex-[2.5] p-6 flex flex-col justify-between relative bg-white">
        <!-- Header -->
        <div class="flex justify-between items-start mb-2">
            <div>
                 <h1 class="text-2xl font-black text-slate-900 leading-none uppercase tracking-tight max-w-[350px]">{{EVENT_NAME}}</h1>
            </div>
        </div>

        <!-- Info Grid -->
        <div class="grid grid-cols-2 gap-5">
            <div>
                <span class="${STYLE_LABEL}">Дата и Время</span>
                <div class="${STYLE_VALUE} text-lg">{{TIME}}</div>
            </div>
            <div>
                <span class="${STYLE_LABEL}">Место проведения</span>
                <div class="${STYLE_VALUE}">{{LOCATION}}</div>
            </div>
            <div>
                <span class="${STYLE_LABEL}">Место (Сектор/Ряд)</span>
                <div class="${STYLE_VALUE} ${STYLE_ACCENT_TEXT}">{{SEAT}}</div>
            </div>
            <div>
                <span class="${STYLE_LABEL}">Номер Заказа</span>
                <div class="font-mono text-slate-600 font-semibold text-sm">{{ORDER_NUMBER}}</div>
            </div>
        </div>

        <!-- Policy -->
        <div class="mt-auto pt-2 border-t border-slate-50">
             <p class="text-[9px] text-slate-400 leading-tight">
                *Условия возврата: полный возврат средств возможен не позднее чем за <span class="font-bold text-slate-500">{{REFUND_DAYS}} дня(ей)</span> до даты начала мероприятия.
             </p>
        </div>
    </div>

    <!-- Perforation -->
    <div class="relative w-0 border-l-2 border-dashed border-slate-300 my-3 flex flex-col justify-between">
         <div class="absolute -top-5 -left-4 w-8 h-8 bg-slate-100 rounded-full z-20"></div>
         <div class="absolute -bottom-5 -left-4 w-8 h-8 bg-slate-100 rounded-full z-20"></div>
    </div>

    <!-- Right Section (Stub) -->
    <div class="flex-1 ${STYLE_ACCENT_BG} p-4 flex flex-col justify-between text-center relative text-white">
         <div class="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,_var(--tw-gradient-stops))] from-indigo-900 to-transparent opacity-50"></div>
         
         <!-- QR and Price Container -->
         <div class="relative z-10 w-full flex flex-col items-center justify-center h-full pb-4">
            <div class="bg-white p-2 rounded-xl mb-3 shadow-lg">
                <img src="{{QR_CODE}}" class="w-32 h-32 mix-blend-multiply" />
            </div>
            
            <div class="w-full text-center">
                <span class="text-[9px] uppercase text-slate-500 font-medium tracking-widest block mb-0.5">Цена</span>
                <span class="text-lg font-medium text-slate-200 leading-none">{{PRICE}}</span>
            </div>
         </div>

         <div class="relative z-10 w-full border-t border-slate-700/50 pt-2">
             <div class="flex justify-center items-center gap-1">
                <span class="text-[9px] uppercase text-slate-500 font-bold">Билет</span>
                <span class="font-mono text-[10px] text-slate-400">{{TICKET_NUMBER}}</span>
            </div>
         </div>
    </div>
</div>`;

// Alias for compatibility if imported elsewhere
export const DEFAULT_TEMPLATE_HTML = BLANK_TEMPLATE_HTML;

export const SAVED_TEMPLATES_MOCK: Template[] = [
    {
        id: '1',
        name: 'Вертикальный (Стандарт)',
        html: BLANK_TEMPLATE_HTML,
        lastModified: new Date().toISOString().split('T')[0]
    },
    {
        id: '2',
        name: 'Горизонтальный (Wide)',
        html: HORIZONTAL_TEMPLATE_HTML,
        lastModified: new Date().toISOString().split('T')[0]
    }
];