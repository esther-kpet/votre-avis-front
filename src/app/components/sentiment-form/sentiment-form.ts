import { Component, signal, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SentimentService } from '../../services/sentiment';
import { SentimentEventService } from '../../services/sentiment-event.service';
import { Client } from '../../models/client';
import { Sentiment } from '../../models/sentiment';

@Component({
  selector: 'app-sentiment-form',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './sentiment-form.html',
  styleUrls: ['./sentiment-form.css']
})
export class SentimentFormComponent {
  selectedClient = input<Client | null>(null);
  sentimentCreated = output<Sentiment>();
  clientChanged = output<void>();

  sentimentType = signal<'POSITIF' | 'NEGATIF'>('POSITIF');;
  isLoading = signal(false);
  errorMessage = signal('');
  successMessage = signal('');

  constructor(
    private sentimentService: SentimentService,
    private sentimentEventService: SentimentEventService
  ) {}

  submitSentiment() {
    const client = this.selectedClient();
    if (!client || !client.id || !client.email) {
      this.errorMessage.set("Veuillez d'abord sélectionner un client avec un email.");
      return;
    }

    const sentiment: Sentiment = {
      texte: this.sentimentType() === 'POSITIF' ? 'POSITIF' : 'NEGATIF',
      type: this.sentimentType(),
      clientId: client.id,
      client: client
    };

    this.isLoading.set(true);
    this.errorMessage.set('');
    this.successMessage.set('');

    this.sentimentService.createSentiment(sentiment).subscribe({
      next: (created) => {
        this.sentimentCreated.emit(created);        this.sentimentEventService.emitSentimentCreated(created);        this.sentimentType.set('POSITIF');
        this.successMessage.set('Avis ajouté avec succès ! ✓');
        this.isLoading.set(false);
        setTimeout(() => this.successMessage.set(''), 3000);
      },
      error: (error) => {
        console.error('Error creating sentiment:', error);
        if (error && error.status === 0) {
          this.errorMessage.set('Failed to create review: cannot reach backend (status 0).');
        } else {
          const msg = error?.error?.message || error?.message || 'Unknown error';
          this.errorMessage.set(`Failed to create review: ${msg} (status ${error?.status ?? 'N/A'})`);
        }
        this.isLoading.set(false);
      }
    });
  }

  changeClient() {
    this.clientChanged.emit();
  }
}
