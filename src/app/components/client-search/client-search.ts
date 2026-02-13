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
  successMessage = signal('');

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

    // Vérifier si le client existe déjà
    const clientExists = this.clients().some(client => 
      client && client.email && client.email.toLowerCase() === email.toLowerCase()
    );
    
    if (clientExists) {
      this.errorMessage.set('Désolé, ce client existe déjà');
      return;
    }

    const newClient: Client = { email };
    this.isLoading.set(true);
    this.errorMessage.set('');
    this.successMessage.set('');

    this.clientService.createClient(newClient).subscribe({
      next: (createdClient) => {
        console.log('Réponse du serveur:', createdClient);
        // ✅ Si le serveur retourne le client créé
        if (createdClient && createdClient.email) {
          this.clients.update(clients => [...clients, createdClient]);
          this.newClientEmail.set('');
          this.showCreateForm.set(false);
          this.isLoading.set(false);
          this.successMessage.set('Client créé avec succès ! ✓');
          setTimeout(() => this.successMessage.set(''), 5000);
          this.clientSelected.emit(createdClient);
        } else {
          // ✅ Si le serveur retourne null/undefined, recharger la liste des clients
          console.warn('Le serveur n\'a pas retourné le client créé, rechargement de la liste...');
          this.newClientEmail.set('');
          this.showCreateForm.set(false);
          this.loadClients();
          this.successMessage.set('Client créé avec succès ! ✓');
          setTimeout(() => this.successMessage.set(''), 5000);
        }
      },
      error: (error) => {
        console.error('Erreur lors de la création du client:', error);
        if (error.status === 0) {
          this.errorMessage.set('Erreur de connexion au serveur. Vérifiez que le backend est en cours d\'exécution sur http://localhost:8080');
        } else if (error.error?.message) {
          this.errorMessage.set(`Erreur serveur: ${error.error.message}`);
        } else {
          this.errorMessage.set(`Erreur HTTP ${error.status}: ${error.statusText}`);
        }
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