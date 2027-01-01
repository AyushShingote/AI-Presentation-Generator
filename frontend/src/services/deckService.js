import axios from 'axios';
import { clearAuth, getAuth } from './authStorage';

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 90000,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  const token = getAuth()?.token;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

apiClient.interceptors.response.use(undefined, (error) => {
  const isAuthCall = error.config?.url?.startsWith('/api/auth/');
  if (error.response?.status === 401 && !isAuthCall) {
    clearAuth();
    window.location.assign('/login');
  }
  return Promise.reject(error);
});

export async function authenticate(mode, values) {
  try {
    const response = await apiClient.post(`/api/auth/${mode}`, values);
    return response.data;
  } catch (error) {
    throw new Error(
      await extractApiErrorMessage(error, 'Something went wrong. Please try again.')
    );
  }
}

/**
 * Extracts a human-readable error message from an Axios error,
 * including Blob responses returned by file export endpoints.
 */
export async function extractApiErrorMessage(error, fallbackMessage) {
  if (!error) return fallbackMessage;

  if (error.response) {
    const { data, status } = error.response;

    if (data instanceof Blob) {
      try {
        const text = await data.text();
        if (text) {
          try {
            const parsed = JSON.parse(text);
            return (
              parsed.message ||
              parsed.error ||
              parsed.detail ||
              fallbackMessage
            );
          } catch {
            return text;
          }
        }
      } catch {
        // Fall through to status-based fallback
      }
    }

    if (typeof data === 'string' && data.trim()) {
      return data;
    }

    if (data && typeof data === 'object') {
      if (typeof data.message === 'string' && data.message.trim()) {
        return data.message;
      }
      if (typeof data.error === 'string' && data.error.trim()) {
        return data.error;
      }
      if (typeof data.detail === 'string' && data.detail.trim()) {
        return data.detail;
      }
    }

    if (status === 404) {
      return 'The requested presentation could not be found.';
    }
    if (status >= 500) {
      return 'A server error occurred while processing your request.';
    }
  }

  if (error.code === 'ECONNABORTED') {
    return 'The request timed out while waiting for the server. Please try again.';
  }

  if (error.request) {
    return 'Unable to reach the backend server. Please verify the server is running and try again.';
  }

  return error.message || fallbackMessage;
}

/**
 * Normalizes a slide object returned by the backend so the UI works
 * consistently while preserving original backend field naming for updates.
 */
function normalizeSlide(rawSlide, index) {
  const bulletsKey = Array.isArray(rawSlide?.bullets)
    ? 'bullets'
    : 'bulletPoints';
  const notesKey =
    rawSlide?.notes !== undefined && rawSlide?.speakerNotes === undefined
      ? 'notes'
      : 'speakerNotes';

  const rawBullets = rawSlide?.[bulletsKey];
  const bulletPoints = Array.isArray(rawBullets)
    ? rawBullets.map((item) => (item == null ? '' : String(item)))
    : [];

  return {
    id: rawSlide?.id ?? rawSlide?.slideId ?? index + 1,
    slideNumber: rawSlide?.slideNumber ?? rawSlide?.order ?? index + 1,
    title: rawSlide?.title ?? '',
    bulletPoints,
    speakerNotes: rawSlide?.[notesKey] ?? '',
    _fieldMap: { bulletsKey, notesKey },
  };
}

/**
 * Normalizes a presentation deck object returned by the backend.
 */
function normalizeDeck(rawDeck) {
  const rawSlides = Array.isArray(rawDeck?.slides) ? rawDeck.slides : [];
  return {
    id: rawDeck?.id ?? rawDeck?.deckId,
    title: rawDeck?.title ?? rawDeck?.topic ?? 'Untitled Presentation',
    topic: rawDeck?.topic ?? rawDeck?.title ?? '',
    audience: rawDeck?.audience ?? '',
    tone: rawDeck?.tone ?? '',
    language: rawDeck?.language ?? 'English',
    templateId: rawDeck?.templateId ?? null,
    slides: rawSlides.map(normalizeSlide),
  };
}

/**
 * Generates a new presentation deck from the prompt form inputs.
 * POST /api/decks/generate
 */
