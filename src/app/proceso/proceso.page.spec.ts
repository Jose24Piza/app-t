import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProcesoPage } from './proceso.page';

describe('ProcesoPage', () => {
  let component: ProcesoPage;
  let fixture: ComponentFixture<ProcesoPage>;

  beforeEach(async(() => {
    fixture = TestBed.createComponent(ProcesoPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
