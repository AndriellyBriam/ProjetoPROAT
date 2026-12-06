import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { AuthService } from '../services/auth.service';
import * as L from 'leaflet';
@Component({
  selector: 'app-mapa',
  templateUrl: './mapa.page.html',
  styleUrls: ['./mapa.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule]
})
export class MapaPage implements OnInit {
  map!: L.Map;
  marker!: L.Marker;

  floriculturas: any[] = [];
  floriculturaSelecionadaId: number | null = null;

  nome: string = '';
  latitude: number = 0;
  longitude: number = 0;

  constructor(private authService: AuthService) {}

  ngOnInit() {
    this.carregarFloriculturas();
  }

  ionViewDidEnter() {
    this.inicializarMapa();
  }

  inicializarMapa() {
    this.map = L.map('map').setView([-23.55052, -46.633308], 13);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors'
    }).addTo(this.map);

    this.plotarMarcadoresExistentes();

    this.map.on('click', (e: L.LeafletMouseEvent) => {
      this.atualizarMarcadorCadastro(e.latlng.lat, e.latlng.lng);
    });
  }

  capturarCoordenadasGPS() {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (posicao) => {
          const lat = posicao.coords.latitude;
          const lng = posicao.coords.longitude;

          this.atualizarMarcadorCadastro(lat, lng);
          this.map.setView([lat, lng], 16, { animate: true });
        },
        (erro) => {
          alert('Não foi possível obter a localização por GPS. Verifique se as permissões estão ativas.');
          console.error(erro);
        },
        { enableHighAccuracy: true }
      );
    } else {
      alert('O recurso de GeoLocalização/GPS não é suportado pelo seu navegador.');
    }
  }

  atualizarMarcadorCadastro(lat: number, lng: number) {
    this.latitude = lat;
    this.longitude = lng;

    if (this.marker) {
      this.marker.setLatLng([lat, lng]);
    } else {
      this.marker = L.marker([lat, lng], { draggable: true }).addTo(this.map);
      this.marker.on('dragend', () => {
        const posicao = this.marker.getLatLng();
        this.latitude = posicao.lat;
        this.longitude = posicao.lng;
      });
    }
  }

  carregarFloriculturas() {
    this.authService.getFloriculturas().subscribe({
      next: (resposta: any) => {
        this.floriculturas = resposta.dados || [];
      },
      error: (erro: any) => console.error('Erro ao listar floriculturas no mapa:', erro)
    });
  }

  plotarMarcadoresExistentes() {
    this.authService.getFloriculturas().subscribe({
      next: (resposta: any) => {
        const dados = resposta.dados || [];
        dados.forEach((f: any) => {
          if (f.latitude && f.longitude) {
            L.marker([f.latitude, f.longitude])
              .addTo(this.map)
              .bindPopup(`<b>${f.nome}</b>`);
          }
        });
      },
      error: (erro: any) => console.error('Erro ao plotar marcadores:', erro)
    });
  }

  focarFloricultura() {
    if (!this.floriculturaSelecionadaId) return;
    const local = this.floriculturas.find(f => f.id === this.floriculturaSelecionadaId);
    if (local && local.latitude && local.longitude) {
      this.map.setView([local.latitude, local.longitude], 16, { animate: true });
    }
  }

  salvarFloricultura() {
    if (!this.nome.trim()) {
      alert('Por favor, digite o nome da floricultura.');
      return;
    }

    if (this.latitude === 0 || this.longitude === 0) {
      alert('Erro: Localização ausente! Clique em "Capturar Minha Localização (GPS)" antes de gravar.');
      return;
    }

    const dadosNovaFloricultura = {
      nome: this.nome,
      latitude: this.latitude,
      longitude: this.longitude
    };

    this.authService.cadastrarLocalizacao(dadosNovaFloricultura).subscribe({ 
      next: (res: any) => {
        alert(`Floricultura "${this.nome}" cadastrada com sucesso usando a localização do GPS!`);
        
        this.nome = '';
        this.latitude = 0;
        this.longitude = 0;

        if (this.marker) {
          this.map.removeLayer(this.marker);
        }

        this.carregarFloriculturas();
        this.plotarMarcadoresExistentes();
      },
      error: (erro: any) => {
        alert('Erro ao gravar a localização no banco de dados.');
        console.error(erro);
      }
    });
  }
}