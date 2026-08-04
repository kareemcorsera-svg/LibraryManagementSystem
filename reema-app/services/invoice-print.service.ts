/**
 * Invoice Print Service — PDF Generation and Sharing
 */

import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';
import { formatCurrency, formatDate } from '@/utils';
import { STORE_INFO } from '@/constants';

interface InvoiceItem {
  productName: string;
  sku: string;
  quantity: number;
  unitPrice: number;
  discount: number;
  taxAmount: number;
  total: number;
}

interface InvoiceData {
  invoiceNumber: string;
  saleDate: string;
  customerName?: string;
  customerPhone?: string;
  employeeName: string;
  items: InvoiceItem[];
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  paymentMethod: string;
  notes?: string;
}

/**
 * Generate HTML for invoice
 */
function generateInvoiceHTML(invoice: InvoiceData): string {
  const itemsHTML = invoice.items.map((item, index) => `
    <tr style="border-bottom: 1px solid #eee;">
      <td style="padding: 12px 8px; text-align: center;">${formatCurrency(item.total)}</td>
      <td style="padding: 12px 8px; text-align: center;">${item.quantity}</td>
      <td style="padding: 12px 8px; text-align: center;">${formatCurrency(item.unitPrice)}</td>
      <td style="padding: 12px 8px; text-align: right;">
        <div style="font-weight: 500;">${item.productName}</div>
        <div style="font-size: 11px; color: #666;">${item.sku}</div>
      </td>
      <td style="padding: 12px 8px; text-align: center; font-weight: 500;">${index + 1}</td>
    </tr>
  `).join('');

  const paymentMethodLabel = {
    cash: 'نقدي',
    card: 'بطاقة',
    transfer: 'تحويل بنكي',
  }[invoice.paymentMethod] || invoice.paymentMethod;

  return `
<!DOCTYPE html>
<html dir="rtl" lang="ar">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>فاتورة ${invoice.invoiceNumber}</title>
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    
    body {
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      padding: 20px;
      background: #f5f5f5;
    }
    
    .invoice {
      max-width: 800px;
      margin: 0 auto;
      background: white;
      box-shadow: 0 2px 10px rgba(0,0,0,0.1);
      border-radius: 8px;
      overflow: hidden;
    }
    
    .header {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 30px;
      text-align: center;
    }
    
    .header h1 {
      font-size: 28px;
      margin-bottom: 5px;
    }
    
    .header p {
      font-size: 14px;
      opacity: 0.9;
      margin: 3px 0;
    }
    
    .invoice-info {
      display: flex;
      justify-content: space-between;
      padding: 25px 30px;
      background: #f8f9fa;
      border-bottom: 2px solid #e9ecef;
    }
    
    .invoice-info .section {
      flex: 1;
    }
    
    .invoice-info .section h3 {
      font-size: 14px;
      color: #666;
      margin-bottom: 10px;
      font-weight: 600;
    }
    
    .invoice-info .section p {
      font-size: 13px;
      margin: 5px 0;
      color: #333;
    }
    
    .invoice-info .section strong {
      font-weight: 600;
      color: #000;
    }
    
    .invoice-number {
      background: #667eea;
      color: white;
      padding: 8px 16px;
      border-radius: 20px;
      display: inline-block;
      font-size: 16px;
      font-weight: 600;
    }
    
    table {
      width: 100%;
      border-collapse: collapse;
      margin: 20px 0;
    }
    
    thead {
      background: #f8f9fa;
    }
    
    th {
      padding: 15px 8px;
      text-align: center;
      font-weight: 600;
      color: #495057;
      font-size: 13px;
      border-bottom: 2px solid #dee2e6;
    }
    
    td {
      color: #333;
      font-size: 13px;
    }
    
    .totals {
      padding: 20px 30px;
      background: #f8f9fa;
    }
    
    .totals-row {
      display: flex;
      justify-content: space-between;
      padding: 10px 0;
      font-size: 14px;
    }
    
    .totals-row.total {
      border-top: 2px solid #dee2e6;
      margin-top: 10px;
      padding-top: 15px;
      font-size: 18px;
      font-weight: 700;
      color: #667eea;
    }
    
    .footer {
      padding: 25px 30px;
      text-align: center;
      background: #f8f9fa;
      border-top: 2px solid #e9ecef;
    }
    
    .footer p {
      font-size: 12px;
      color: #666;
      margin: 5px 0;
    }
    
    .notes {
      padding: 20px 30px;
      background: #fff3cd;
      border-right: 4px solid #ffc107;
      margin: 20px 30px;
      border-radius: 4px;
    }
    
    .notes h4 {
      font-size: 13px;
      color: #856404;
      margin-bottom: 8px;
    }
    
    .notes p {
      font-size: 12px;
      color: #856404;
      line-height: 1.6;
    }
    
    @media print {
      body {
        padding: 0;
        background: white;
      }
      
      .invoice {
        box-shadow: none;
        border-radius: 0;
      }
    }
  </style>
</head>
<body>
  <div class="invoice">
    <!-- Header -->
    <div class="header">
      <h1>${STORE_INFO.nameAr}</h1>
      <p>${STORE_INFO.address}</p>
      <p>📞 ${STORE_INFO.phone} | 📧 ${STORE_INFO.email}</p>
    </div>
    
    <!-- Invoice Info -->
    <div class="invoice-info">
      <div class="section">
        <h3>رقم الفاتورة</h3>
        <div class="invoice-number">${invoice.invoiceNumber}</div>
      </div>
      
      <div class="section">
        <h3>التاريخ</h3>
        <p><strong>${formatDate(invoice.saleDate)}</strong></p>
        <p style="margin-top: 10px;">الموظف: ${invoice.employeeName}</p>
      </div>
      
      <div class="section">
        <h3>العميل</h3>
        <p><strong>${invoice.customerName || 'عميل نقدي'}</strong></p>
        ${invoice.customerPhone ? `<p>📱 ${invoice.customerPhone}</p>` : ''}
      </div>
    </div>
    
    <!-- Items Table -->
    <div style="padding: 0 30px;">
      <table>
        <thead>
          <tr>
            <th>الإجمالي</th>
            <th>الكمية</th>
            <th>السعر</th>
            <th>المنتج</th>
            <th>#</th>
          </tr>
        </thead>
        <tbody>
          ${itemsHTML}
        </tbody>
      </table>
    </div>
    
    ${invoice.notes ? `
    <div class="notes">
      <h4>ملاحظات</h4>
      <p>${invoice.notes}</p>
    </div>
    ` : ''}
    
    <!-- Totals -->
    <div class="totals">
      <div class="totals-row">
        <span>${formatCurrency(invoice.subtotal)}</span>
        <span>المجموع الفرعي:</span>
      </div>
      
      ${invoice.discount > 0 ? `
      <div class="totals-row" style="color: #dc3545;">
        <span>- ${formatCurrency(invoice.discount)}</span>
        <span>الخصم:</span>
      </div>
      ` : ''}
      
      <div class="totals-row">
        <span>${formatCurrency(invoice.tax)}</span>
        <span>الضريبة:</span>
      </div>
      
      <div class="totals-row total">
        <span>${formatCurrency(invoice.total)}</span>
        <span>الإجمالي النهائي:</span>
      </div>
      
      <div class="totals-row" style="margin-top: 15px; padding-top: 15px; border-top: 1px solid #dee2e6;">
        <span style="color: #28a745; font-weight: 600;">${paymentMethodLabel}</span>
        <span>طريقة الدفع:</span>
      </div>
    </div>
    
    <!-- Footer -->
    <div class="footer">
      <p style="font-weight: 600; margin-bottom: 10px;">شكراً لتعاملكم معنا</p>
      <p>هذه الفاتورة صادرة إلكترونياً ولا تحتاج إلى توقيع</p>
      <p style="margin-top: 10px; color: #999;">تم الإصدار بواسطة نظام ${STORE_INFO.nameAr}</p>
    </div>
  </div>
</body>
</html>
  `;
}

