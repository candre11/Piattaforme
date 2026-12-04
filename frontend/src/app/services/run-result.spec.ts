import { TestBed } from '@angular/core/testing';
import { RunResult } from './run-result';

describe('RunResult', () => {
  let service: RunResult;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(RunResult);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
