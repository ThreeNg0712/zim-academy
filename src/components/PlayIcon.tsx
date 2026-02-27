import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';

interface PlayIconProps {
    size?: number;
    onPress: () => void;
}

const PlayIcon: React.FC<PlayIconProps> = ({ size = 60, onPress }) => {
    const triangleSize = size * 0.35;

    return (
        <TouchableOpacity
            style={[
                styles.container,
                {
                    width: size,
                    height: size,
                    borderRadius: size / 2,
                },
            ]}
            onPress={onPress}
            activeOpacity={0.7}>
            <View
                style={[
                    styles.triangle,
                    {
                        borderLeftWidth: triangleSize,
                        borderTopWidth: triangleSize * 0.6,
                        borderBottomWidth: triangleSize * 0.6,
                        marginLeft: triangleSize * 0.2,
                    },
                ]}
            />
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    container: {
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2.5,
        borderColor: 'rgba(255, 255, 255, 0.8)',
    },
    triangle: {
        width: 0,
        height: 0,
        backgroundColor: 'transparent',
        borderStyle: 'solid',
        borderTopColor: 'transparent',
        borderBottomColor: 'transparent',
        borderLeftColor: 'white',
        borderRightWidth: 0,
    },
});

export default PlayIcon;
