import { Component, OnDestroy } from '@angular/core'; 
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { Geolocation } from '@capacitor/geolocation';
import * as L from 'leaflet';
import 'leaflet-routing-machine';

@Component({
  selector: 'app-mapa-usuario',
  templateUrl: './mapa-usuario.page.html',
  styleUrls: ['./mapa-usuario.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule, HttpClientModule]
})
export class MapaUsuarioPage implements OnDestroy {
  map: L.Map | undefined;
  
  floriculturas: any[] = [];
  listaFloriculturas: any[] = []; 
  isRotaAtiva: boolean = false;
  minhaPosicao: any;
  floriculturaSelecionada: any = null;

  // Variáveis para distância e frete
  distanciaKm: number = 0;
  valorFrete: number = 0;
  taxaBaseFrete: number = 5.00; // Valor fixo base do frete (ex: R$ 5,00)
  valorPorKm: number = 2.50;    // Valor cobrado por km rodado (ex: R$ 2,50/km)

  private rotaAtual: any;
  private apiUrl = 'http://localhost:3000/api';

  constructor(private http: HttpClient) {}

  async ionViewDidEnter() {
    if (!this.map) await this.iniciarMapa();
  }

  ngOnDestroy() {
    if (this.map) {
      this.map.remove();
      this.map = undefined;
    }
  }

  async iniciarMapa() {
    try {
      const coords = await Geolocation.getCurrentPosition();
      this.minhaPosicao = coords.coords;

      this.map = L.map('map').setView([this.minhaPosicao.latitude, this.minhaPosicao.longitude], 15);
      
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap'
      }).addTo(this.map);

      this.carregarFloriculturas();
    } catch (e) {
      console.error("Erro ao obter GPS:", e);
    }
  }

  carregarFloriculturas() {
    this.http.get<any>(`${this.apiUrl}/localizacoes`).subscribe(res => {
      if (res.sucesso && res.dados) {
        this.listaFloriculturas = res.dados;
        this.listaFloriculturas.forEach(f => {
          L.marker([f.latitude, f.longitude])
            .addTo(this.map!)
            .bindPopup(`<b>${f.nome}</b>`);
        });
      }
    });
  }

  selecionarFloricultura(event: any) {
    const f = event.detail.value;
    if (f && this.minhaPosicao) {
      this.floriculturaSelecionada = f;
      this.traçarRota(this.minhaPosicao.latitude, this.minhaPosicao.longitude, f.latitude, f.longitude);
    }
  }

  async recarregarLocalizacao() {
    const coords = await Geolocation.getCurrentPosition();
    this.minhaPosicao = coords.coords;
    this.map?.setView([this.minhaPosicao.latitude, this.minhaPosicao.longitude], 15);
  }

  cancelarRota() {
    if (this.rotaAtual && this.map) {
      this.map.removeControl(this.rotaAtual);
      this.rotaAtual = null;
    }
    this.isRotaAtiva = false;
    this.floriculturaSelecionada = null;
    this.distanciaKm = 0;
    this.valorFrete = 0;
  }

  traçarRota(latStart: number, lngStart: number, latEnd: number, lngEnd: number) {
    if (!this.map) return;
    
    this.cancelarRota();

    // 1. Calcula a distância em linha reta caso queira exibir imediatamente
    this.distanciaKm = this.calcularDistanciaHaversine(latStart, lngStart, latEnd, lngEnd);
    this.valorFrete = this.calcularValorFrete(this.distanciaKm);

    // 2. Traça a rota real no mapa
    const control = (L as any).Routing.control({
      waypoints: [L.latLng(latStart, lngStart), L.latLng(latEnd, lngEnd)],
      routeWhileDragging: false,
      showAlternatives: false,
      addWaypoints: false,
      lineOptions: { styles: [{ color: '#4285f4', weight: 6, opacity: 0.8 }] },
      createMarker: () => null
    }).addTo(this.map);

    // Captura a distância exata da rota calculada pelo Leaflet Routing Machine
    control.on('routesfound', (e: any) => {
      const routes = e.routes;
      if (routes && routes.length > 0) {
        const distanciaMetros = routes[0].summary.totalDistance;
        this.distanciaKm = Number((distanciaMetros / 1000).toFixed(2));
        this.valorFrete = this.calcularValorFrete(this.distanciaKm);
      }
    });

    this.rotaAtual = control;
    this.map.fitBounds([[latStart, lngStart], [latEnd, lngEnd]], { padding: [50, 50] });
    this.isRotaAtiva = true;
  }

  // Fórmula de Haversine para cálculo de distância entre duas coordenadas
  calcularDistanciaHaversine(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371; // Raio da Terra em km
    const dLat = this.deg2rad(lat2 - lat1);
    const dLon = this.deg2rad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.deg2rad(lat1)) * Math.cos(this.deg2rad(lat2)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distancia = R * c;
    return Number(distancia.toFixed(2));
  }

  deg2rad(deg: number): number {
    return deg * (Math.PI / 180);
  }

  // Função para calcular o valor do frete
  calcularValorFrete(distanciaKm: number): number {
    const total = this.taxaBaseFrete + (distanciaKm * this.valorPorKm);
    return Number(total.toFixed(2));
  }
}