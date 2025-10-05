import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SuperadminviewComponent } from './superadminview.component';

describe('SuperadminviewComponent', () => {
  let component: SuperadminviewComponent;
  let fixture: ComponentFixture<SuperadminviewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SuperadminviewComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SuperadminviewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
