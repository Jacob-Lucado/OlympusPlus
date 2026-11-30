import { GetSessionDataManager } from '@volt/renderer';

export const Permission = {
    ModerationTool: 'moderation.tool',
    RoomOwnerAny: 'room.owner.any',
    RoomItemSaveBrandingItems: 'room.item_save_branding_items',
    Ambassador: 'ambassador',
    CampaignCalendarForce: 'campaign.calendar.force',
    CameraUse: 'camera.use',
    RoomDiceCloseAny: 'room.dice.close_any',
    RewardTrackManage: 'rewardtrack.manage',
    NavigatorStaffPick: 'navigator.staff_pick',
    NavigatorCategoriesStaff: 'navigator.categories.staff',
    NavigatorEventsModerate: 'navigator.events.moderate',
    CatalogGiftStaff: 'catalog.gift.staff',
    RoomYoutubeControlAny: 'room.youtube.control_any'
} as const;

export type PermissionKey = (typeof Permission)[keyof typeof Permission];

export const HasPermission = (key: PermissionKey): boolean => GetSessionDataManager()?.getPermissionsSnapshot()?.get(key) === 1;

// Olympus windows check Arcturus permission names. PlusEMU sends its own keys, so each name maps to the closest one.
// A name with no PlusEMU key stays hidden.
const PLUS_KEYS: Readonly<Record<string, string>> = {
    acc_ambassador: Permission.Ambassador,
    acc_anyroomowner: Permission.RoomOwnerAny,
    acc_calendar_force: Permission.CampaignCalendarForce,
    acc_camera: Permission.CameraUse,
    acc_closedice_room: Permission.RoomDiceCloseAny,
    acc_staff_pick: Permission.NavigatorStaffPick,
    acc_supporttool: Permission.ModerationTool,
    acc_modtool_room_info: Permission.ModerationTool,
    acc_wheeladmin: 'fortune_wheel.manage',
    acc_battlepass_manage: Permission.RewardTrackManage,
    acc_soundboard_manage: 'command.update_configuration',
    acc_housekeeping: 'moderation.tool',
    acc_badges_manage: 'command.update_badge_definitions',
    acc_catalogfurni: 'command.update_catalog'
};

export const PermissionValue = (permissions: ReadonlyMap<string, number>, key: string): number =>
    permissions.get(key) ?? (PLUS_KEYS[key] ? permissions.get(PLUS_KEYS[key]) : undefined) ?? 0;