/**
 * Print invoice as PDF
 */
export async function printInvoice(invoice: InvoiceData): Promise<void> {
  try {
    const html = generateInvoiceHTML(invoice);
    
    if (Platform.OS === 'web') {
      await Print.printAsync({ html });
    } else {
      // Try native print dialog
      await Print.printAsync({ html });
    }
  } catch (error) {
    console.error('Print invoice error:', error);
    throw new Error('فشل في طباعة الفاتورة');
  }
}

/**
 * Generate PDF without printing/sharing (for saving)
 */
export async function generateInvoicePDF(invoice: InvoiceData): Promise<string> {
  try {
    const html = generateInvoiceHTML(invoice);
    const { uri } = await Print.printToFileAsync({ html, base64: false });
    return uri;
  } catch (error) {
    console.error('Generate PDF error:', error);
    throw new Error('فشل في إنشاء ملف PDF');
  }
}

/**
 * Share invoice as PDF using the invoice HTML template
 */
export async function shareInvoice(invoice: InvoiceData): Promise<void> {
  const html = generateInvoiceHTML(invoice);

  // Wrap with timeout — printToFileAsync can hang on some devices
  const pdfPromise = Print.printToFileAsync({ html, base64: false });
  const timeoutPromise = new Promise<never>((_, reject) =>
    setTimeout(() => reject(new Error('انتهت مهلة إنشاء PDF')), 15000)
  );

  const { uri } = await Promise.race([pdfPromise, timeoutPromise]);

  const isAvailable = await Sharing.isAvailableAsync();
  if (!isAvailable) {
    throw new Error('المشاركة غير متاحة على هذا الجهاز');
  }

  await Sharing.shareAsync(uri, {
    mimeType: 'application/pdf',
    dialogTitle: `مشاركة فاتورة ${invoice.invoiceNumber}`,
    UTI: 'com.adobe.pdf',
  });
}
