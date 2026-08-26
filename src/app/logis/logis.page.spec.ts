import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LogisPage } from './logis.page';

describe('LogisPage', () => {
  let component: LogisPage;
  let fixture: ComponentFixture<LogisPage>;

  beforeEach(async(() => {
    fixture = TestBed.createComponent(LogisPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
