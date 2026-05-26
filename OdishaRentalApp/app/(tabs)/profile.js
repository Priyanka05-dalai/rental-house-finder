import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Alert,
  RefreshControl,
  Modal,
  TextInput,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { useRouter } from 'expo-router';
import colors from '../../utils/colors';
import * as ImagePicker from 'expo-image-picker';

export default function ProfileScreen() {
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('User');
  const [listings, setListings] = useState([]);
  const [watchLater, setWatchLater] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [avatar, setAvatar] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [newUsername, setNewUsername] = useState('');
  const router = useRouter();

  useEffect(() => {
    getEmailAndFetchListings();
    loadWatchLater();
    loadProfile();
  }, []);

  const getEmailAndFetchListings = async () => {
    const storedEmail = await AsyncStorage.getItem('email');
    if (storedEmail) {
      setEmail(storedEmail);
      fetchMyListings(storedEmail);
    }
  };

  const loadProfile = async () => {
    const storedName = await AsyncStorage.getItem('username');
    const storedAvatar = await AsyncStorage.getItem('avatar');
    if (storedName) setUsername(storedName);
    if (storedAvatar) setAvatar(storedAvatar);
  };

  const fetchMyListings = async (userEmail) => {
    try {
      const res = await axios.get(`http://192.168.1.11:3000/api/my-houses?email=${userEmail}`);
      setListings(res.data);
    } catch (err) {
      console.error('Failed to fetch listings', err);
      Alert.alert('Error', 'Unable to fetch your listings');
    }
  };

  const loadWatchLater = async () => {
    const stored = await AsyncStorage.getItem('watchLater');
    const parsed = stored ? JSON.parse(stored) : [];
    setWatchLater(parsed);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchMyListings(email);
    await loadWatchLater();
    await loadProfile();
    setRefreshing(false);
  };

  const handleLogout = async () => {
    try {
      await AsyncStorage.multiRemove(['token', 'email', 'username', 'avatar', 'watchLater']);
      setEmail('');
      setUsername('User');
      setAvatar(null);
      setListings([]);
      setWatchLater([]);
      router.replace('/auth/login');
    } catch (err) {
      console.error('Logout error:', err);
      Alert.alert('Logout Failed', 'Something went wrong during logout.');
    }
  };

  const handleDeleteWatchLater = async (id) => {
    const updated = watchLater.filter((item) => item.id !== id);
    await AsyncStorage.setItem('watchLater', JSON.stringify(updated));
    setWatchLater(updated);
  };

  const handleDeleteListing = (id) => {
    const updated = listings.filter((item) => item.id !== id);
    setListings(updated);
    Alert.alert('Deleted', 'Listing removed from your profile.');
  };

  const handlePickAvatar = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.5,
    });

    if (!result.canceled) {
      const uri = result.assets[0].uri;
      setAvatar(uri);
      await AsyncStorage.setItem('avatar', uri);
    }
  };

  const handleUpdateUsername = async () => {
    if (!newUsername.trim()) return;
    await AsyncStorage.setItem('username', newUsername);
    setUsername(newUsername);
    setModalVisible(false);
    setNewUsername('');
  };

  const renderCard = (item, type) => (
    <TouchableOpacity
      key={item.id}
      style={styles.card}
      onPress={() => router.push(`/details/${item.id}`)}
    >
      <Image
        source={
          item.images?.length
            ? { uri: item.images[0] }
            : item.image
              ? { uri: item.image }
              : require('../../assets/placeholder.jpg')
        }
        style={styles.image}
      />
      <View style={styles.info}>
        <Text style={styles.title}>{item.title}</Text>
        <Text style={styles.location}>{item.location}</Text>
        <Text style={styles.price}>₹{item.price}/month</Text>
      </View>
      <TouchableOpacity
        onPress={() =>
          type === 'watchLater'
            ? handleDeleteWatchLater(item.id)
            : handleDeleteListing(item.id)
        }
        style={styles.deleteBtn}
      >
        <Text style={styles.deleteText}>🗑</Text>
      </TouchableOpacity>
    </TouchableOpacity>
  );

  return (
    <ScrollView
      style={styles.container}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{ paddingBottom: 80 }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      {/* Profile Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handlePickAvatar}>
          <Image
            source={avatar ? { uri: avatar } : require('../../assets/profile.png')}
            style={styles.avatar}
          />
          <Text style={styles.addIcon}>＋</Text>
        </TouchableOpacity>
        <View style={styles.nameContainer}>
          <Text style={styles.name}>{username}</Text>
          <TouchableOpacity onPress={() => setModalVisible(true)}>
            <Text style={styles.settingsIcon}>⚙️</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.email}>{email}</Text>
      </View>

      {/* My Listings */}
      <Text style={styles.sectionTitle}>My Listings</Text>
      {listings.length === 0 ? (
        <Text style={styles.emptyText}>You haven't posted any rentals yet.</Text>
      ) : (
        listings.map((item) => renderCard(item, 'myListings'))
      )}

      {/* Watch Later */}
      <Text style={styles.sectionTitle}>Watch Later</Text>
      {watchLater.length === 0 ? (
        <Text style={styles.emptyText}>You haven’t added any listings to Watch Later yet.</Text>
      ) : (
        watchLater.map((item) => renderCard(item, 'watchLater'))
      )}

      <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
        <Text style={styles.logoutText}>🚪 Logout</Text>
      </TouchableOpacity>

      {/* Modal for Editing Name */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.modalBackground}>
          <View style={styles.modalContent}>
            <Text style={{ fontWeight: 'bold', fontSize: 18, marginBottom: 10 }}>Edit Name</Text>
            <TextInput
              placeholder="Enter new name"
              value={newUsername}
              onChangeText={setNewUsername}
              style={styles.input}
            />
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <TouchableOpacity style={styles.modalBtn} onPress={handleUpdateUsername}>
                <Text style={styles.modalBtnText}>Save</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalBtn, { backgroundColor: '#aaa' }]}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.modalBtnText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: 16,
  },
  header: {
    alignItems: 'center',
    marginBottom: 20,
    position: 'relative',
  },
  avatar: {
    width: 90,
    height: 90,
    borderRadius: 45,
  },
  addIcon: {
    position: 'absolute',
    bottom: 0,
    right: 10,
    fontSize: 20,
    backgroundColor: '#fff',
    borderRadius: 10,
    paddingHorizontal: 5,
    paddingVertical: 2,
    overflow: 'hidden',
  },
  nameContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
  },
  name: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
    marginRight: 8,
  },
  settingsIcon: {
    fontSize: 18,
  },
  email: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginTop: 20,
    marginBottom: 10,
    color: colors.text,
  },
  emptyText: {
    color: '#777',
    fontStyle: 'italic',
    marginBottom: 20,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 10,
    marginBottom: 16,
    flexDirection: 'row',
    elevation: 3,
    overflow: 'hidden',
    alignItems: 'center',
  },
  image: {
    width: 100,
    height: 100,
  },
  info: {
    flex: 1,
    padding: 10,
  },
  title: {
    fontSize: 16,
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
    color: colors.primary,
    fontWeight: '600',
    marginTop: 6,
  },
  deleteBtn: {
    padding: 10,
  },
  deleteText: {
    fontSize: 18,
    color: 'red',
  },
  logoutButton: {
    backgroundColor: colors.primary,
    padding: 12,
    borderRadius: 10,
    marginTop: 30,
    alignItems: 'center',
  },
  logoutText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  modalBackground: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    width: 280,
    padding: 20,
    borderRadius: 10,
    alignItems: 'center',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 10,
    width: '100%',
    borderRadius: 8,
    marginBottom: 10,
  },
  modalBtn: {
    backgroundColor: colors.primary,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  modalBtnText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});
