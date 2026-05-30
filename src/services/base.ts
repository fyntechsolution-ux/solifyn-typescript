import { CheckoutError, UnauthorizedError, ValidationError } from '../errors';

export class BaseService {
  protected apiKey: string;
  protected baseURL: string;

  constructor(apiKey: string, baseURL?: string) {
    this.apiKey = apiKey;
    // Default base URL points to local NestJS backend
    this.baseURL = (baseURL || 'http://localhost:8000').replace(/\/$/, '') + '/v1';
  }

  protected async request<T>(
    method: 'GET' | 'POST' | 'PATCH' | 'DELETE',
    path: string,
    body?: any,
    queryParams?: Record<string, any>
  ): Promise<T> {
    let url = `${this.baseURL}${path}`;
    if (queryParams) {
      const filteredParams = Object.entries(queryParams)
        .filter(([_, v]) => v !== undefined && v !== null)
        .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`);
      if (filteredParams.length > 0) {
        url += `?${filteredParams.join('&')}`;
      }
    }

    const headers: Record<string, string> = {
      'Authorization': `Bearer ${this.apiKey}`,
      'Accept': 'application/json',
    };

    if (body !== undefined) {
      headers['Content-Type'] = 'application/json';
    }

    const options: RequestInit = {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    };

    try {
      const response = await fetch(url, options);
      if (!response.ok) {
        let errorData: any = {};
        try {
          errorData = await response.json();
        } catch (_) {}

        const message = errorData?.message || response.statusText || 'Unknown API Error';
        if (response.status === 401) {
          throw new UnauthorizedError(message);
        } else if (response.status === 400) {
          throw new ValidationError(message);
        } else {
          throw new CheckoutError(message, 'API_ERROR', response.status);
        }
      }

      if (response.status === 204) {
        return {} as T;
      }

      return await response.json() as T;
    } catch (error: any) {
      if (error instanceof CheckoutError) {
        throw error;
      }
      throw new CheckoutError(error.message || 'Network Request Failed', 'NETWORK_ERROR', 500);
    }
  }
}
