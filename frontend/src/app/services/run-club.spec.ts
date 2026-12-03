import { TestBed } from '@angular/core/testing';
import { RunClub } from './run-club';

describe('RunClub', () => {
  let service: RunClub;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(RunClub);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
