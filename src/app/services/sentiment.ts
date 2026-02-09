import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Sentiment } from '../models/sentiment';

@Injectable({
  providedIn: 'root'
})
export class SentimentService {
  private apiUrl = 'http://localhost:8080/api/sentiments';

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
}
