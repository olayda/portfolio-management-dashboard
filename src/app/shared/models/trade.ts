export interface Trade {
  clientId: number;
  symbol: string;
  type: TradeType;
  quantity: number;
}

export enum TradeType {
  Buy = 'Buy',
  Sell = 'Sell'
}

