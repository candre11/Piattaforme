import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RunClubs } from './run-clubs';

describe('RunClubs', () => {
  let component: RunClubs;
  let fixture: ComponentFixture<RunClubs>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RunClubs],
    }).compileComponents();

    fixture = TestBed.createComponent(RunClubs);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
