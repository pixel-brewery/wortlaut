// #region Imports

import { TestBed } from '@angular/core/testing';
import { DIALOG_REF, DIALOG_REF_DATA } from '@pixel-brewery/mosaik-elements-angular/cdk/overlays';
import { Subject } from 'rxjs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { LocalePickerDialogViewPresenter } from './LocalePickerDialogViewPresenter';

// #endregion

vi.mock('@pixel-brewery/mosaik-elements-angular/cdk/overlays', async () => {
  const { InjectionToken } = await import('@angular/core');

  return {
    DIALOG_REF: new InjectionToken('DIALOG_REF'),
    DIALOG_REF_DATA: new InjectionToken('DIALOG_REF_DATA'),
    Cancel: {
      positive: (result?: unknown) => ({ reason: 'positive', result }),
      negative: (result?: unknown) => ({ reason: 'negative', result }),
    },
  };
});

function setUp(excludedCodes: ReadonlyArray<string> = ['en', 'de']) {
  const close = vi.fn();
  const closeAttempted = new Subject<unknown>();

  TestBed.configureTestingModule({
    providers: [
      LocalePickerDialogViewPresenter,
      { provide: DIALOG_REF, useValue: { close, closeAttempted } },
      { provide: DIALOG_REF_DATA, useValue: { excludedCodes } },
    ],
  });

  return { presenter: TestBed.inject(LocalePickerDialogViewPresenter), close, closeAttempted };
}

describe('LocalePickerDialogViewPresenter', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('offers only languages the project does not have and searches them', () => {
    // arrange
    const { presenter } = setUp();

    // assert
    expect(presenter.visible().some((language) => language.code === 'de')).toBe(false);

    // act
    presenter.searchForm.text().value.set('  FRENCH ');

    // assert
    expect(presenter.visible()).toEqual([{ code: 'fr', name: 'French' }]);
  });

  it('keeps checked languages across searches and refuses excluded ones', () => {
    // arrange
    const { presenter } = setUp();

    // act
    presenter.checkCommand.execute('fr');
    presenter.searchForm.text().value.set('japan');
    presenter.checkCommand.execute('ja');
    presenter.checkCommand.execute('de');
    presenter.checkCommand.execute('ja');

    // assert
    expect(presenter.selectedCodes()).toEqual(['fr', 'ja']);

    // act
    presenter.uncheckCommand.execute('fr');

    // assert
    expect(presenter.selectedCodes()).toEqual(['ja']);
    expect(presenter.selected().has('fr')).toBe(false);
  });

  it('confirms the checked languages once and nothing without a choice', () => {
    // arrange
    const { presenter, close } = setUp();

    // act
    presenter.addCommand.execute();

    // assert
    expect(close).not.toHaveBeenCalled();

    // act
    presenter.checkCommand.execute('fr');
    presenter.addCommand.execute();
    presenter.addCommand.execute();
    presenter.cancelCommand.execute();

    // assert
    expect(close).toHaveBeenCalledOnce();
    expect(close.mock.calls[0][0]).toMatchObject({ reason: 'positive', result: ['fr'] });
  });

  it('cancels without a result', () => {
    // arrange
    const { presenter, close } = setUp();
    presenter.checkCommand.execute('fr');

    // act
    presenter.cancelCommand.execute();
    presenter.addCommand.execute();

    // assert
    expect(close).toHaveBeenCalledOnce();
    expect(close.mock.calls[0][0]).toMatchObject({ reason: 'negative' });
  });

  it('confirms and changes nothing once Escape is closing the dialog', () => {
    // arrange
    const { presenter, close, closeAttempted } = setUp();
    presenter.checkCommand.execute('fr');

    // act
    closeAttempted.next({});
    presenter.checkCommand.execute('ja');
    presenter.addCommand.execute();

    // assert
    expect(presenter.selectedCodes()).toEqual(['fr']);
    expect(close).not.toHaveBeenCalled();
  });
});
