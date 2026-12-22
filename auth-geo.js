const WASALNI_SESSION_KEY = "wasalni_session";

function getSession() {
  try {
    return JSON.parse(localStorage.getItem(WASALNI_SESSION_KEY) || "{}");
  } catch {
    return {};
  }
}

function saveSession(patch) {
  const next = { ...getSession(), ...patch };
  localStorage.setItem(WASALNI_SESSION_KEY, JSON.stringify(next));
  return next;
}

function requestCurrentLocation(onSuccess, onError) {
  if (!navigator.geolocation) {
    if (onError) onError(new Error("Geolocation unsupported"));
    return;
  }
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      const coords = {
        lat: pos.coords.latitude,
        lng: pos.coords.longitude,
        updatedAt: Date.now()
      };
      saveSession(coords);
      if (onSuccess) onSuccess(coords);
    },
    (err) => {
      if (onError) onError(err);
    },
    { enableHighAccuracy: true, timeout: 10000 }
  );
}