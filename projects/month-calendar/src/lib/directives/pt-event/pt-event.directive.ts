import { Directive, inject, input, TemplateRef } from '@angular/core';

import type { CalendarEvent } from '../../engine';
import { hasContextKey } from '../directives.helpers';
import type { PtEventContext } from '../directives.models';

/** Replaces the inner content of each event element. */
@Directive({ selector: 'ng-template[ptEvent]' })
export class PtEventDirective<T = unknown> {
  /** Only for inferring `T`: `[ptEventOf]="events"`. */
  readonly ptEventOf = input<readonly CalendarEvent<T>[]>();
  readonly templateRef = inject<TemplateRef<PtEventContext<T>>>(TemplateRef);

  static ngTemplateContextGuard<T>(
    _directive: PtEventDirective<T>,
    context: unknown,
  ): context is PtEventContext<T> {
    return hasContextKey(context, '$implicit');
  }
}
