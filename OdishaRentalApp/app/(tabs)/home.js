import emitter from '../../utils/events';
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  StyleSheet,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import colors from '../../utils/colors';
import { useRouter } from 'expo-router';

export default function HomeScreen() {
  const [houses, setHouses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const router = useRouter();

  // ✅ Check login on mount
  useEffect(() => {
    const checkLogin = async () => {
      const storedEmail = await AsyncStorage.getItem('email');
      if (!storedEmail) {
        router.replace('/auth/login');
      }
    };
    checkLogin();
  }, []);

  // ✅ Fetch houses when component mounts or search query changes
  useEffect(() => {
    fetchHouses();
  }, [searchQuery]);

  const fetchHouses = async () => {
    setLoading(true);
    try {
      const res = await axios.get('http://192.168.1.11:3000/api/houses');
      let data = res.data;

      if (searchQuery.trim()) {
        data = data.filter((house) =>
          house.location.toLowerCase().includes(searchQuery.toLowerCase())
        );
      }

      setHouses(data);
    } catch (error) {
      console.error('Error fetching houses:', error);
      Alert.alert('Error', 'Failed to load listings');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (item) => {
    const existing = await AsyncStorage.getItem('savedHouses');
    const savedList = existing ? JSON.parse(existing) : [];
    const alreadySaved = savedList.find((s) => s.id === item.id);
    if (!alreadySaved) {
      savedList.push(item);
      await AsyncStorage.setItem('savedHouses', JSON.stringify(savedList));
      Alert.alert('Saved!', `${item.title} added to favorites.`);
      emitter.emit('savedUpdated');
    } else {
      Alert.alert('Already Saved', 'This listing is already in favorites.');
    }
  };

  const handleWatchLater = async (item) => {
    const existing = await AsyncStorage.getItem('watchLater');
    const list = existing ? JSON.parse(existing) : [];
    const alreadyAdded = list.find((h) => h.id === item.id);
    if (!alreadyAdded) {
      list.push(item);
      await AsyncStorage.setItem('watchLater', JSON.stringify(list));
      Alert.alert('Saved!', `${item.title} added to Watch Later.`);
    } else {
      Alert.alert('Already Added', 'This listing is already in Watch Later.');
    }
  };

  const renderHouse = ({ item }) => (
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

        <TouchableOpacity style={styles.saveBtn} onPress={() => handleSave(item)}>
          <Text style={{ color: '#fff' }}>❤ Save</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.watchBtn} onPress={() => handleWatchLater(item)}>
          <Text style={{ color: '#fff' }}>👁 Watch Later</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.header}>🏠 Odisha Rentals</Text>

      <TextInput
        placeholder="Search by location..."
        style={styles.searchBar}
        value={searchQuery}
        onChangeText={setSearchQuery}
        placeholderTextColor="#999"
      />

      {loading ? (
        <ActivityIndicator size="large" color={colors.primary} />
      ) : (
        <FlatList
          data={houses}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderHouse}
          contentContainerStyle={{ paddingBottom: 100 }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: 16,
    paddingTop: 40,
  },
  header: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 12,
    textAlign: 'center',
    color: colors.text,
  },
  searchBar: {
    backgroundColor: colors.surface,
    borderColor: colors.inputBorder,
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    fontSize: 16,
    marginBottom: 16,
    color: colors.text,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 10,
    marginBottom: 16,
    elevation: 3,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: 160,
  },
  info: {
    padding: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
  },
  location: {
    fontSize: 15,
    color: '#666',
    marginTop: 4,
  },
  price: {
    fontSize: 16,
    color: colors.primary,
    marginTop: 8,
    fontWeight: 'bold',
  },
  saveBtn: {
    backgroundColor: colors.primary,
    marginTop: 10,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  watchBtn: {
    backgroundColor: '#888',
    marginTop: 6,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
});
