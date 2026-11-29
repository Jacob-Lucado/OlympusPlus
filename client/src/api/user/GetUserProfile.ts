import { UserProfileComposer } from '@volt/renderer';
import { SendMessageComposer } from '../nitro';

export function GetUserProfile(userId: number): void {
    SendMessageComposer(new UserProfileComposer(userId));
}
