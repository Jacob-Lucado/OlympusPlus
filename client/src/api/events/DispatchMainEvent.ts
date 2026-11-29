import { GetEventDispatcher, NitroEvent } from '@volt/renderer';
import { DispatchEvent } from './DispatchEvent';

export const DispatchMainEvent = (event: NitroEvent) => DispatchEvent(GetEventDispatcher(), event);
