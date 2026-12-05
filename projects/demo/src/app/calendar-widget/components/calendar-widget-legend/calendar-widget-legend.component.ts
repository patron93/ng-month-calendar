import { ChangeDetectionStrategy, Component } from '@angular/core';

import { CalendarWidgetEventKind } from '../../calendar-widget.models';
import { LEGEND_ITEMS } from './calendar-widget-legend.constants';

@Component({
  selector: 'pt-calendar-widget-legend',
  templateUrl: './calendar-widget-legend.component.html',
  styleUrls: ['./calendar-widget-legend.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CalendarWidgetLegendComponent {
  protected readonly items = LEGEND_ITEMS;
  protected readonly eventKinds = CalendarWidgetEventKind;
}
