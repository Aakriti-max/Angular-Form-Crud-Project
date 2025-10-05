import { TestBed } from '@angular/core/testing';

import { InnerPagesService } from './inner-pages.service';

describe('InnerPagesService', () => {
  let service: InnerPagesService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(InnerPagesService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
