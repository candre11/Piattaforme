import { TestBed } from '@angular/core/testing';
import { RunEvent } from './run-event';

describe('RunEvent', () => {
  let service: RunEvent;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(RunEvent);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
