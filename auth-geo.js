const WASALNI_PROFILE_KEY = 'wasalni_profile_v1';
const WASALNI_WALLET_KEY = 'wasalni_wallet_v1';
const WASALNI_SUPPORT_PHONE = '201279188499';
const PLATFORM_FEE_RATE = 0.10; // 10% مبدئياً

function getProfile() {
  try {
    return JSON.parse(localStorage.getItem(WASALNI_PROFILE_KEY) || '{}');
  } catch {
    return {};
  }
}

function saveProfile(patch) {
  const cur = getProfile();
  const next = { ...cur, ...patch, updatedAt: Date.now() };
  localStorage.setItem(WASALNI_PROFILE_KEY, JSON.stringify(next));
  localStorage.setItem('wasalni_session', JSON.stringify(next));
  return next;
}

function getSession() {
  const prof = getProfile();
  if (Object.keys(prof).length) return prof;
  try {
    return JSON.parse(localStorage.getItem('wasalni_session') || '{}');
  } catch {
    return {};
  }
}

function saveSession(patch) {
  return saveProfile(patch);
}

function clearSavedProfile() {
  localStorage.removeItem(WASALNI_PROFILE_KEY);
  localStorage.removeItem('wasalni_session');
}

function getWalletBalance() {
  const raw = Number(localStorage.getItem(WASALNI_WALLET_KEY));
  return Number.isFinite(raw) && raw >= 0 ? raw : 0;
}

function setWalletBalance(amount) {
  const clean = Math.max(0, Math.round(Number(amount) || 0));
  localStorage.setItem(WASALNI_WALLET_KEY, String(clean));
  return clean;
}

function topUpWallet(amount) {
  const add = Math.max(0, Math.round(Number(amount) || 0));
  return setWalletBalance(getWalletBalance() + add);
}

function openSupportWhatsApp(contextText = 'مرحباً دعم وصلني، أحتاج مساعدة.') {
  const p = getProfile();
  const msg = encodeURIComponent(
    `${contextText}\nالاسم: ${p.name || 'غير محدد'}\nالدور: ${p.role || 'غير محدد'}\nالرصيد: ${getWalletBalance()} ج.م`
  );
  window.open(`https://wa.me/${WASALNI_SUPPORT_PHONE}?text=${msg}`, '_blank');
}

function requestDeviceLocation(onSuccess, onError) {
  if (!navigator.geolocation) {
    if (onError) onError('الجهاز لا يدعم تحديد الموقع.');
    return;
  }
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      const coords = {
        lat: pos.coords.latitude,
        lng: pos.coords.longitude,
        accuracy: pos.coords.accuracy
      };
      saveProfile(coords);
      if (onSuccess) onSuccess(coords);
    },
    (err) => {
      if (onError) onError(err.message || 'تعذر الحصول على إذن الموقع.');
    },
    { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 }
  );
}