import { Directive, inject, input, TemplateRef } from '@angular/core';

import type { CalendarEvent } from '../../engine';
import { hasContextKey } from '../directives.helpers';
import type { PtMoreContext } from '../directives.models';

/** Replaces the inner content of the "+N more" link. */
@Directive({ selector: 'ng-template[ptMore]' })
export class PtMoreDirective<T = unknown> {
  /** Only for inferring `T`: `[ptMoreOf]="events"`. */
  readonly ptMoreOf = input<readonly CalendarEvent<T>[]>();
  readonly templateRef = inject<TemplateRef<PtMoreContext<T>>>(TemplateRef);

  static ngTemplateContextGuard<T>(
    _directive: PtMoreDirective<T>,
    context: unknown,
  ): context is PtMoreContext<T> {
    return hasContextKey(context, '$implicit');
  }
}
