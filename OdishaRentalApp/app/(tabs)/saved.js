import emitter from '../../utils/events';

import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import colors from '../../utils/colors';

export default function SavedScreen() {
  const [savedItems, setSavedItems] = useState([]);
  const router = useRouter();

  useEffect(() => {
  loadSavedItems();

  const refreshListener = () => {
    loadSavedItems(); // ✅ Reload data on event
  };

  emitter.on('savedUpdated', refreshListener);

  return () => {
    emitter.off('savedUpdated', refreshListener);
  };
}, []);


  const loadSavedItems = async () => {
    const stored = await AsyncStorage.getItem('savedHouses');
    const parsed = stored ? JSON.parse(stored) : [];
    setSavedItems(parsed);
  };

  const removeFromSaved = async (id) => {
    const updated = savedItems.filter((item) => item.id !== id);
    setSavedItems(updated);
    await AsyncStorage.setItem('savedHouses', JSON.stringify(updated));
    Alert.alert('Removed', 'Item removed from Saved.');
  };

  const addToWatchLater = async (item) => {
    const stored = await AsyncStorage.getItem('watchLater');
    const parsed = stored ? JSON.parse(stored) : [];

    const alreadyAdded = parsed.find((p) => p.id === item.id);
    if (alreadyAdded) {
      Alert.alert('Already Exists', 'This item is already in Watch Later.');
      return;
    }

    parsed.push(item);
    await AsyncStorage.setItem('watchLater', JSON.stringify(parsed));
    Alert.alert('Added to Watch Later', `${item.title} is now saved in your Profile.`);
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => router.push(`/details/${item.id}`)}
    >
      <Image
        source={
          item.image
            ? { uri: item.image }
            : require('../../assets/placeholder.jpg')
        }
        style={styles.image}
      />
      <View style={styles.info}>
        <Text style={styles.title}>{item.title}</Text>
        <Text style={styles.location}>{item.location}</Text>
        <Text style={styles.price}>₹{item.price}/month</Text>
        <View style={styles.buttonsRow}>
          <TouchableOpacity style={styles.removeBtn} onPress={() => removeFromSaved(item.id)}>
            <Text style={{ color: 'white' }}>Remove</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.watchLaterBtn} onPress={() => addToWatchLater(item)}>
            <Text style={{ color: 'white' }}>+ Watch Later</Text>
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.header}>❤ Saved Rentals</Text>
      {savedItems.length === 0 ? (
        <Text style={styles.emptyText}>No saved items yet.</Text>
      ) : (
        <FlatList
          data={savedItems}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: colors.background,
  },
  header: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 16,
    textAlign: 'center',
    color: colors.text,
  },
  emptyText: {
    color: '#888',
    fontStyle: 'italic',
    textAlign: 'center',
    marginTop: 40,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 10,
    marginBottom: 16,
    elevation: 2,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: 160,
  },
  info: {
    padding: 10,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
  },
  location: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  price: {
    fontSize: 15,
    fontWeight: '600',
    marginTop: 6,
    color: colors.primary,
  },
  buttonsRow: {
    flexDirection: 'row',
    marginTop: 10,
    gap: 10,
  },
  removeBtn: {
    backgroundColor: '#D32F2F',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
  },
  watchLaterBtn: {
    backgroundColor: '#888',
    marginTop: 6,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignSelf: 'flex-start'
  },
});
