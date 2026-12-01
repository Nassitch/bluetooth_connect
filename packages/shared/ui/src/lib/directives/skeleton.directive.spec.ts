import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { SkeletonDirective } from './skeleton.directive';

@Component({
  imports: [SkeletonDirective],
  template: `<p [uiSkeleton]="true">Loading</p>`,
})
class SkeletonHostComponent {}

describe('SkeletonDirective', () => {
  let fixture: ComponentFixture<SkeletonHostComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SkeletonHostComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(SkeletonHostComponent);
    fixture.detectChanges();
  });

  it('should create an instance', () => {
    expect(fixture.debugElement.query(By.directive(SkeletonDirective))).toBeTruthy();
  });
});
