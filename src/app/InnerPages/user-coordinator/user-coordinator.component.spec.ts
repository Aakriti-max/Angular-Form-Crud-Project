import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UserCoordinatorComponent } from './user-coordinator.component';

describe('UserCoordinatorComponent', () => {
  let component: UserCoordinatorComponent;
  let fixture: ComponentFixture<UserCoordinatorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UserCoordinatorComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UserCoordinatorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
