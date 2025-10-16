export class NotEnoughStockError extends Error {
  constructor() {
    super('Not enough stock available');
    this.name = 'NotEnoughStockError';
  }
}

export class ProductExpiredError extends Error {
  constructor() {
    super('Product is expired');
    this.name = 'ProductExpiredError';
  }
}

export class ProductNotFoundError extends Error {
  constructor() {
    super('Product not found');
    this.name = 'ProductNotFoundError';
  }
}
