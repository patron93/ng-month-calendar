import { Directive, inject, TemplateRef } from '@angular/core';

import { hasContextKey } from '../directives.helpers';
import type { PtDayNumberContext } from '../directives.models';

/** Replaces the inner content of the day number. */
@Directive({ selector: 'ng-template[ptDayNumber]' })
export class PtDayNumberDirective {
  readonly templateRef = inject<TemplateRef<PtDayNumberContext>>(TemplateRef);

  static ngTemplateContextGuard(
    _directive: PtDayNumberDirective,
    context: unknown,
  ): context is PtDayNumberContext {
    return hasContextKey(context, '$implicit');
  }
}
