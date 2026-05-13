import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { Client } from '../../../shared/models/client';
import { Portfolio } from '../../../shared/models/portfolio';
import { Trade, TradeType } from '../../../shared/models/trade';

@Injectable({
  providedIn: 'root'
})
export class PortfolioService {

  private portfoliosSubject = new BehaviorSubject<Portfolio[]>([]);
  portfolios$ = this.portfoliosSubject.asObservable();

  constructor() {
    this.loadPortfolios();
  }

  getClients(): Observable<Client[]> {
    return of([
      { id: 1, name: 'Alice Johnson' },
      { id: 2, name: 'Bob Smith' },
      { id: 3, name: 'Emma Davis' }
    ]);
  }

  getPortfoliosFromApi(): Observable<Portfolio[]> {
    return of([
      {
        clientId: 1,
        holdings: [
          { symbol: 'AAPL', quantity: 10, avgPrice: 150 },
          { symbol: 'TSLA', quantity: 5, avgPrice: 700 }
        ]
      },
      {
        clientId: 2,
        holdings: [
          { symbol: 'MSFT', quantity: 20, avgPrice: 250 }
        ]
      },
      {
        clientId: 3,
        holdings: [
          { symbol: 'NVDA', quantity: 15, avgPrice: 90 }
        ]
      }
    ]);
  }

  loadPortfolios(): void {
    this.getPortfoliosFromApi().subscribe(data => {
      this.portfoliosSubject.next(data);
    });
  }

  getPortfolios(): Observable<Portfolio[]> {
    return this.portfolios$;
  }

  executeTrade(trade: Trade): void {
    const portfolios = this.portfoliosSubject.getValue();

    const portfolio = portfolios.find(p => p.clientId === trade.clientId);
    if (!portfolio) return;

    const holding = portfolio.holdings.find(
      h => h.symbol.toUpperCase() === trade.symbol.toUpperCase()
    );

    if (trade.type === TradeType.Buy) {
      if (holding) {
        holding.quantity += trade.quantity;
      }
    }

    if (trade.type === TradeType.Sell) {
      if (!holding || holding.quantity < trade.quantity) {
        throw new Error('Not enough shares');
      }
      holding.quantity -= trade.quantity;
    }

    this.portfoliosSubject.next([...portfolios]);
  }
}