import { Component, signal, OnInit, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ClientService } from '../../services/client';
import { Client } from '../../models/client';

@Component({
  selector: 'app-client-search',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './client-search.html',
  styleUrls: ['./client-search.css']
})
export class ClientSearchComponent implements OnInit {
  clientSelected = output<Client>();
  
  clients = signal<Client[]>([]);
  filteredClients = signal<Client[]>([]);
  searchQuery = signal('');
  newClientEmail = signal('');
  showCreateForm = signal(false);
  isLoading = signal(false);
  errorMessage = signal('');

  constructor(private clientService: ClientService) {}

  ngOnInit() {
    this.loadClients();
  }

  showAllClients() {
    this.searchQuery.set('');
    this.filteredClients.set(this.clients());
  }

  loadClients() {
    this.isLoading.set(true);
    this.clientService.getAllClients().subscribe({
      next: (data) => {
        // ✅ CORRECTION 1 : Filtre les valeurs null/undefined
        const validClients = (data || []).filter(client => 
          client !== null && 
          client !== undefined && 
          client.email !== null && 
          client.email !== undefined
        );
        
        this.clients.set(validClients);
        this.filteredClients.set([]);
        this.isLoading.set(false);
      },
      error: (error) => {
        console.error('Error loading clients:', error);
        this.errorMessage.set('Failed to load clients');
        this.isLoading.set(false);
      }
    });
  }

  onSearchChange() {
    const query = this.searchQuery().toLowerCase();
    if (query.trim() === '') {
      this.filteredClients.set([]);
      return;
    }

    // ✅ CORRECTION 2 : Filtre aussi ici pour être sûr
    this.filteredClients.set(
      this.clients().filter(client =>
        client && 
        client.email && 
        client.email.toLowerCase().includes(query)
      )
    );
  }

  selectClient(client: Client) {
    // ✅ CORRECTION 3 : Vérifie que le client est valide
    if (!client || !client.email) {
      console.warn('Tentative de sélection d\'un client invalide:', client);
      return;
    }
    
    this.clientSelected.emit(client);
    this.searchQuery.set('');
    this.showCreateForm.set(false);
  }

  toggleCreateForm() {
    this.showCreateForm.update(val => !val);
    this.errorMessage.set('');
  }

  createNewClient() {
    const email = this.newClientEmail().trim();
    if (!email || !this.isValidEmail(email)) {
      this.errorMessage.set('Please enter a valid email address');
      return;
    }

    const newClient: Client = { email };
    this.isLoading.set(true);

    this.clientService.createClient(newClient).subscribe({
      next: (createdClient) => {
        // ✅ CORRECTION 4 : Vérifie le client créé avant de l'ajouter
        if (createdClient && createdClient.email) {
          this.clients.update(clients => [...clients, createdClient]);
          this.filteredClients.set([createdClient]);
          this.newClientEmail.set('');
          this.showCreateForm.set(false);
          this.errorMessage.set('');
          this.isLoading.set(false);
          this.clientSelected.emit(createdClient);
        } else {
          console.error('Client créé invalide:', createdClient);
          this.errorMessage.set('Invalid client data received');
          this.isLoading.set(false);
        }
      },
      error: (error) => {
        console.error('Error creating client:', error);
        this.errorMessage.set('Failed to create client');
        this.isLoading.set(false);
      }
    });
  }

  trackById(index: number, client: Client) {
    return client?.id ?? index;
  }

  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }
}