import { Directive, inject, TemplateRef } from '@angular/core';

import { hasContextKey } from '../directives.helpers';
import type { PtWeekdayHeaderContext } from '../directives.models';

/** Replaces the inner content of each weekday header cell. */
@Directive({ selector: 'ng-template[ptWeekdayHeader]' })
export class PtWeekdayHeaderDirective {
  readonly templateRef = inject<TemplateRef<PtWeekdayHeaderContext>>(TemplateRef);

  static ngTemplateContextGuard(
    _directive: PtWeekdayHeaderDirective,
    context: unknown,
  ): context is PtWeekdayHeaderContext {
    return hasContextKey(context, '$implicit');
  }
}
