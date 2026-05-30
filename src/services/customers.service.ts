import { BaseService } from './base';

export interface CustomerInput {
  email: string;
  name?: string;
  phone?: string;
  metadata?: Record<string, any>;
}

export class CustomersService extends BaseService {
  async create(data: CustomerInput): Promise<any> {
    return this.request<any>('POST', '/customers', data);
  }

  async list(filters?: Record<string, any>): Promise<any> {
    return this.request<any>('GET', '/customers', undefined, filters);
  }

  async get(id: string): Promise<any> {
    return this.request<any>('GET', `/customers/${id}`);
  }

  async update(id: string, data: Partial<CustomerInput>): Promise<any> {
    return this.request<any>('PATCH', `/customers/${id}`, data);
  }

  async generateInvite(id: string): Promise<any> {
    return this.request<any>('POST', `/customers/${id}/share`);
  }

  async getSharedData(token: string): Promise<any> {
    return this.request<any>('GET', `/customers/shared-portal/${token}`);
  }
}
