/**
 * Create a lightweight XMLHttpRequest mock class so PapaParse's real
 * `download: true` flow runs without network access during tests.
 *
 * @param {Record<string, { status: number, statusText?: string, body?: string }>} responses
 */
export function createMockXHR(responses) {
  return class MockXMLHttpRequest {
    constructor() {
      this.status = 0;
      this.statusText = '';
      this.responseText = '';
      this.readyState = 0;
      this.onload = null;
      this.onerror = null;
      this.onreadystatechange = null;
      this._url = '';
    }

    open(_method, url) {
      this._url = url;
    }

    overrideMimeType() {}

    send() {
      queueMicrotask(() => {
        const res = responses[this._url];

        if (!res) {
          this.status = 404;
          this.statusText = 'Not Found';
          this.readyState = 4;
          this.onreadystatechange?.();
          this.onerror?.({ type: 'error' });
          return;
        }

        if (res.networkError) {
          this.status = 0;
          this.statusText = '';
          this.readyState = 4;
          this.onreadystatechange?.();
          this.onerror?.({ type: 'error' });
          return;
        }

        this.status = res.status;
        this.statusText = res.statusText ?? (res.status === 200 ? 'OK' : 'Error');
        this.responseText = res.body ?? '';
        this.readyState = 4;
        this.onreadystatechange?.();
        this.onload?.();
      });
    }
  };
}
