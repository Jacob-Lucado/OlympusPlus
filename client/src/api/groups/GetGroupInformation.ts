import { GroupInformationComposer } from '@volt/renderer';
import { SendMessageComposer } from '../nitro';

export function GetGroupInformation(groupId: number): void {
    SendMessageComposer(new GroupInformationComposer(groupId, true));
}
