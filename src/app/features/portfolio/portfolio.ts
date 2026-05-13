import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PortfolioService } from './services/portfolio-service';
import { AuthService } from '../../core/auth/auth.service';
import { Client } from '../../shared/models/client';
import { Portfolio } from '../../shared/models/portfolio';
import { TradeComponent } from '../trade/trade';

@Component({
  selector: 'app-portfolio',
  standalone: true,
  imports: [CommonModule, TradeComponent],
  templateUrl: './portfolio.html',
})
export class PortfolioComponent implements OnInit {

  private portfolioService = inject(PortfolioService);
  auth = inject(AuthService);

  clients: Client[] = [];
  portfolios: Portfolio[] = [];

  selectedClientId: number = 0;

  ngOnInit(): void {
    this.portfolioService.getClients().subscribe(data => {
      if (this.auth.isClient()) {
        this.clients = data.filter(c => c.id === this.auth.currentUserId());
      } else {
        const managed = this.auth.managedClientIds();
        this.clients = managed ? data.filter(c => managed.includes(c.id)) : data;
      }

      if (this.clients.length > 0) {
        this.selectedClientId = this.clients[0].id;
      }
    });

    this.portfolioService.getPortfolios().subscribe(data => {
      this.portfolios = data;
    });
  }

  selectClient(clientId: number) {
    this.selectedClientId = clientId;
  }
}