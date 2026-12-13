/**
 * Google Apps Script — Lưu tiến trình & điểm Tiếng Anh 10 (V1)
 * Hướng dẫn cài đặt:
 * 1. Mở Google Sheet của thầy/cô -> Tiện ích mở rộng (Extensions) -> Apps Script.
 * 2. Dán toàn bộ code này vào Code.gs và Lưu.
 * 3. Nhấn Triển khai (Deploy) -> Triển khai mới (New deployment) -> Loại: Ứng dụng web (Web app).
 *    - Thực thi với tư cách: Tôi (Me)
 *    - Ai có quyền truy cập: Bất kỳ ai (Anyone)
 * 4. Sao chép URL Ứng dụng web và dán vào phần Cài đặt Google Sheet trên web (hoặc biến SHEETS_WEBHOOK_URL trong js/sheets.js).
 */

const SHEET_NAME = 'TienTrinhHocSinh';

function doPost(e) {
  try {
    const raw = e && e.postData && e.postData.contents ? e.postData.contents : '{}';
    const data = JSON.parse(raw);

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sheet = ss.getSheetByName(SHEET_NAME);
    if (!sheet) {
      sheet = ss.insertSheet(SHEET_NAME);
      sheet.appendRow([
        'Thời gian',
        'Phiên bản Web',
        'Họ và tên',
        'Số điện thoại',
        'Unit',
        'Phần (Part)',
        'Chế độ nghe',
        'Điểm số',
        'Tổng câu',
        'Phần trăm (%)',
        'Trạng thái',
        'Chi tiết JSON'
      ]);
      sheet.getRange(1, 1, 1, 12).setFontWeight('bold');
    }

    sheet.appendRow([
      data.timestamp || new Date().toISOString(),
      data.appVersion || 'V1',
      data.fullName || '',
      "'" + (data.phone || ''), // Giữ số 0 đầu của SĐT
      data.unitTitle || data.unitId || '',
      data.partName || data.partId || '',
      data.listeningMode || '',
      data.score !== undefined ? data.score : '',
      data.total !== undefined ? data.total : '',
      data.percent !== undefined ? data.percent : '',
      data.status || 'completed',
      data.details ? JSON.stringify(data.details) : ''
    ]);

    return ContentService
      .createTextOutput(JSON.stringify({ ok: true }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet() {
  return ContentService
    .createTextOutput(JSON.stringify({ ok: true, service: 'English 10 V1 Google Sheets Sync' }))
    .setMimeType(ContentService.MimeType.JSON);
}
