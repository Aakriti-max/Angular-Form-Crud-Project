import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ArearesponseComponent } from './arearesponse.component';

describe('ArearesponseComponent', () => {
  let component: ArearesponseComponent;
  let fixture: ComponentFixture<ArearesponseComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ArearesponseComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ArearesponseComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
