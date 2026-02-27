import React from 'react';
import { SafeAreaView, StyleSheet } from 'react-native';
import ParallaxCarousel from './src/components/ParallaxCarousel';

const App: React.FC = () => {
  return (
    <SafeAreaView style={styles.container}>
      <ParallaxCarousel />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
});

export default App;
