import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, interval } from 'rxjs';
import { Sentiment } from '../models/sentiment';

@Injectable({
  providedIn: 'root'
})
export class SentimentService {
  private apiUrl = 'http://localhost:8080/api/v1/sentiments';

  constructor(private http: HttpClient) { }

  // Get all sentiments
  getAllSentiments(): Observable<Sentiment[]> {
    return this.http.get<Sentiment[]>(this.apiUrl);
  }

  // Get sentiment by ID
  getSentimentById(id: number): Observable<Sentiment> {
    return this.http.get<Sentiment>(`${this.apiUrl}/${id}`);
  }

  // Create new sentiment
  createSentiment(sentiment: Sentiment): Observable<Sentiment> {
    return this.http.post<Sentiment>(this.apiUrl, sentiment);
  }

  // Update sentiment
  updateSentiment(id: number, sentiment: Sentiment): Observable<Sentiment> {
    return this.http.put<Sentiment>(`${this.apiUrl}/${id}`, sentiment);
  }

  // Delete sentiment
  deleteSentiment(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  // Search sentiments by text
  searchSentiments(query: string): Observable<Sentiment[]> {
    return this.http.get<Sentiment[]>(`${this.apiUrl}/search`, {
      params: { query }
    });
  }

  // Get sentiments by client ID
  getSentimentsByClientId(clientId: number): Observable<Sentiment[]> {
    return this.http.get<Sentiment[]>(`${this.apiUrl}/client/${clientId}`);
  }

  // Poll all sentiments with interval (in milliseconds)
  pollAllSentiments(intervalMs: number = 5000): Observable<Sentiment[]> {
    return new Observable(observer => {
      // Initial fetch
      this.getAllSentiments().subscribe({
        next: (data) => observer.next(data),
        error: (error) => observer.error(error)
      });

      // Set up polling
      const subscription = interval(intervalMs).subscribe(() => {
        this.getAllSentiments().subscribe({
          next: (data) => observer.next(data),
          error: (error) => observer.error(error)
        });
      });

      return () => subscription.unsubscribe();
    });
  }

  // Poll sentiments by client ID with interval (in milliseconds)
  pollSentimentsByClientId(clientId: number, intervalMs: number = 5000): Observable<Sentiment[]> {
    return new Observable(observer => {
      // Initial fetch
      this.getSentimentsByClientId(clientId).subscribe({
        next: (data) => observer.next(data),
        error: (error) => observer.error(error)
      });

      // Set up polling
      const subscription = interval(intervalMs).subscribe(() => {
        this.getSentimentsByClientId(clientId).subscribe({
          next: (data) => observer.next(data),
          error: (error) => observer.error(error)
        });
      });

      return () => subscription.unsubscribe();
    });
  }
}
