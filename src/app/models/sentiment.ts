import { Client } from './client';

export interface Sentiment {
    id?: number;
    texte: string;
    type: string;
    clientId: number;
    client?: Client;
}
