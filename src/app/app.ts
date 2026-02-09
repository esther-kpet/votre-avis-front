import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ClientSearchComponent } from './components/client-search/client-search';
import { SentimentFormComponent } from './components/sentiment-form/sentiment-form';
import { SentimentListComponent } from './components/sentiment-list/sentiment-list';
import { Client } from './models/client';
import { Sentiment } from './models/sentiment';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, ClientSearchComponent, SentimentFormComponent, SentimentListComponent],
  templateUrl: './app.html',
  styleUrls: ['./app.css']
})
export class App {
  selectedClient = signal<Client | null>(null);
  sentimentRefreshKey = signal(0);

  selectClient(client: Client) {
    this.selectedClient.set(client);
  }

  onSentimentCreated(sentiment: Sentiment) {
    this.sentimentRefreshKey.update(key => key + 1);
  }

  onClientChanged() {
    this.selectedClient.set(null);
  }
}
