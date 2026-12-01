import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DesignSystemComponent } from './design-system.component';
import { provideShowcaseUi } from '../config/showcase.providers';

describe('DesignSystemComponent', () => {
  let component: DesignSystemComponent;
  let fixture: ComponentFixture<DesignSystemComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DesignSystemComponent],
      providers: [provideShowcaseUi()],
    }).compileComponents();

    fixture = TestBed.createComponent(DesignSystemComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
