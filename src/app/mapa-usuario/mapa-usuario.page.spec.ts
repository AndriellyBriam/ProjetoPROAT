import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MapaUsuarioPage } from './mapa-usuario.page';

describe('MapaUsuarioPage', () => {
  let component: MapaUsuarioPage;
  let fixture: ComponentFixture<MapaUsuarioPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(MapaUsuarioPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
