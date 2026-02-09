import { Component, signal, OnInit, input, SimpleChanges, OnChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SentimentService } from '../../services/sentiment';
import { Sentiment } from '../../models/sentiment';
import { Client } from '../../models/client';

@Component({
  selector: 'app-sentiment-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './sentiment-list.html',
  styleUrls: ['./sentiment-list.css']
})
export class SentimentListComponent implements OnInit, OnChanges {
  selectedClient = input<Client | null>(null);

  sentiments = signal<Sentiment[]>([]);
  isLoading = signal(false);
  errorMessage = signal('');
  successMessage = signal('');

  constructor(private sentimentService: SentimentService) {}

  ngOnInit() {
    this.loadSentiments();
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['selectedClient']) {
      this.loadSentiments();
    }
  }

  loadSentiments() {
    const client = this.selectedClient();
    
    this.isLoading.set(true);
    
    if (!client || !client.id) {
      // Load all sentiments if no client is selected
      this.sentimentService.getAllSentiments().subscribe({
        next: (data) => {
          this.sentiments.set(data);
          this.isLoading.set(false);
        },
        error: (error) => {
          console.error('Error loading sentiments:', error);
          this.sentiments.set([]);
          this.isLoading.set(false);
        }
      });
    } else {
      // Load sentiments for specific client
      this.sentimentService.getSentimentsByClientId(client.id).subscribe({
        next: (data) => {
          this.sentiments.set(data);
          this.isLoading.set(false);
        },
        error: (error) => {
          console.error('Error loading sentiments:', error);
          this.sentiments.set([]);
          this.isLoading.set(false);
        }
      });
    }
  }

  deleteSentiment(id: number | undefined) {
    if (!id) return;

    if (!confirm('Are you sure you want to delete this review?')) {
      return;
    }

    this.isLoading.set(true);
    this.sentimentService.deleteSentiment(id).subscribe({
      next: () => {
        this.sentiments.update(sentiments =>
          sentiments.filter(s => s.id !== id)
        );
        this.successMessage.set('Review deleted successfully ✓');
        this.isLoading.set(false);
        setTimeout(() => this.successMessage.set(''), 3000);
      },
      error: (error) => {
        console.error('Error deleting sentiment:', error);
        this.errorMessage.set('Failed to delete review');
        this.isLoading.set(false);
      }
    });
  }

  getSatisfactionIcon(type: string): string {
    return type === 'POSITIF' ? '😊' : '😞';
  }

  getSatisfactionLabel(type: string): string {
    return type === 'POSITIF' ? 'POSITIF' : 'NEGATIF';
  }

  getPositiveCount(): number {
    return this.sentiments().filter(s => s.type === 'POSITIF').length;
  }

  getNegativeCount(): number {
    return this.sentiments().filter(s => s.type === 'NEGATIF').length;
  }
}
