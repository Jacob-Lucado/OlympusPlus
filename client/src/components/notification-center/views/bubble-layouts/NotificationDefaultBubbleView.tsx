import { FC, useState } from 'react';
import { NotificationBubbleItem, NotificationBubbleType, OpenUrl, SanitizeHtml } from '../../../../api';
import clubIcon from '../../../../assets/images/notifications/styles/if_icon_hc.png';
import recyclerIcon from '../../../../assets/images/notifications/styles/if_icon_recycler.png';
import infoIcon from '../../../../assets/images/notifications/styles/if_icon_temp.png';
import vipIcon from '../../../../assets/images/notifications/styles/if_icon_vip.png';
import { Flex, LayoutNotificationBubbleView, LayoutNotificationBubbleViewProps, Text } from '../../../../common';

// The icon a notification style shows when the notification brings none of its own.
const STYLE_ICONS: Record<string, string> = {
    [NotificationBubbleType.INFO]: infoIcon,
    receivedcredits: infoIcon,
    [NotificationBubbleType.CLUB]: clubIcon,
    [NotificationBubbleType.VIP]: vipIcon,
    [NotificationBubbleType.RECYCLEROK]: recyclerIcon
};

export interface NotificationDefaultBubbleViewProps extends LayoutNotificationBubbleViewProps {
    item: NotificationBubbleItem;
}

export const NotificationDefaultBubbleView: FC<NotificationDefaultBubbleViewProps> = (props) => {
    const { item = null, onClose = null, ...rest } = props;

    const htmlText = item.message.replace(/\r\n|\r|\n/g, '<br />');
    const [iconFailed, setIconFailed] = useState(false);
    const styleIcon = STYLE_ICONS[item.notificationType];
    const iconUrl = item.iconUrl && !iconFailed ? item.iconUrl : styleIcon;

    return (
        <LayoutNotificationBubbleView
            alignItems="center"
            gap={2}
            onClick={(event) => item.linkUrl && item.linkUrl.length && OpenUrl(item.linkUrl)}
            onClose={onClose}
            {...rest}
        >
            <Flex center className="w-[50px] h-[50px]">
                {iconUrl && <img alt="" className="no-select" src={iconUrl} onError={() => setIconFailed(true)} />}
            </Flex>
            <Text wrap dangerouslySetInnerHTML={{ __html: SanitizeHtml(htmlText) }} variant="white" />
        </LayoutNotificationBubbleView>
    );
};