export async function generateDeck(formValues) {
  const payload = {
    topic: formValues.topic.trim(),
    description: formValues.description?.trim() || '',
    audience: formValues.audience?.trim() || '',
    tone: formValues.tone || 'Professional',
    language: formValues.language || 'English',
    slideCount: Number(formValues.slideCount),
    templateId: formValues.templateId || null,
  };

  try {
    const response = await apiClient.post('/api/decks/generate', payload);
    return normalizeDeck(response.data);
  } catch (error) {
    const message = await extractApiErrorMessage(
      error,
      'Failed to generate presentation. Please try again.'
    );
    throw new Error(message);
  }
}

/**
 * Retrieves an existing presentation deck by ID.
 * GET /api/decks/{id}
 */
export async function getDeck(deckId) {
  try {
    const response = await apiClient.get(`/api/decks/${deckId}`);
    if (!response.data || typeof response.data !== 'object') {
      throw new Error('Invalid presentation data received from the server.');
    }
    const normalized = normalizeDeck(response.data);
    if (normalized.id === undefined || normalized.id === null) {
      throw new Error('Presentation data is missing a valid presentation ID.');
    }
    return normalized;
  } catch (error) {
    const message = await extractApiErrorMessage(
      error,
      'Failed to load presentation details.'
    );
    throw new Error(message);
  }
}

/**
 * Updates a single slide within a presentation deck.
 * PUT /api/decks/{id}/slides/{slideId}
 */
export async function updateSlide(deckId, slideId, slideData) {
  const bulletsKey = slideData?._fieldMap?.bulletsKey || 'bulletPoints';
  const notesKey = slideData?._fieldMap?.notesKey || 'speakerNotes';

  const payload = {
    title: slideData.title,
    [bulletsKey]: slideData.bulletPoints,
    [notesKey]: slideData.speakerNotes,
  };

  try {
    const response = await apiClient.put(
      `/api/decks/${deckId}/slides/${slideId}`,
      payload
    );
    if (response.data && typeof response.data === 'object') {
      return normalizeSlide(response.data, (slideData.slideNumber || 1) - 1);
    }
    return {
      ...slideData,
    };
  } catch (error) {
    const message = await extractApiErrorMessage(
      error,
      'Failed to save slide changes.'
    );
    throw new Error(message);
  }
}

/**
 * Parses a filename from the Content-Disposition response header if present.
 */
function parseFilenameFromHeader(contentDisposition, fallbackTitle) {
  if (contentDisposition) {
    const utf8Match = contentDisposition.match(/filename\*=UTF-8''([^;\n]+)/i);
    if (utf8Match?.[1]) {
      return decodeURIComponent(utf8Match[1]);
    }

    const asciiMatch = contentDisposition.match(/filename="?([^";\n]+)"?/i);
    if (asciiMatch?.[1]) {
      return asciiMatch[1];
    }
  }

  const safeTitle = (fallbackTitle || 'presentation')
    .trim()
    .replace(/[<>:"/\\|?*]+/g, '')
    .replace(/\s+/g, '-')
    .toLowerCase();

  return `${safeTitle || 'presentation'}.pptx`;
}

/**
 * Downloads the generated PowerPoint (.pptx) file for a deck.
 * GET /api/decks/{id}/export
 */
export async function exportDeck(deckId, presentationTitle) {
  try {
    const response = await apiClient.get(`/api/decks/${deckId}/export`, {
      responseType: 'blob',
    });

    const contentType = (
      response.headers?.['content-type'] ||
      response.data?.type ||
      ''
    ).toLowerCase();

    if (
      contentType.includes('application/json') ||
      contentType.includes('text/html') ||
      contentType.includes('text/plain')
    ) {
      const errorText =
        response.data instanceof Blob ? await response.data.text() : '';
      let parsedMessage = '';
      if (errorText) {
        try {
          const parsed = JSON.parse(errorText);
          parsedMessage = parsed.message || parsed.error || parsed.detail || '';
        } catch {
          parsedMessage = '';
        }
      }
      throw new Error(
        parsedMessage || 'The server did not return a valid PowerPoint file.'
      );
    }

    if (!(response.data instanceof Blob) || response.data.size === 0) {
      throw new Error('The server returned an empty PowerPoint file.');
    }

    const contentDisposition = response.headers?.['content-disposition'];
    const filename = parseFilenameFromHeader(
      contentDisposition,
      presentationTitle
    );

    const blob = new Blob([response.data], {
      type:
        response.headers?.['content-type'] ||
        'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    });

    return { blob, filename };
  } catch (error) {
    const message = await extractApiErrorMessage(
      error,
      'Failed to download the PowerPoint presentation.'
    );
    throw new Error(message);
  }
}
