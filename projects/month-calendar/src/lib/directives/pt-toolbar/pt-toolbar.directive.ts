import { Directive, inject, TemplateRef } from '@angular/core';

import { hasContextKey } from '../directives.helpers';
import type { PtToolbarContext } from '../directives.models';

/** Replaces the toolbar's inner content. */
@Directive({ selector: 'ng-template[ptToolbar]' })
export class PtToolbarDirective {
  readonly templateRef = inject<TemplateRef<PtToolbarContext>>(TemplateRef);

  static ngTemplateContextGuard(
    _directive: PtToolbarDirective,
    context: unknown,
  ): context is PtToolbarContext {
    return hasContextKey(context, '$implicit');
  }
}
