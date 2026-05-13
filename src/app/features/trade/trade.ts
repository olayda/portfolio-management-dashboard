import { Component, Input, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { take } from 'rxjs/operators';
import { PortfolioService } from '../portfolio/services/portfolio-service';
import { AuthService } from '../../core/auth/auth.service';
import { Client } from '../../shared/models/client';
import { Holding } from '../../shared/models/holding';
import { TradeType } from '../../shared/models/trade';

@Component({
  selector: 'app-trade',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './trade.html',
})
export class TradeComponent implements OnInit {


  @Input() set clientId(value: number) {
    if (value != null) {
      this.tradeClientId = value;
      this.onClientChange();
    }
  }

  clients: Client[] = [];
  portfolios: any[] = [];

  tradeClientId: number = 0;
  tradeSymbol: string = '';
  tradeQuantity: number = 0;
  tradeType: TradeType = TradeType.Buy;
  selectedClientHoldings: Holding[] = [];

  message: string = '';
  showErrorMsg: boolean = false;
  errorMessage: string = '';

  TradeType = TradeType;

  private portfolioService = inject(PortfolioService);
  private auth = inject(AuthService);

  ngOnInit(): void {
    forkJoin({
      clients: this.portfolioService.getClients(),
      portfolios: this.portfolioService.getPortfolios().pipe(take(1)),
    }).subscribe(({ clients, portfolios }) => {
      const managed = this.auth.managedClientIds();
      this.clients = managed ? clients?.filter(c => managed.includes(c.id)) : clients;
      this.portfolios = managed ? portfolios?.filter(p => managed.includes(p.clientId)) : portfolios;

      if (this.clientId) {
        this.tradeClientId = this.clientId;
      } else if (clients.length > 0) {
        this.tradeClientId = this.clients[0].id;
      }

      this.onClientChange();
    });
  }

  clearMessage() {
    this.message = '';
    this.showErrorMsg = false;
    this.errorMessage = '';
  }

  onClientChange() {
    this.clearMessage();

    const portfolio = this.portfolios.find(
      p => p.clientId === this.tradeClientId
    );

    this.selectedClientHoldings = portfolio?.holdings || [];
    this.tradeSymbol = '';
  }

  submitTrade() {
    if (!this.isValidTrade()) { //button is disabled unlikely scenario
      this.errorMessage = 'Invalid trade';
      this.showErrorMsg = true;
      return;
    }

    try {
      this.portfolioService.executeTrade({
        clientId: this.tradeClientId,
        symbol: this.tradeSymbol,
        quantity: this.tradeQuantity,
        type: this.tradeType
      });

      this.message = 'Trade executed successfully';
      this.tradeQuantity = 0;
    } catch (err: any) {
      this.message = err.message;
    }
  }

  isValidTrade(): boolean {
    this.showErrorMsg = false;
    if (!this.tradeSymbol) return false;
    if (!this.tradeQuantity || this.tradeQuantity <= 0) return false;

    if (this.tradeType === TradeType.Sell) {
      const holding = this.selectedClientHoldings.find(
        h => h.symbol === this.tradeSymbol
      );

      if (!holding || holding.quantity < this.tradeQuantity) {
        this.errorMessage = 'Not enough holdings to sell';
        this.showErrorMsg = true;
        return false;
      }
    }
    return true;
  }
}