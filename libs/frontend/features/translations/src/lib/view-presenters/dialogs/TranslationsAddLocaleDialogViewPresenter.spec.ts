// #region Imports

import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { DIALOG_REF, DIALOG_REF_DATA } from '@pixel-brewery/mosaik-elements-angular/cdk/overlays';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { TranslationsAddLocaleDialogViewPresenter } from './TranslationsAddLocaleDialogViewPresenter';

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

/**
 * Lets the asynchronous work a command started settle.
 */
async function settle(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 0));
}

function setUp(add: (locale: string) => Promise<boolean> = () => Promise.resolve(true)) {
  const busy = signal(false);
  const close = vi.fn();
  const data = { baseName: signal('English'), busy: busy.asReadonly(), add: vi.fn(add) };

  TestBed.configureTestingModule({
    providers: [
      TranslationsAddLocaleDialogViewPresenter,
      { provide: DIALOG_REF, useValue: { close } },
      { provide: DIALOG_REF_DATA, useValue: data },
    ],
  });

  return { presenter: TestBed.inject(TranslationsAddLocaleDialogViewPresenter), busy, close, data };
}

describe('TranslationsAddLocaleDialogViewPresenter', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('starts empty and adds only a locale tag', async () => {
    // arrange
    const { presenter, data, close } = setUp();

    // assert
    expect(presenter.form.code().value()).toBe('');
    expect(presenter.baseName()).toBe('English');
    expect(presenter.canAdd()).toBe(false);

    // act
    presenter.form.code().value.set('not a tag');
    presenter.addCommand.execute();
    await settle();

    // assert
    expect(data.add).not.toHaveBeenCalled();
    expect(close).not.toHaveBeenCalled();

    // act
    presenter.form.code().value.set(' pt-BR ');
    presenter.addCommand.execute();
    await settle();

    // assert
    expect(data.add).toHaveBeenCalledWith('pt-BR');
    expect(close).toHaveBeenCalledWith(
      expect.objectContaining({ reason: 'positive', result: 'pt-BR' }),
    );
  });

  it('adds nothing while the view writes', async () => {
    // arrange
    const { presenter, data, busy } = setUp();

    presenter.form.code().value.set('fr');
    busy.set(true);

    // act
    presenter.addCommand.execute();
    await settle();

    // assert
    expect(presenter.canAdd()).toBe(false);
    expect(presenter.busy()).toBe(true);
    expect(data.add).not.toHaveBeenCalled();
  });

  it('stays open when the view keeps it open, and closes without a locale on Cancel', async () => {
    // arrange
    const { presenter, close } = setUp(() => Promise.resolve(false));

    presenter.form.code().value.set('fr');

    // act
    presenter.addCommand.execute();
    await settle();

    // assert
    expect(close).not.toHaveBeenCalled();

    // act
    presenter.closeCommand.execute();

    // assert
    expect(close).toHaveBeenCalledWith(expect.objectContaining({ reason: 'negative' }));
  });
});
