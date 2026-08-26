import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DudasPage } from './dudas.page';

describe('DudasPage', () => {
  let component: DudasPage;
  let fixture: ComponentFixture<DudasPage>;

  beforeEach(async(() => {
    fixture = TestBed.createComponent(DudasPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
