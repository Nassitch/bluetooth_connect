import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SlideTrackComponent } from './slide-track.component';

describe('SlideTrackComponent', () => {
  let component: SlideTrackComponent;
  let fixture: ComponentFixture<SlideTrackComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SlideTrackComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(SlideTrackComponent);
    fixture.componentRef.setInput('index', 0);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
