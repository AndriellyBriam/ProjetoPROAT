import { ComponentFixture, TestBed } from '@angular/core/testing';
import { VisualizarFloresPage } from './visualizar-flores.page';

describe('VisualizarFloresPage', () => {
  let component: VisualizarFloresPage;
  let fixture: ComponentFixture<VisualizarFloresPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(VisualizarFloresPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
