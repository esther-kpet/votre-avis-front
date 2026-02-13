import { Component, signal, OnInit, input, SimpleChanges, OnChanges, OnDestroy, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SentimentService } from '../../services/sentiment';
import { SentimentEventService } from '../../services/sentiment-event.service';
import { Sentiment } from '../../models/sentiment';
import { Client } from '../../models/client';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-sentiment-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './sentiment-list.html',
  styleUrls: ['./sentiment-list.css']
})
export class SentimentListComponent implements OnInit, OnChanges, OnDestroy {
  selectedClient = input<Client | null>(null);

  sentiments = signal<Sentiment[]>([]);
  isLoading = signal(false);
  errorMessage = signal('');
  successMessage = signal('');
  private pollingSubscription: Subscription | null = null;
  private sentimentEventSubscription: Subscription | null = null;

  constructor(
    private sentimentService: SentimentService,
    private sentimentEventService: SentimentEventService
  ) {
    // Reload sentiments immediately when a new sentiment is created
    this.sentimentEventSubscription = this.sentimentEventService.sentimentCreated$.subscribe(() => {
      this.loadSentimentsImmediately();
    });
  }

  ngOnInit() {
    this.loadSentiments();
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['selectedClient']) {
      this.loadSentiments();
    }
  }

  loadSentimentsImmediately() {
    // Always load all sentiments, regardless of selected client
    this.sentimentService.getAllSentiments().subscribe({
      next: (data) => {
        this.sentiments.set(data);
      },
      error: (error) => {
        console.error('Error loading sentiments:', error);
      }
    });
  }

  loadSentiments() {
    // Stop previous polling if it exists
    if (this.pollingSubscription) {
      this.pollingSubscription.unsubscribe();
    }
    
    this.isLoading.set(true);
    
    // Always poll all sentiments, regardless of selected client (every 2 seconds)
    this.pollingSubscription = this.sentimentService.pollAllSentiments(2000).subscribe({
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

  ngOnDestroy() {
    // Clean up subscriptions when component is destroyed
    if (this.pollingSubscription) {
      this.pollingSubscription.unsubscribe();
    }
    if (this.sentimentEventSubscription) {
      this.sentimentEventSubscription.unsubscribe();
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
    const normalizedType = type ? type.toUpperCase() : '';
    return normalizedType === 'POSITIF' || normalizedType === 'POSITIVE' ? '😊' : '😞';
  }

  getTotalCount(): number {
    return this.sentiments().length;
  }

  getSatisfactionLabel(type: string): string {
    const normalizedType = type ? type.toUpperCase() : '';
    return normalizedType === 'POSITIF' || normalizedType === 'POSITIVE' ? 'POSITIF' : 'NEGATIF';
  }

  getPositiveCount(): number {
    return this.sentiments().filter(s => {
      const normalizedType = s.type ? s.type.toUpperCase() : '';
      return normalizedType === 'POSITIF' || normalizedType === 'POSITIVE';
    }).length;
  }

  getNegativeCount(): number {
    return this.sentiments().filter(s => {
      const normalizedType = s.type ? s.type.toUpperCase() : '';
      return normalizedType === 'NEGATIF' || normalizedType === 'NEGATIVE';
    }).length;
  }
}