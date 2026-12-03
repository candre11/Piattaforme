import { TestBed } from '@angular/core/testing';
import { PaceMatch } from './pace-match';

describe('PaceMatch', () => {
  let service: PaceMatch;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(PaceMatch);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
