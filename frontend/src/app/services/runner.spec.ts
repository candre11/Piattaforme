import { TestBed } from '@angular/core/testing';
import { Runner } from './runner';

describe('Runner', () => {
  let service: Runner;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Runner);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
