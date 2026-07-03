import { TestBed } from '@angular/core/testing';

import { PaymenttService } from './paymentt.service';

describe('PaymenttService', () => {
  let service: PaymenttService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(PaymenttService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
