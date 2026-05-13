import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { forkJoin } from 'rxjs';
import { take } from 'rxjs/operators';
import { PortfolioService } from '../portfolio/services/portfolio-service';
import { Client } from '../../shared/models/client';
import { Portfolio } from '../../shared/models/portfolio';
import { Holding } from '../../shared/models/holding';
import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.html',
})
export class DashboardComponent implements OnInit {

  private portfolioService = inject(PortfolioService);
  auth = inject(AuthService);

  clients: Client[] = [];
  portfolios: Portfolio[] = [];

  totalClients = 0;
  totalPositions = 0;
  totalValue = 0;

  topHoldings: Holding[] = [];

  ngOnInit(): void {
    forkJoin({
      clients: this.portfolioService.getClients(),
      portfolios: this.portfolioService.getPortfolios().pipe(take(1)),
    }).subscribe(({ clients, portfolios }) => {

      if (this.auth.isClient()) {
        const userId = this.auth.currentUserId();
        this.clients = clients.filter(c => c.id === userId);
        this.portfolios = portfolios.filter(p => p.clientId === userId);
      } else {
        const managed = this.auth.managedClientIds();
        this.clients = managed ? clients.filter(c => managed.includes(c.id))          : clients;
        this.portfolios = managed ? portfolios.filter(p => managed.includes(p.clientId)) : portfolios;
      }

      this.totalClients = this.clients.length;

      this.totalPositions = this.portfolios.reduce(
        (sum, p) => sum + p.holdings.length, 0
      );

      this.totalValue = this.portfolios.reduce(
        (sum, p) =>
          sum +
          p.holdings.reduce(
            (inner, h) => inner + h.quantity * h.avgPrice,
            0
          ),
        0
      );

      const allHoldings = this.portfolios.flatMap(p => p.holdings);

      this.topHoldings = allHoldings
        .sort((a, b) => (b.quantity * b.avgPrice) - (a.quantity * a.avgPrice))
        .slice(0, 5);
    });
  }
}