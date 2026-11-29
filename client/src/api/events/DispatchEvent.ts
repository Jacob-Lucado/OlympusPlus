import { IEventDispatcher, NitroEvent } from '@volt/renderer';

export const DispatchEvent = (eventDispatcher: IEventDispatcher, event: NitroEvent) => eventDispatcher.dispatchEvent(event);
