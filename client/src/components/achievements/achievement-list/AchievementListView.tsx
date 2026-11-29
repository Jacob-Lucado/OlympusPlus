import { AchievementData } from '@volt/renderer';
import { FC } from 'react';
import { AchievementListItemView } from './AchievementListItemView';

interface AchievementListViewProps {
    achievements: AchievementData[];
}

export const AchievementListView: FC<AchievementListViewProps> = (props) => {
    const { achievements = [] } = props;

    return (
        <div className="achievements-list has-classic-scrollbar">
            {achievements.map((achievement) => (
                <AchievementListItemView key={achievement.achievementId} achievement={achievement} />
            ))}
        </div>
    );
};
