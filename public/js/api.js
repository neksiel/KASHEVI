async function requestJson(url, options = {}) {
  const { headers: customHeaders = {}, ...restOptions } = options;
  const response = await fetch(url, {
    ...restOptions,
    headers: {
      'Content-Type': 'application/json',
      ...customHeaders,
    },
  });

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok || !payload?.ok) {
    const message = payload?.error || `Error de comunicación (${response.status}).`;
    const err = new Error(message);
    err.status = response.status;
    throw err;
  }

  return payload;
}

export function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('No se pudo leer el archivo de imagen.'));
    reader.readAsDataURL(file);
  });
}

export const api = {
  getServicios: () => requestJson('/api/servicios'),
  getBarberos: () => requestJson('/api/barberos'),
  getTestimonios: () => requestJson('/api/testimonios'),
  getDisponibilidad: ({ fecha, servicioId, barberoId }) => {
    const params = new URLSearchParams({
      fecha,
      servicio_id: String(servicioId),
    });
    if (barberoId) {
      params.set('barbero_id', String(barberoId));
    }
    return requestJson(`/api/disponibilidad?${params.toString()}`);
  },
  crearCita: (body) =>
    requestJson('/api/citas', {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  adminLogin: (body) =>
    requestJson('/api/admin/login', {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  adminRequest: (path, token, options = {}) => {
    const { headers: customHeaders = {}, ...restOptions } = options;
    return requestJson(path, {
      ...restOptions,
      headers: {
        Authorization: `Bearer ${token}`,
        ...customHeaders,
      },
    });
  },
  adminUploadImage: async (file, token) => {
    const dataUrl = await fileToDataUrl(file);
    return api.adminRequest('/api/admin/upload', token, {
      method: 'POST',
      body: JSON.stringify({
        filename: file.name || 'imagen.jpg',
        dataUrl,
      }),
    });
  },
};
