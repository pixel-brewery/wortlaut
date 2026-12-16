// #region Imports

import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { Subject } from 'rxjs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { TestLabLayoutViewPresenter } from './TestLabLayoutViewPresenter';

// #endregion

function setUp(url: string) {
  const navigateByUrl = vi.fn(() => Promise.resolve(true));

  TestBed.configureTestingModule({
    providers: [
      TestLabLayoutViewPresenter,
      { provide: Router, useValue: { url, events: new Subject(), navigateByUrl } },
    ],
  });

  return { presenter: TestBed.inject(TestLabLayoutViewPresenter), navigateByUrl };
}

describe('TestLabLayoutViewPresenter', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('marks the open tab and says what it is for', () => {
    // act
    const { presenter } = setUp('/test-lab/patterns');

    // assert
    expect(presenter.tabs().map((tab) => tab.isSelected)).toEqual([false, false, true]);
    expect(presenter.lead()).toMatch(/^Check which keys a pattern covers/);
  });

  it('opens a tab by its route', () => {
    // arrange
    const { presenter, navigateByUrl } = setUp('/test-lab/translation');

    // act
    presenter.openCommand.execute('/test-lab/detector');

    // assert
    expect(navigateByUrl).toHaveBeenCalledWith('/test-lab/detector');
  });
});
