import React from 'react';
import { StyleSheet, View, Text, SafeAreaView, Platform } from 'react-native';
import { VideoCall } from '../../components/VideoCall';

export default function HomeScreen() {
  // Only render on Web for now as WebRTC implementation uses browser APIs
  if (Platform.OS !== 'web') {
    return (
      <View style={styles.unsupported}>
        <Text style={styles.unsupportedText}>هذا التطبيق مخصص للويب حالياً.</Text>
        <Text style={styles.unsupportedText}>يرجى فتحه من المتصفح.</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Ahmed Deyine Caller</Text>
        <Text style={styles.subtitle}>أهلاً بك! سيتم تشغيل الكاميرا تلقائياً للبدء</Text>
      </View>
      
      <View style={styles.callContainer}>
        <VideoCall />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  header: {
    padding: 20,
    backgroundColor: '#1a1a1a',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 14,
    color: '#aaa',
  },
  callContainer: {
    flex: 1,
  },
  unsupported: {
    flex: 1,
    backgroundColor: '#000',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  unsupportedText: {
    color: '#fff',
    fontSize: 18,
    textAlign: 'center',
    marginBottom: 10,
  },
});
