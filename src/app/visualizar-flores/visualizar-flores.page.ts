import { Component, OnInit, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core'; // Adicione CUSTOM_ELEMENTS_SCHEMA
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular'; 

@Component({
  selector: 'app-visualizar-flores',
  templateUrl: './visualizar-flores.page.html',
  styleUrls: ['./visualizar-flores.page.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, IonicModule],
  schemas: [CUSTOM_ELEMENTS_SCHEMA] // Adicione esta linha aqui
})
export class VisualizarFloresPage implements OnInit {
  constructor() { }
  ngOnInit() { }
}