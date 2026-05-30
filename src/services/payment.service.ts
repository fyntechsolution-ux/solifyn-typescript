import { PaymentProvider } from './provider';

export class PaymentService {
  constructor(public readonly provider: PaymentProvider) {}

  async createCheckoutSession(input: any): Promise<any> {
    return this.provider.createCheckoutSession(input);
  }
}
