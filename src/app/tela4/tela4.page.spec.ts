import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Tela4Page } from './tela4.page';

describe('Tela4Page', () => {
  let component: Tela4Page;
  let fixture: ComponentFixture<Tela4Page>;

  beforeEach(() => {
    fixture = TestBed.createComponent(Tela4Page);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
