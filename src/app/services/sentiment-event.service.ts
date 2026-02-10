import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';
import { Sentiment } from '../models/sentiment';

@Injectable({
  providedIn: 'root'
})
export class SentimentEventService {
  private sentimentCreatedSubject = new Subject<Sentiment>();
  
  sentimentCreated$ = this.sentimentCreatedSubject.asObservable();

  emitSentimentCreated(sentiment: Sentiment) {
    this.sentimentCreatedSubject.next(sentiment);
  }
}
