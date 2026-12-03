import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PaceMatch } from './pace-match';

describe('PaceMatch', () => {
  let component: PaceMatch;
  let fixture: ComponentFixture<PaceMatch>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaceMatch],
    }).compileComponents();

    fixture = TestBed.createComponent(PaceMatch);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
