import { AchievementData, GetLocalizationManager } from '@volt/renderer';
import { GetConfigurationValue } from '../nitro';
import { IAchievementCategory } from './IAchievementCategory';

const BUNDLED_ACHIEVEMENT_IMAGES = import.meta.glob('../../assets/images/achievements/*.png', { eager: true, import: 'default' }) as Record<string, string>;

export class AchievementUtilities {
    public static getAchievementBadgeCode(achievement: AchievementData): string {
        if (!achievement) return null;

        let badgeId = achievement.badgeId;

        if (achievement.levelCount > 1 && !achievement.finalLevel) badgeId = GetLocalizationManager().getPreviousLevelBadgeId(badgeId);

        return badgeId;
    }

    public static getAchievementImageUrl(imageName: string): string {
        const imageUrl = GetConfigurationValue<string>('achievements.images.url', '');

        if (!imageUrl) return '';

        return imageUrl.replace('%image%', imageName);
    }

    public static getAchievementCategoryImageUrl(category: IAchievementCategory, progress: number = null, icon: boolean = false): string {
        // The client ships the category art, so it shows even when the image library lacks it.
        const bundled = BUNDLED_ACHIEVEMENT_IMAGES[`../../assets/images/achievements/${icon ? 'achicon_' : 'ach_category_'}${category.code}.png`];

        if (bundled) return bundled;

        let imageName = icon ? 'achicon_' : 'achcategory_';

        imageName += category.code;

        if (progress !== null) imageName += `_${progress > 0 ? 'active' : 'inactive'}`;

        return AchievementUtilities.getAchievementImageUrl(imageName);
    }

    public static getAchievementCategoryMaxProgress(category: IAchievementCategory): number {
        if (!category) return 0;

        let progress = 0;

        for (const achievement of category.achievements) {
            progress += achievement.levelCount;
        }

        return progress;
    }

    public static getAchievementCategoryProgress(category: IAchievementCategory): number {
        if (!category) return 0;

        let progress = 0;

        for (const achievement of category.achievements) progress += achievement.finalLevel ? achievement.level : achievement.level - 1;

        return progress;
    }

    public static getAchievementCategoryTotalUnseen(category: IAchievementCategory): number {
        if (!category) return 0;

        let unseen = 0;

        for (const achievement of category.achievements) achievement.unseen > 0 && unseen++;

        return unseen;
    }

    public static getAchievementHasStarted(achievement: AchievementData): boolean {
        if (!achievement) return false;

        if (achievement.finalLevel || achievement.level - 1 > 0) return true;

        return false;
    }

    public static getAchievementIsIgnored(achievement: AchievementData): boolean {
        if (!achievement) return false;

        const ignored = GetConfigurationValue<string[]>('achievements.unseen.ignored') ?? [];
        const value = achievement.badgeId.replace(/[0-9]/g, '');
        const index = ignored.indexOf(value);

        if (index >= 0) return true;

        return false;
    }

    public static getAchievementLevel(achievement: AchievementData): number {
        if (!achievement) return 0;

        if (achievement.finalLevel) return achievement.level;

        return achievement.level - 1;
    }

    public static getProgressBarWidth(barWidth: number, amount: number, maxAmount: number): number {
        if (!(maxAmount > 0)) return 0;

        return Math.max(0, Math.round((barWidth * amount) / maxAmount));
    }

    /** The bar fills from the start of the level while the caption shows the full score, or a percentage. */
    public static getProgressBarCaption(amount: number, maxAmount: number, scoreAtStartOfLevel: number = 0, percent: boolean = false): { progress: string; limit: string } {
        if (percent) return { progress: String(Math.floor((amount / maxAmount) * 100)), limit: String(maxAmount) };

        return { progress: String(amount + scoreAtStartOfLevel), limit: String(maxAmount + scoreAtStartOfLevel) };
    }
}
