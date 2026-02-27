import React, { useState, useCallback, useRef, useEffect } from 'react';
import {
    View,
    Text,
    Image,
    StyleSheet,
    Animated,
    TouchableOpacity,
    ScrollView,
    ActivityIndicator,
} from 'react-native';
import { useVideoPlayer, VideoView, VideoViewRef } from 'react-native-video';
import { CarouselItemData } from '../types';
import PlayIcon from './PlayIcon';

const PARALLAX_BLEED = 30;

interface CarouselItemProps {
    item: CarouselItemData;
    index: number;
    scrollX: Animated.Value;
    itemWidth: number;
    itemTotalWidth: number;
    isActive: boolean;
    shouldPlay: boolean;
    onPlayPress: (index: number) => void;
}

const LoadingOverlay: React.FC<{ size?: 'small' | 'large' }> = ({ size = 'small' }) => (
    <View style={styles.loadingOverlay}>
        <ActivityIndicator size={size} color="#fff" />
    </View>
);

// Tách VideoPlayer ra component riêng để useVideoPlayer
// chỉ được gọi sau khi user nhấn play (lazy mount)
const VideoPlayer: React.FC<{
    uri: string;
    paused: boolean;
}> = ({ uri, paused, }) => {
    const videoRef = useRef<VideoViewRef>(null);

    const player = useVideoPlayer({ uri }, p => {
        p.loop = true;
        p.muted = false;
        p.playInBackground = false;
    });

    useEffect(() => {
        if (paused) {
            player.pause();
        } else {
            player.play();
        }
    }, [paused, player]);

    return (
        <VideoView
            ref={videoRef}
            player={player}
            style={StyleSheet.absoluteFill}
            resizeMode="cover"
            controls
        />
    );
};

const CarouselItem: React.FC<CarouselItemProps> = ({
    item,
    index,
    scrollX,
    itemWidth,
    itemTotalWidth,
    isActive,
    shouldPlay,
    onPlayPress,
}) => {
    const [captionExpanded, setCaptionExpanded] = useState(false);
    const [imageLoading, setImageLoading] = useState(true);

    // hasEverPlayed: flag để giữ VideoPlayer mounted sau lần đầu play
    // tránh destroy native player khi scroll ra rồi scroll lại
    const [hasEverPlayed, setHasEverPlayed] = useState(false);

    const THUMBNAIL_HEIGHT = itemWidth * 1.35;

    const inputRange = [
        (index - 1) * itemTotalWidth,
        index * itemTotalWidth,
        (index + 1) * itemTotalWidth,
    ];

    const thumbnailTranslateX = scrollX.interpolate({
        inputRange,
        outputRange: [-PARALLAX_BLEED, 0, PARALLAX_BLEED],
        extrapolate: 'clamp',
    });

    const captionTranslateX = scrollX.interpolate({
        inputRange,
        outputRange: [-15, 0, 15],
        extrapolate: 'clamp',
    });

    const scale = scrollX.interpolate({
        inputRange,
        outputRange: [0.92, 1, 0.92],
        extrapolate: 'clamp',
    });

    const opacity = scrollX.interpolate({
        inputRange,
        outputRange: [0.6, 1, 0.6],
        extrapolate: 'clamp',
    });

    const handlePlayPress = useCallback(() => {
        setHasEverPlayed(true);
        onPlayPress(index);
    }, [index, onPlayPress]);

    const toggleCaption = useCallback(() => {
        setCaptionExpanded(prev => !prev);
    }, []);

    useEffect(() => {
        if (!isActive) {
            setCaptionExpanded(false);
        }
    }, [isActive]);

    return (
        <Animated.View
            style={[
                styles.container,
                { width: itemWidth, transform: [{ scale }], opacity },
            ]}>
            <View style={[styles.mediaContainer, { height: THUMBNAIL_HEIGHT }]}>
                <Animated.View
                    style={[
                        styles.thumbnailWrapper,
                        { transform: [{ translateX: thumbnailTranslateX }] },
                    ]}>
                    <Image
                        source={{ uri: item.thumbnail }}
                        style={StyleSheet.absoluteFill}
                        resizeMode="cover"
                        onLoadStart={() => setImageLoading(true)}
                        onLoadEnd={() => setImageLoading(false)}
                    />
                    {imageLoading && <LoadingOverlay />}
                </Animated.View>

                {/* Chỉ mount VideoPlayer sau lần đầu user nhấn play */}
                {hasEverPlayed && (
                    <View style={[StyleSheet.absoluteFill, !shouldPlay && styles.hidden]}>
                        <VideoPlayer
                            uri={item.video_url}
                            paused={!shouldPlay}
                        />
                    </View>
                )}

                {!shouldPlay && (
                    <View style={styles.playIconOverlay}>
                        <PlayIcon size={56} onPress={handlePlayPress} />
                    </View>
                )}

                <Animated.View
                    style={[
                        styles.captionContainer,
                        captionExpanded && styles.captionContainerExpanded,
                        { transform: [{ translateX: captionTranslateX }] },
                    ]}>
                    {captionExpanded ? (
                        <ScrollView
                            style={styles.captionScroll}
                            nestedScrollEnabled
                            bounces={false}
                            overScrollMode="never"
                            showsVerticalScrollIndicator={false}>
                            <TouchableOpacity activeOpacity={1} onPress={toggleCaption}>
                                <Text style={styles.location}>{item.location}</Text>
                                <Text style={styles.captionText}>{item.caption}</Text>
                            </TouchableOpacity>
                        </ScrollView>
                    ) : (
                        <TouchableOpacity activeOpacity={1} onPress={() => { toggleCaption(); }}>
                            <Text style={styles.location} numberOfLines={1}>
                                {item.location}
                            </Text>
                            <Text
                                style={styles.captionText}
                                numberOfLines={2}
                                ellipsizeMode="tail"
                            >
                                {item.caption}
                            </Text>
                        </TouchableOpacity>
                    )}
                </Animated.View>
            </View>
        </Animated.View>
    );
};

const styles = StyleSheet.create({
    container: {
        overflow: 'visible',
    },
    mediaContainer: {
        borderRadius: 16,
        overflow: 'hidden',
        backgroundColor: '#1a1a1a',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.3,
        shadowRadius: 16,
        elevation: 12,
    },
    thumbnailWrapper: {
        ...StyleSheet.absoluteFill,
        left: -PARALLAX_BLEED,
        right: -PARALLAX_BLEED,
    },
    loadingOverlay: {
        ...StyleSheet.absoluteFill,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0,0,0,0.3)',
    },
    playIconOverlay: {
        ...StyleSheet.absoluteFill,
        justifyContent: 'center',
        alignItems: 'center',
    },
    hidden: {
        opacity: 0,
    },
    captionContainer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        paddingHorizontal: 12,
        borderTopLeftRadius: 8,
        borderTopRightRadius: 8,
        overflow: 'hidden',
        paddingTop: 8,
        paddingBottom: 8,
        backgroundColor: 'rgba(0, 0, 0, 0.3)',
    },
    captionContainerExpanded: {
        backgroundColor: 'rgba(0, 0, 0, 0.3)',
    },
    captionScroll: {
        maxHeight: '100%',
    },
    location: {
        fontSize: 14,
        fontWeight: '700',
        color: '#ffffff',
        marginBottom: 4,
        lineHeight: 20,

    },
    captionText: {
        fontSize: 12.5,
        color: '#ffffff',
        opacity: 0.9,
        lineHeight: 18,

    }
});

export default React.memo(CarouselItem);