/**
 * js/sheets.js — Quản lý thông tin học sinh/giáo viên, phân quyền & đồng bộ Google Sheets
 * Phiên bản: V2
 */
window.AppStorage = (function () {
  const APP_VERSION = 'V2';
  const PROFILE_KEY = 'eng10_v1_current_student';
  const PROGRESS_PREFIX = 'eng10_v1_progress_';
  const WEBHOOK_KEY = 'eng10_v1_sheets_webhook';

  const TEACHERS = {
    '0971231272': 'Thầy Cao Xuân Hoàng',
    '0981539348': 'Thầy Nguyễn Hoài Anh'
  };
  const TEACHER_PASS = '@123456';

  // Thầy/cô có thể dán sẵn URL Google Apps Script Web App vào đây trước khi deploy Vercel:
  const DEFAULT_WEBHOOK_URL = '';

  function normalizePhone(phone) {
    return String(phone || '').replace(/[\s.\-]/g, '').trim();
  }

  function isTeacherPhone(phone) {
    return Boolean(TEACHERS[normalizePhone(phone)]);
  }

  function getTeacherName(phone) {
    return TEACHERS[normalizePhone(phone)] || '';
  }

  function isTeacher(user) {
    return Boolean(user && user.role === 'teacher' && isTeacherPhone(user.phone));
  }

  function authenticateUser(fullName, phone, password) {
    const normPhone = normalizePhone(phone);
    const cleanName = String(fullName || '').trim();
    if (!cleanName || !normPhone) {
      return { ok: false, error: 'Vui lòng nhập đầy đủ Họ và tên và Số điện thoại.' };
    }
    if (isTeacherPhone(normPhone)) {
      if (password !== TEACHER_PASS) {
        return { ok: false, error: 'Mật khẩu giáo viên không chính xác!' };
      }
      const user = {
        fullName: cleanName || TEACHERS[normPhone],
        phone: normPhone,
        role: 'teacher',
        updatedAt: new Date().toISOString()
      };
      localStorage.setItem(PROFILE_KEY, JSON.stringify(user));
      return { ok: true, user };
    }
    const user = {
      fullName: cleanName,
      phone: normPhone,
      role: 'student',
      updatedAt: new Date().toISOString()
    };
    localStorage.setItem(PROFILE_KEY, JSON.stringify(user));
    return { ok: true, user };
  }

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
    normalizePhone,
    isTeacherPhone,
    getTeacherName,
    isTeacher,
    authenticateUser,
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
