/**
 * js/sheets.js — Quản lý thông tin học sinh, tiến trình học tuần tự & đồng bộ Google Sheets
 * Phiên bản: V1
 */
window.AppStorage = (function () {
  const APP_VERSION = 'V1';
  const PROFILE_KEY = 'eng10_v1_current_student';
  const PROGRESS_PREFIX = 'eng10_v1_progress_';
  const WEBHOOK_KEY = 'eng10_v1_sheets_webhook';

  // Thầy/cô có thể dán sẵn URL Google Apps Script Web App vào đây trước khi deploy Vercel:
  const DEFAULT_WEBHOOK_URL = '';

  function getWebhookUrl() {
    return localStorage.getItem(WEBHOOK_KEY) || DEFAULT_WEBHOOK_URL;
  }

  function setWebhookUrl(url) {
    localStorage.setItem(WEBHOOK_KEY, (url || '').trim());
  }

  function getStudent() {
    try {
      const raw = localStorage.getItem(PROFILE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function saveStudent(fullName, phone) {
    const student = {
      fullName: fullName.trim(),
      phone: phone.trim(),
      updatedAt: new Date().toISOString()
    };
    localStorage.setItem(PROFILE_KEY, JSON.stringify(student));
    return student;
  }

  function clearStudent() {
    localStorage.removeItem(PROFILE_KEY);
  }

  function getProgressKey(phone) {
    return PROGRESS_PREFIX + (phone || 'guest').replace(/\s+/g, '');
  }

  function getProgress(phone) {
    try {
      const raw = localStorage.getItem(getProgressKey(phone));
      if (raw) return JSON.parse(raw);
    } catch { /* ignore */ }
    return {
      appVersion: APP_VERSION,
      units: {}
    };
  }

  function saveProgress(phone, progress) {
    localStorage.setItem(getProgressKey(phone), JSON.stringify(progress));
  }

  async function syncToGoogleSheet(payload) {
    const url = getWebhookUrl();
    if (!url) {
      return { synced: false, reason: 'NO_URL' };
    }
    try {
      await fetch(url, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          ...payload,
          appVersion: APP_VERSION,
          timestamp: new Date().toISOString()
        })
      });
      return { synced: true };
    } catch (err) {
      console.error('Google Sheet sync error:', err);
      return { synced: false, reason: String(err) };
    }
  }

  return {
    APP_VERSION,
    getWebhookUrl,
    setWebhookUrl,
    getStudent,
    saveStudent,
    clearStudent,
    getProgress,
    saveProgress,
    syncToGoogleSheet
  };
})();
