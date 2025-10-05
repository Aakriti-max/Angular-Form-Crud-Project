import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BronzeCitizenProfileListComponent } from './bronze-citizen-profile-list.component';

describe('BronzeCitizenProfileListComponent', () => {
  let component: BronzeCitizenProfileListComponent;
  let fixture: ComponentFixture<BronzeCitizenProfileListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BronzeCitizenProfileListComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BronzeCitizenProfileListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
