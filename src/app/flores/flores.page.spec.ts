import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FloresPage } from './flores.page';

describe('FloresPage', () => {
  let component: FloresPage;
  let fixture: ComponentFixture<FloresPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(FloresPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
