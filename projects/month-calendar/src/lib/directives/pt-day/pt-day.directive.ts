import { Directive, inject, input, TemplateRef } from '@angular/core';

import type { CalendarEvent } from '../../engine';
import { hasContextKey } from '../directives.helpers';
import type { PtDayContext } from '../directives.models';

/** Replaces the inner content of each day cell, including its events and "+N more". */
@Directive({ selector: 'ng-template[ptDay]' })
export class PtDayDirective<T = unknown> {
  /** Only for inferring `T`: `[ptDayOf]="events"`. */
  readonly ptDayOf = input<readonly CalendarEvent<T>[]>();
  readonly templateRef = inject<TemplateRef<PtDayContext<T>>>(TemplateRef);

  static ngTemplateContextGuard<T>(
    _directive: PtDayDirective<T>,
    context: unknown,
  ): context is PtDayContext<T> {
    return hasContextKey(context, '$implicit');
  }
}
