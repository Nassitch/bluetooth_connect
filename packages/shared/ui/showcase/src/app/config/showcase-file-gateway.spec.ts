import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { ShowcaseFileGateway } from './showcase-file-gateway';

describe('ShowcaseFileGateway', () => {
  let gateway: ShowcaseFileGateway;

  beforeEach(() => {
    gateway = TestBed.inject(ShowcaseFileGateway);
  });

  it('should reject remote downloads', async () => {
    await expectAsync(firstValueFrom(gateway.downloadFile('plan.pdf'))).toBeRejected();
  });

  it('should return the fallback message', () => {
    expect(gateway.describeError(new Error('boom'), 'Fallback')).toBe('Fallback');
  });
});
