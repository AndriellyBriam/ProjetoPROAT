import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PermicoesPage } from './permicoes.page';

describe('PermicoesPage', () => {
  let component: PermicoesPage;
  let fixture: ComponentFixture<PermicoesPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(PermicoesPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
