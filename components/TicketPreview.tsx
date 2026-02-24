import React, { useMemo, useState, useRef, useEffect, useCallback } from 'react';
import { ZoomIn, ZoomOut, Maximize, RotateCcw } from 'lucide-react';
import { TicketData } from '../types';

interface TicketPreviewProps {
  htmlTemplate: string;
  data: TicketData;
}

export const TicketPreview: React.FC<TicketPreviewProps> = ({ htmlTemplate, data }) => {
  const [scale, setScale] = useState(1);
  // Dimensions of the actual content inside the iframe (unscaled)
  const [contentSize, setContentSize] = useState({ width: 0, height: 0 });
  
  const containerRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const autoFitEnabledRef = useRef(false);

  // Helper to extract specific tags like <style> or <link>
  const extractTags = (html: string, tagRegex: RegExp) => {
    return (html.match(tagRegex) || []).join('\n');
  };

  const processHtmlParts = useCallback((html: string) => {
    if (!html) return { body: '', styles: '', links: '', bodyAttributes: '' };

    // 1. Extract styles and links (CSS) BEFORE cleaning structure
    const styles = extractTags(html, /<style[^>]*>[\s\S]*?<\/style>/gi);
    const links = extractTags(html, /<link[^>]*rel=["']stylesheet["'][^>]*>/gi);

    // 2. Extract Body Content and Attributes
    let bodyContent = html;
    let bodyAttributes = '';
    
    // Regex to capture attributes inside <body ...> and the content inside
    const bodyMatch = html.match(/<body([^>]*)>([\s\S]*)<\/body>/i);
    
    if (bodyMatch) {
        bodyAttributes = bodyMatch[1].trim(); // Captures class="...", style="..."
        bodyContent = bodyMatch[2];
    } else {
        // Fallback for snippets without body tags
        bodyContent = bodyContent.replace(/<head>[\s\S]*?<\/head>/gi, '');
        bodyContent = bodyContent
            .replace(/<!DOCTYPE html>/gi, '')
            .replace(/<html[^>]*>/gi, '')
            .replace(/<\/html>/gi, '');
    }

    return { body: bodyContent, styles, links, bodyAttributes };
  }, []);

  const processedData = useMemo(() => {
    const { body, styles, links, bodyAttributes } = processHtmlParts(htmlTemplate);
    
    let resultBody = body;
    resultBody = resultBody.replace(/{{EVENT_NAME}}/g, data.eventName);
    resultBody = resultBody.replace(/{{LOCATION}}/g, data.location);
    resultBody = resultBody.replace(/{{TIME}}/g, data.dateTime);
    resultBody = resultBody.replace(/{{QR_CODE}}/g, data.qrCodeUrl);
    resultBody = resultBody.replace(/{{SEAT}}/g, data.seat || '');
    resultBody = resultBody.replace(/{{PRICE}}/g, data.price || '');
    resultBody = resultBody.replace(/{{ORDER_NUMBER}}/g, data.orderNumber);
    resultBody = resultBody.replace(/{{TICKET_NUMBER}}/g, data.ticketNumber);
    resultBody = resultBody.replace(/{{REFUND_DAYS}}/g, data.refundDays || '3');

    // Also handle variable injection within body attributes (e.g., dynamic background images)
    let resultAttributes = bodyAttributes;
    // We can add replacements for attributes too if needed, though rare for basic ticket info

    return { body: resultBody, styles, links, bodyAttributes: resultAttributes };
  }, [htmlTemplate, data, processHtmlParts]);

  const iframeSrcDoc = useMemo(() => {
    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <script src="https://cdn.tailwindcss.com"></script>
          ${processedData.links}
          ${processedData.styles}
          <style>
            html {
              width: auto;
              height: auto;
            }
            body {
              margin: 0;
              padding: 0;
              width: fit-content;
              height: fit-content;
              overflow: hidden;
              background-color: transparent;
            }
            /* 
               We apply a reset to the preview root to ensure it acts like a clean slate,
               but we allow the extracted body attributes to override this via inline styles.
            */
            #preview-root {
              display: inline-block; 
              position: relative;
              box-sizing: border-box;
              min-width: 10px;
              min-height: 10px;
            }
          </style>
        </head>
        <body>
          <!-- We apply the extracted body attributes (classes, styles) to this wrapper div -->
          <div id="preview-root" ${processedData.bodyAttributes}>
            ${processedData.body}
          </div>
          <script>
            const root = document.getElementById('preview-root');
            
            const notifyResize = () => {
               if (!root) return;
               const width = root.scrollWidth;
               const height = root.scrollHeight;
               
               if (width === 0 || height === 0) return;

               window.parent.postMessage({ type: 'PREVIEW_RESIZE', width, height }, '*');
            };

            const observer = new ResizeObserver(notifyResize);
            observer.observe(root);
            
            window.addEventListener('load', notifyResize);
            // Multiple checks to catch delayed font loading or images
            setTimeout(notifyResize, 100);
            setTimeout(notifyResize, 500);
            setTimeout(notifyResize, 1000);
            notifyResize();
          </script>
        </body>
      </html>
    `;
  }, [processedData]);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
        if (event.data && event.data.type === 'PREVIEW_RESIZE') {
            const { width, height } = event.data;
            setContentSize(prev => {
                if (Math.abs(prev.width - width) > 2 || Math.abs(prev.height - height) > 2) {
                   return { width, height };
                }
                return prev;
            });
        }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);


  const fitToScreen = useCallback(() => {
    if (containerRef.current && contentSize.width > 0 && contentSize.height > 0) {
      const container = containerRef.current;
      const padding = 80; // Increased padding to account for the p-8 (32px * 2) + breathing room
      const availWidth = Math.max(container.clientWidth - padding, 100);
      const availHeight = Math.max(container.clientHeight - padding, 100);

      const scaleX = availWidth / contentSize.width;
      const scaleY = availHeight / contentSize.height;

      let newScale = Math.min(scaleX, scaleY);
      newScale = Math.min(newScale, 1.0); 
      newScale = Math.max(newScale, 0.05); 
      
      setScale(newScale);
    }
  }, [contentSize]);

  useEffect(() => {
    if (autoFitEnabledRef.current && contentSize.width > 0 && contentSize.height > 0) {
        fitToScreen();
    }
  }, [contentSize, fitToScreen]);

  useEffect(() => {
      autoFitEnabledRef.current = true;
      const t = setTimeout(() => { autoFitEnabledRef.current = false; }, 500);
      return () => clearTimeout(t);
  }, [htmlTemplate]);


  const zoomIn = () => { autoFitEnabledRef.current = false; setScale(s => Math.min(s + 0.1, 5)); };
  const zoomOut = () => { autoFitEnabledRef.current = false; setScale(s => Math.max(s - 0.1, 0.05)); };
  const resetZoom = () => { autoFitEnabledRef.current = false; setScale(1); };
  const manualFit = () => { autoFitEnabledRef.current = false; fitToScreen(); };

  const wrapperStyle = useMemo(() => ({
    width: contentSize.width * scale,
    height: contentSize.height * scale,
  }), [contentSize, scale]);

  return (
    <div className="relative h-full w-full bg-gray-200/50 rounded-xl border border-gray-300 overflow-hidden">
      
      {/* Viewport Area: Absolute positioned to fill space above footer */}
      <div 
        ref={containerRef}
        className="absolute top-0 left-0 right-0 bottom-[52px] overflow-auto"
      >
        <div className="min-w-full min-h-full w-fit flex p-8 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:20px_20px]">
            <div 
               style={{ 
                   width: wrapperStyle.width > 0 ? wrapperStyle.width : 'auto',
                   height: wrapperStyle.height > 0 ? wrapperStyle.height : 'auto',
                   transition: 'width 0.2s, height 0.2s',
                   position: 'relative'
               }}
               className="shadow-2xl bg-white transition-all duration-200 ease-out flex-shrink-0 m-auto"
            >
                <div style={{
                    width: contentSize.width > 0 ? contentSize.width : 'auto',
                    height: contentSize.height > 0 ? contentSize.height : 'auto',
                    transform: `scale(${scale})`,
                    transformOrigin: 'top left',
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    backgroundColor: 'white'
                }}>
                    <iframe
                        ref={iframeRef}
                        title="Ticket Preview"
                        srcDoc={iframeSrcDoc}
                        style={{
                            width: '100%',
                            height: '100%',
                            border: 'none',
                            display: 'block',
                            backgroundColor: 'transparent',
                            pointerEvents: 'none'
                        }}
                        scrolling="no"
                        sandbox="allow-scripts"
                    />
                </div>
            </div>
        </div>
      </div>

      {/* Controls Bar: Absolute positioned at bottom */}
      <div className="absolute bottom-0 left-0 right-0 h-[52px] bg-white border-t border-gray-200 px-4 flex items-center justify-between z-20">
         
         {/* Dimensions info */}
         <div className="flex items-center gap-2 px-2 py-1 bg-gray-50 rounded-md border border-gray-100 text-xs font-mono font-semibold text-gray-500">
             <span className="text-gray-600">{Math.round(contentSize.width)}</span>
             <span className="text-gray-300">x</span>
             <span className="text-gray-600">{Math.round(contentSize.height)}</span>
             <span className="text-gray-400 ml-1">px</span>
         </div>

         {/* Actions */}
         <div className="flex items-center gap-3">
             <div className="flex items-center bg-gray-50 rounded-lg p-0.5 border border-gray-200">
                 <button onClick={zoomOut} className="p-1.5 hover:bg-white hover:shadow-sm rounded-md text-gray-600 transition-all" title="Уменьшить">
                    <ZoomOut className="w-4 h-4" />
                 </button>
                 <span className="text-[11px] font-mono text-gray-700 w-10 text-center select-none font-semibold">
                    {Math.round(scale * 100)}%
                 </span>
                 <button onClick={zoomIn} className="p-1.5 hover:bg-white hover:shadow-sm rounded-md text-gray-600 transition-all" title="Увеличить">
                    <ZoomIn className="w-4 h-4" />
                 </button>
             </div>

             <div className="h-5 w-px bg-gray-200"></div>

             <div className="flex items-center gap-1">
                <button onClick={manualFit} className="p-2 hover:bg-gray-100 rounded-lg text-gray-600 transition-colors" title="Вписать в экран">
                    <Maximize className="w-4 h-4" />
                </button>
                <button onClick={resetZoom} className="p-2 hover:bg-gray-100 rounded-lg text-gray-600 transition-colors" title="100%">
                    <RotateCcw className="w-4 h-4" />
                </button>
             </div>
         </div>
      </div>

    </div>
  );
};