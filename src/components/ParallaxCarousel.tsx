import React, { useState, useRef, useCallback, useEffect, useMemo } from 'react';
import {
    View,
    Text,
    FlatList,
    Animated,
    StyleSheet,
    useWindowDimensions,
    ActivityIndicator,
    StatusBar,
    ViewToken,
    unstable_batchedUpdates,
} from 'react-native';
import { CarouselItemData } from '../types';
import { fetchCarouselItems } from '../services/api';
import CarouselItem from './CarouselItem';

const ITEM_GAP = 12;

const ParallaxCarousel: React.FC = () => {
    const { width: screenWidth, height: screenHeight } = useWindowDimensions();
    const isLandscape = screenWidth > screenHeight;

    // Responsive item sizing
    const itemWidth = isLandscape ? screenWidth * 0.4 : screenWidth * 0.75;
    const itemTotalWidth = itemWidth + ITEM_GAP;
    const sidePadding = (screenWidth - itemWidth) / 2;

    const [items, setItems] = useState<CarouselItemData[]>([]);
    const [sectionTitle, setSectionTitle] = useState('');
    const [loading, setLoading] = useState(true);
    const [activeIndex, setActiveIndex] = useState(1);
    const [playedItems, setPlayedItems] = useState<number>(-1);
    const [hasEverPlayed, setHasEverPlayed] = useState(false);

    const scrollX = useRef(new Animated.Value(0)).current;
    const flatListRef = useRef<FlatList>(null);

    useEffect(() => {
        const loadData = async () => {
            try {
                const response = await fetchCarouselItems();
                setItems(response.items);
                setSectionTitle(response.section_title);
            } catch (error) {
                console.error('Failed to load carousel items:', error);
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, []);


    const handlePlayPress = useCallback(
        (index: number) => {
            setPlayedItems(index);
            if (!hasEverPlayed) {
                setHasEverPlayed(true);
            }
        },
        [hasEverPlayed],
    );

    const viewabilityConfig = useRef({
        itemVisiblePercentThreshold: 50,
    }).current;

    const onViewableItemsChanged = useRef(
        ({ viewableItems }: { viewableItems: ViewToken[] }) => {
            unstable_batchedUpdates(() => {
                if (viewableItems.length > 0 && viewableItems[0].index != null) {
                    setActiveIndex(viewableItems[0].index);
                    setPlayedItems(-1);
                }
            });
        },
    ).current;

    const shouldPlayForIndex = useCallback(
        (index: number): boolean => {
            if (!hasEverPlayed) {
                return false;
            }
            return index === activeIndex && index === playedItems;
        },
        [activeIndex, playedItems, hasEverPlayed],
    );

    const renderItem = useCallback(
        ({ item, index }: { item: CarouselItemData; index: number }) => (
            <View style={{ width: itemWidth, marginHorizontal: ITEM_GAP / 2 }}>
                <CarouselItem
                    item={item}
                    index={index}
                    scrollX={scrollX}
                    itemWidth={itemWidth}
                    itemTotalWidth={itemTotalWidth}
                    isActive={index === activeIndex}
                    shouldPlay={shouldPlayForIndex(index)}
                    onPlayPress={handlePlayPress}
                />
            </View>
        ),
        [
            itemWidth,
            itemTotalWidth,
            scrollX,
            activeIndex,
            shouldPlayForIndex,
            handlePlayPress,
        ],
    );

    const keyExtractor = useCallback(
        (item: CarouselItemData) => `carousel-${item.index}`,
        [],
    );

    const getItemLayout = useCallback(
        (_: any, index: number) => ({
            length: itemTotalWidth,
            offset: itemTotalWidth * index,
            index,
        }),
        [itemTotalWidth],
    );

    const snapToOffsets = useMemo(
        () => items.map((_, i) => i * itemTotalWidth),
        [items, itemTotalWidth],
    );

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#E53935" />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="#f5f5f5" />

            {/* Section Header */}
            <View style={styles.header}>
                <Text style={styles.sectionTitle}>{sectionTitle}</Text>
                <Text style={styles.subtitle}>
                    Hàng ngàn khoảnh khắc đáng nhớ về hành trình học tập thú vị luôn được
                    ZIM ghi lại mỗi ngày tại 21 trung tâm Anh Ngữ ZIM trên toàn quốc.
                </Text>
            </View>

            {/* Carousel */}
            <Animated.FlatList
                ref={flatListRef}
                data={items}
                renderItem={renderItem}
                keyExtractor={keyExtractor}
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{
                    paddingHorizontal: sidePadding - ITEM_GAP / 2,
                }}
                initialScrollIndex={1}
                snapToOffsets={snapToOffsets}
                decelerationRate="fast"
                onScroll={Animated.event(
                    [{ nativeEvent: { contentOffset: { x: scrollX } } }],
                    { useNativeDriver: true },
                )}
                scrollEventThrottle={16}
                onViewableItemsChanged={onViewableItemsChanged}
                viewabilityConfig={viewabilityConfig}
                getItemLayout={getItemLayout}
                removeClippedSubviews
                maxToRenderPerBatch={5}
                windowSize={5}
                initialNumToRender={3}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        marginTop: 16,
        backgroundColor: '#f5f5f5',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#f5f5f5',
    },
    header: {
        paddingHorizontal: 20,
        paddingTop: 16,
        paddingBottom: 16,
    },
    sectionTitle: {
        fontSize: 26,
        fontWeight: '800',
        color: '#1a1a1a',
        marginBottom: 8,
        lineHeight: 34,
    },
    subtitle: {
        fontSize: 14,
        color: '#666',
        lineHeight: 20,
    },
});

export default ParallaxCarousel;
