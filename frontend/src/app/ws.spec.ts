import { TestBed } from '@angular/core/testing';

import { Ws } from './ws';

describe('Ws', () => {
  let service: Ws;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Ws);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should have connection observable', () => {
    expect(service.connection$).toBeDefined();
  });

  it('should have messages observable', () => {
    expect(service.messages$).toBeDefined();
  });

  it('should have isConnected method', () => {
    expect(typeof service.isConnected).toBe('function');
  });

  it('should have sendMessage method', () => {
    expect(typeof service.sendMessage).toBe('function');
  });

  it('should have subscribe method', () => {
    expect(typeof service.subscribe).toBe('function');
  });

  it('should have disconnect method', () => {
    expect(typeof service.disconnect).toBe('function');
  });
});
