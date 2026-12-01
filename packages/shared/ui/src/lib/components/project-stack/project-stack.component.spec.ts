import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProjectStackComponent } from './project-stack.component';
import { CountBubbleItem } from '../../models/count-bubble-item.interface';

describe('ProjectStackComponent', () => {
  let fixture: ComponentFixture<ProjectStackComponent>;

  const projects = (total: number): CountBubbleItem[] =>
    Array.from({ length: total }, (_: unknown, index: number): CountBubbleItem => ({
      label: `Projet ${index + 1}`,
    }));

  const render = async (total: number): Promise<void> => {
    fixture.componentRef.setInput('projects', projects(total));
    await fixture.whenStable();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProjectStackComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ProjectStackComponent);
  });

  it('should show the first project without bubble when alone', async () => {
    await render(1);

    expect(fixture.nativeElement.textContent).toContain('Projet 1');
    expect(fixture.nativeElement.querySelector('ui-count-bubble')).toBeNull();
  });

  it('should stack the extra projects in a count bubble', async () => {
    await render(3);

    expect(fixture.nativeElement.querySelector('ui-count-bubble')).not.toBeNull();
  });
});
