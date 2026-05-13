import { Holding } from './holding';

export interface Portfolio {
  clientId: number;
  holdings: Holding[];
}