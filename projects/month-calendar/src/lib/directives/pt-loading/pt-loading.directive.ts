import { Directive, inject, TemplateRef } from '@angular/core';

import { hasContextKey } from '../directives.helpers';
import type { PtLoadingContext } from '../directives.models';

/** Replaces the inner content of the loading overlay. */
@Directive({ selector: 'ng-template[ptLoading]' })
export class PtLoadingDirective {
  readonly templateRef = inject<TemplateRef<PtLoadingContext>>(TemplateRef);

  static ngTemplateContextGuard(
    _directive: PtLoadingDirective,
    context: unknown,
  ): context is PtLoadingContext {
    return hasContextKey(context, 'i18n');
  }
}
